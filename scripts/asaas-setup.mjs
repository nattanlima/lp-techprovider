/**
 * Setup do sandbox Asaas para a Formação Tech Provider.
 *
 *   node scripts/asaas-setup.mjs
 *
 * Lê ASAAS_TOKEN de .env.local (ignorado pelo git). Uma chave de sandbox começa
 * com $aact_hmlg_ — o script recusa chave de produção ($aact_prod_) de propósito,
 * porque cria cobranças de verdade.
 *
 * O que ele faz, em ordem:
 *   1. confere as taxas REAIS da conta (as publicadas variam por conta)
 *   2. cria o cliente de teste
 *   3. cria um parcelamento em 12x e lê o netValue — é o que responde, com número
 *      em vez de suposição, se o R$ 0,49 é cobrado por venda ou por parcela
 *   4. cria os dois links de pagamento (cartão parcelado e Pix/boleto à vista)
 *   5. registra o webhook, se WEBHOOK_URL estiver definido
 *
 * No fim imprime as duas URLs para colar em src/lib/checkout.ts.
 */

import { readFileSync, existsSync } from "node:fs";

// ---------- config ----------

const ENV_FILE = ".env.local";
const PRECO = 997.9;
const PARCELAS = 12;
const SUCCESS_URL = "https://techprovider.prismeapp.com.br/obrigado/";

function loadEnv() {
  if (!existsSync(ENV_FILE)) return;
  for (const line of readFileSync(ENV_FILE, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnv();

const TOKEN = process.env.ASAAS_TOKEN;
const WEBHOOK_URL = process.env.WEBHOOK_URL;

if (!TOKEN) {
  console.error(`\nFalta o ASAAS_TOKEN.\n\nCrie ${ENV_FILE} com:\n  ASAAS_TOKEN=$aact_hmlg_...\n  WEBHOOK_URL=https://...   (opcional)\n`);
  process.exit(1);
}
if (TOKEN.startsWith("$aact_prod_")) {
  console.error("\nEssa é uma chave de PRODUÇÃO. Este script cria cobranças — use a chave de sandbox ($aact_hmlg_).\n");
  process.exit(1);
}

const BASE = "https://api-sandbox.asaas.com/v3";

// ---------- helpers ----------

const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      access_token: TOKEN,
      "Content-Type": "application/json",
      // Obrigatório para contas raiz criadas depois de 13/06/2024.
      "User-Agent": "lp-techprovider-setup",
      ...options.headers,
    },
  });
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { raw: text };
  }
  if (!res.ok) {
    const detail = body.errors?.map((e) => `${e.code}: ${e.description}`).join("; ") || text;
    throw new Error(`${options.method || "GET"} ${path} → HTTP ${res.status}\n   ${detail}`);
  }
  return body;
}

function section(title) {
  console.log(`\n${"─".repeat(60)}\n${title}\n${"─".repeat(60)}`);
}

// ---------- passos ----------

async function taxas() {
  section("1. Taxas reais desta conta");
  const f = await api("/myAccount/fees");
  const cc = f.payment?.creditCard ?? {};
  const pix = f.payment?.pix ?? {};

  const promoAtiva = cc.discountExpiration && new Date(cc.discountExpiration) > new Date();
  const pct12 = promoAtiva
    ? cc.discountUpToTwelveInstallmentsPercentage ?? cc.upToTwelveInstallmentsPercentage
    : cc.upToTwelveInstallmentsPercentage;
  const pct1 = promoAtiva
    ? cc.discountOneInstallmentPercentage ?? cc.oneInstallmentPercentage
    : cc.oneInstallmentPercentage;

  console.log(`   Cartão à vista .... ${pct1}% + ${brl(cc.operationValue ?? 0)}`);
  console.log(`   Cartão até 12x .... ${pct12}% + ${brl(cc.operationValue ?? 0)}`);
  console.log(`   Pix ............... ${pix.percentageFee}% (mín ${brl(pix.minimumFeeValue ?? 0)} / máx ${brl(pix.maximumFeeValue ?? 0)})`);
  console.log(`   Prazo do cartão ... D+${cc.daysToReceive ?? "?"}`);
  console.log(
    promoAtiva
      ? `   Promoção ativa até ${new Date(cc.discountExpiration).toLocaleDateString("pt-BR")}`
      : "   Sem promoção ativa — tabela padrão"
  );
  return { pct12, operationValue: cc.operationValue ?? 0 };
}

async function cliente() {
  section("2. Cliente de teste");
  const existentes = await api("/customers?email=aluno.teste@fazqvende.com.br");
  if (existentes.data?.length) {
    console.log(`   Reaproveitando ${existentes.data[0].id}`);
    return existentes.data[0].id;
  }
  const c = await api("/customers", {
    method: "POST",
    body: JSON.stringify({
      name: "Aluno Teste",
      email: "aluno.teste@fazqvende.com.br",
      cpfCnpj: "24971563792", // CPF válido de teste
      mobilePhone: "24992592320",
    }),
  });
  console.log(`   Criado ${c.id}`);
  return c.id;
}

