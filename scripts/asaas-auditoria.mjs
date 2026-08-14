/**
 * Auditoria da conta Asaas — SOMENTE LEITURA.
 *
 *   node scripts/asaas-auditoria.mjs           # produção (.env.production.local)
 *   node scripts/asaas-auditoria.mjs --sandbox # sandbox (.env.local)
 *
 * Só faz GET. Nenhuma cobrança é criada, nenhum dado é alterado. Serve para ver
 * o estado real da conta antes de decidir qualquer coisa: taxas efetivas,
 * personalização do checkout, webhooks já registrados, links existentes e se o
 * campo de site (que o Asaas exige para o callback) está preenchido.
 */

import { readFileSync, existsSync } from "node:fs";

const sandbox = process.argv.includes("--sandbox");
const arquivo = sandbox ? ".env.local" : ".env.production.local";

if (existsSync(arquivo)) {
  for (const line of readFileSync(arquivo, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const TOKEN = sandbox ? process.env.ASAAS_TOKEN : process.env.ASAAS_TOKEN_PROD;
if (!TOKEN) {
  console.error(`Falta a chave em ${arquivo}`);
  process.exit(1);
}

const BASE = sandbox ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3";
const headers = { access_token: TOKEN, "User-Agent": "lp-techprovider-auditoria" };

const brl = (v) =>
  v == null ? "—" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers });
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { raw: text.slice(0, 200) };
  }
  return { ok: res.ok, status: res.status, body };
}

const linha = (t) => console.log(`\n${"─".repeat(64)}\n${t}\n${"─".repeat(64)}`);

console.log(`\n╔${"═".repeat(62)}╗`);
console.log(`║  AUDITORIA ASAAS — ${(sandbox ? "SANDBOX" : "PRODUÇÃO").padEnd(42)}║`);
console.log(`║  somente leitura, nenhuma alteração${" ".repeat(26)}║`);
console.log(`╚${"═".repeat(62)}╝`);

/* ---------------------------------------------------------- dados da conta */

linha("1. Conta e dados comerciais");
const conta = await get("/myAccount/commercialInfo");
if (!conta.ok) {
  console.error(`   ERRO ${conta.status}:`, JSON.stringify(conta.body).slice(0, 300));
  process.exit(1);
}
const c = conta.body;
console.log(`   razão social ... ${c.name}`);
console.log(`   CNPJ/CPF ...... ${c.cpfCnpj}  (${c.personType})`);
console.log(`   status ........ ${c.status}`);
console.log(`   e-mail ........ ${c.email}`);
console.log(`   cidade ........ ${c.city?.name ?? "—"}/${c.city?.state ?? "—"}`);
console.log(`   SITE .......... ${c.site ?? "\x1b[31m(VAZIO — é o que trava o callback)\x1b[0m"}`);
if (c.denialReason) console.log(`   recusa ........ ${c.denialReason}`);

/* ------------------------------------------------------------------ taxas */