async function conferirLiquido(customerId, taxa) {
  section("3. Quanto sobra numa venda em 12x (netValue real)");
  const p = await api("/installments", {
    method: "POST",
    body: JSON.stringify({
      customer: customerId,
      billingType: "CREDIT_CARD",
      installmentCount: PARCELAS,
      totalValue: PRECO,
      dueDate: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10),
      description: "TESTE — Formação Tech Provider 12x",
    }),
  });

  const custo = PRECO - p.netValue;
  const porVenda = (PRECO * taxa.pct12) / 100 + taxa.operationValue;
  const porParcela = (PRECO * taxa.pct12) / 100 + taxa.operationValue * PARCELAS;

  console.log(`   Venda ............. ${brl(PRECO)}`);
  console.log(`   Parcela ........... ${brl(p.paymentValue ?? PRECO / PARCELAS)}`);
  console.log(`   Você recebe ....... ${brl(p.netValue)}`);
  console.log(`   Custo ............. ${brl(custo)} (${((custo / PRECO) * 100).toFixed(2)}%)`);
  console.log(
    `   → a taxa fixa é cobrada ${
      Math.abs(custo - porVenda) < Math.abs(custo - porParcela) ? "UMA VEZ por venda" : "POR PARCELA"
    } (por venda daria ${brl(porVenda)}, por parcela ${brl(porParcela)})`
  );

  await api(`/installments/${p.id}`, { method: "DELETE" }).catch(() => {});
  console.log("   (parcelamento de teste removido)");
}

async function links() {
  section("4. Links de pagamento");

  // O Asaas só aceita callback.successUrl de um domínio cadastrado em Minha Conta
  // → Informações → Site. Sem isso ele recusa o link inteiro com "Não há nenhum
  // domínio configurado". Então o callback só entra quando o site existe.
  const info = await api("/myAccount/commercialInfo");
  const temSite = Boolean(info.site);
  const callback = temSite ? { callback: { successUrl: SUCCESS_URL, autoRedirect: true } } : {};

  if (!temSite) {
    console.log("   ⚠ Sem site cadastrado na conta — links criados SEM redirect para /obrigado.");
    console.log("     Cadastre em Minha Conta → Informações → Site e rode de novo.");
  }

  const cartao = await api("/paymentLinks", {
    method: "POST",
    body: JSON.stringify({
      name: "Formação Tech Provider",
      description: "Webinar gravado: crie seu app na Meta e venda a API oficial do WhatsApp",
      value: PRECO,
      billingType: "CREDIT_CARD",
      chargeType: "INSTALLMENT",
      maxInstallmentCount: PARCELAS,
      notificationEnabled: true,
      externalReference: "techprovider-cartao",
      ...callback,
    }),
  });
  console.log(`   Cartão em ${PARCELAS}x → ${cartao.url}`);

  // billingType UNDEFINED aqui é seguro porque chargeType é DETACHED: sem
  // parcelamento, não há como gerar 12 boletos e levar o curso no primeiro.
  const avista = await api("/paymentLinks", {
    method: "POST",
    body: JSON.stringify({
      name: "Formação Tech Provider — à vista",
      description: "Webinar gravado: crie seu app na Meta e venda a API oficial do WhatsApp",
      value: PRECO,
      billingType: "UNDEFINED",
      chargeType: "DETACHED",
      dueDateLimitDays: 3,
      notificationEnabled: true,
      externalReference: "techprovider-avista",
      ...callback,
    }),
  });
  console.log(`   Pix/boleto à vista → ${avista.url}`);

  return { cartao: cartao.url, avista: avista.url };
}

async function webhook() {
  if (!WEBHOOK_URL) {
    section("5. Webhook");
    console.log("   Pulado (defina WEBHOOK_URL no .env.local).");
    console.log("   Para um teste rápido, pegue uma URL em https://webhook.site e use ela.");
    return;
  }
  section("5. Webhook");
  const w = await api("/webhooks", {
    method: "POST",
    body: JSON.stringify({
      name: "LP Tech Provider",
      url: WEBHOOK_URL,
      email: "nattanclear@gmail.com",
      enabled: true,
      interrupted: false,
      apiVersion: 3,
      authToken: "techprovider-" + Math.abs(PRECO * 1000).toString(36).padEnd(32, "x"),
      sendType: "SEQUENTIALLY",
      // Pix vai direto para RECEIVED e nunca passa por CONFIRMED; cartão manda
      // CONFIRMED na hora e RECEIVED só em D+32. Assinar os dois e deduplicar
      // por payment.id é o que faz os dois métodos liberarem acesso na hora.
      events: [
        "PAYMENT_CONFIRMED",
        "PAYMENT_RECEIVED",
        "PAYMENT_REFUNDED",
        "PAYMENT_CHARGEBACK_REQUESTED",
        "PAYMENT_AWAITING_RISK_ANALYSIS",
        "PAYMENT_REPROVED_BY_RISK_ANALYSIS",
      ],
    }),
  });
  console.log(`   Registrado: ${w.id} → ${WEBHOOK_URL}`);
}

// ---------- main ----------

try {
  const taxa = await taxas();
  const customerId = await cliente();
  await conferirLiquido(customerId, taxa);
  const urls = await links();
  await webhook();

  section("Cole em src/lib/checkout.ts");
  console.log(`export const ASAAS_LINK_CARTAO = "${urls.cartao}";`);
  console.log(`export const ASAAS_LINK_PIX = "${urls.avista}";`);
  console.log("\nCartões de teste do sandbox:");
  console.log("   aprovado  4444 4444 4444 4444   CCV 123, validade futura");
  console.log("   recusado  5184 0197 4037 3151");
  console.log("   Pix e boleto se confirmam à mão no painel do sandbox.\n");
} catch (err) {
  console.error(`\nFalhou: ${err.message}\n`);
  process.exit(1);
}