linha("2. Taxas efetivas desta conta");
const fees = await get("/myAccount/fees");
if (fees.ok) {
  const cc = fees.body.payment?.creditCard ?? {};
  const pix = fees.body.payment?.pix ?? {};
  const bs = fees.body.payment?.bankSlip ?? {};
  const promo = cc.discountExpiration && new Date(cc.discountExpiration) > new Date();

  const pct = (padrao, desconto) => (promo && desconto != null ? `${desconto}% (promo)` : `${padrao}%`);

  console.log(`   cartão 1x ..... ${pct(cc.oneInstallmentPercentage, cc.discountOneInstallmentPercentage)} + ${brl(cc.operationValue)}`);
  console.log(`   cartão 2–6x ... ${pct(cc.upToSixInstallmentsPercentage, cc.discountUpToSixInstallmentsPercentage)} + ${brl(cc.operationValue)}`);
  console.log(`   cartão 7–12x .. ${pct(cc.upToTwelveInstallmentsPercentage, cc.discountUpToTwelveInstallmentsPercentage)} + ${brl(cc.operationValue)}`);
  console.log(`   cartão 13–21x . ${pct(cc.upToTwentyOneInstallmentsPercentage, cc.discountUpToTwentyOneInstallmentsPercentage)} + ${brl(cc.operationValue)}`);
  // O Pix pode ser cobrado por valor FIXO ou por percentual, conforme a conta.
  const pixFixo = pix.type === "FIXED";
  const pixPromo = pix.discountExpiration && new Date(pix.discountExpiration) > new Date();
  const pixValor = pixFixo
    ? (pixPromo ? pix.fixedFeeValueWithDiscount : pix.fixedFeeValue)
    : null;

  console.log(
    `   pix ........... ${pixFixo ? `${brl(pixValor)} por transação` : `${pix.percentageFee}% (mín ${brl(pix.minimumFeeValue)} / máx ${brl(pix.maximumFeeValue)})`}`
  );
  const gratis = pix.monthlyCreditsWithoutFee ?? 0;
  if (gratis) {
    const usados = pix.creditsReceivedOfCurrentMonth ?? 0;
    console.log(`   \x1b[32m→ ${gratis} recebimentos Pix grátis por mês (${usados} usados neste mês)\x1b[0m`);
  }
  console.log(`   boleto ........ ${brl(bs.defaultValue ?? bs.value)} · recebe em D+${bs.daysToReceive ?? "?"}`);
  console.log(`   recebe em ..... D+${cc.daysToReceive ?? "?"}`);
  console.log(
    promo
      ? `   \x1b[32mPROMOÇÃO ativa até ${new Date(cc.discountExpiration).toLocaleDateString("pt-BR")}\x1b[0m`
      : `   sem promoção — tabela padrão`
  );

  // Simulação sobre o preço do curso, com as taxas REAIS desta conta.
  const P = 997.9;
  const fixa = cc.operationValue ?? 0;
  const p12 = promo
    ? (cc.discountUpToTwelveInstallmentsPercentage ?? cc.upToTwelveInstallmentsPercentage)
    : cc.upToTwelveInstallmentsPercentage;
  const p1 = promo
    ? (cc.discountOneInstallmentPercentage ?? cc.oneInstallmentPercentage)
    : cc.oneInstallmentPercentage;
  const taxaPix = pixFixo
    ? pixValor
    : Math.min(Math.max((P * (pix.percentageFee ?? 0)) / 100, pix.minimumFeeValue ?? 0), pix.maximumFeeValue ?? Infinity);

  console.log(`\n   Sobre R$ 997,90:`);
  console.log(
    `     pix ......... custa ${brl(taxaPix)} → recebe ${brl(P - taxaPix)}${gratis ? `  (grátis nas ${gratis} primeiras do mês)` : ""}`
  );
  console.log(`     cartão 1x ... custa ${brl((P * p1) / 100 + fixa)} → recebe ${brl(P - (P * p1) / 100 - fixa)}`);
  console.log(`     cartão 12x .. custa ${brl((P * p12) / 100 + fixa)} → recebe ${brl(P - (P * p12) / 100 - fixa)}`);
} else {
  console.log(`   ERRO ${fees.status}`);
}

/* ------------------------------------------------------- personalização */

linha("3. Personalização do checkout");
const brand = await get("/myAccount/paymentCheckoutConfig");
if (brand.ok) {
  const b = brand.body;
  console.log(`   habilitada .... ${b.enabled}`);
  console.log(`   status ........ ${b.status ?? "(nunca configurado)"}`);
  console.log(`   logo .......... ${b.logoUrl ?? "(nenhum)"}`);
  console.log(`   cores ......... fundo do logo ${b.logoBackgroundColor} · fundo info ${b.infoBackgroundColor} · fonte ${b.fontColor}`);
  if (b.observations) console.log(`   observações ... ${b.observations}`);
} else {
  console.log(`   ERRO ${brand.status}`);
}

/* ------------------------------------------------------------- webhooks */

linha("4. Webhooks registrados");
const hooks = await get("/webhooks");
if (hooks.ok) {
  const lista = hooks.body.data ?? [];
  if (!lista.length) console.log("   (nenhum)");
  lista.forEach((w) => {
    console.log(`   ${w.enabled ? "✓" : "✗"} ${w.name} → ${w.url}`);
    console.log(`      interrompido: ${w.interrupted} · eventos: ${(w.events || []).length}`);
    if (w.interrupted) console.log(`      \x1b[31mFILA PAUSADA — reativar antes de vender\x1b[0m`);
  });
} else {
  console.log(`   ERRO ${hooks.status}`);
}

/* -------------------------------------------------------- links e vendas */

linha("5. Links de pagamento existentes");
const links = await get("/paymentLinks?limit=10");
if (links.ok) {
  const lista = links.body.data ?? [];
  if (!lista.length) console.log("   (nenhum)");
  lista.forEach((l) => {
    console.log(`   ${l.active ? "ativo " : "inativo"} · ${l.name}`);
    console.log(`      ${l.url}`);
    console.log(`      ${l.billingType} · ${l.chargeType}${l.maxInstallmentCount ? ` até ${l.maxInstallmentCount}x` : ""} · ${brl(l.value)}`);
  });
} else {
  console.log(`   ERRO ${links.status}`);
}

linha("6. Movimento da conta");
const saldo = await get("/finance/balance");
console.log(`   saldo ......... ${saldo.ok ? brl(saldo.body.balance) : `ERRO ${saldo.status}`}`);
const pagamentos = await get("/payments?limit=1");
console.log(`   cobranças ..... ${pagamentos.ok ? pagamentos.body.totalCount ?? 0 : `ERRO ${pagamentos.status}`}`);
const clientes = await get("/customers?limit=1");
console.log(`   clientes ...... ${clientes.ok ? clientes.body.totalCount ?? 0 : `ERRO ${clientes.status}`}`);

console.log("");
