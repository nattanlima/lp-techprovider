/**
 * Auditoria da conta Resend — SOMENTE LEITURA, nenhum e-mail é enviado.
 *
 *   node scripts/resend-auditoria.mjs
 *
 * Mostra os domínios, o estado de verificação de cada registro DNS e o que falta
 * para o funil poder enviar. Um domínio "not_started" ou com DKIM pendente é a
 * causa mais comum de e-mail que some no dia do lançamento.
 */

import { readFileSync, existsSync } from "node:fs";

for (const arquivo of [".env.production.local", ".env.local"]) {
  if (!existsSync(arquivo)) continue;
  for (const line of readFileSync(arquivo, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const KEY = process.env.RESEND_API_KEY;
if (!KEY) {
  console.error("Falta RESEND_API_KEY");
  process.exit(1);
}

const headers = { Authorization: `Bearer ${KEY}` };

async function get(path) {
  const res = await fetch(`https://api.resend.com${path}`, { headers });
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
const verde = (t) => `\x1b[32m${t}\x1b[0m`;
const vermelho = (t) => `\x1b[31m${t}\x1b[0m`;
const amarelo = (t) => `\x1b[33m${t}\x1b[0m`;

console.log(`\n╔${"═".repeat(62)}╗`);
console.log(`║  AUDITORIA RESEND — somente leitura${" ".repeat(26)}║`);
console.log(`╚${"═".repeat(62)}╝`);

/* ------------------------------------------------------------- domínios */

linha("1. Domínios");
const dom = await get("/domains");
if (!dom.ok) {
  console.error(`   ERRO ${dom.status}: ${JSON.stringify(dom.body).slice(0, 200)}`);
  process.exit(1);
}

const lista = dom.body.data ?? [];
if (!lista.length) {
  console.log(vermelho("   NENHUM domínio cadastrado."));
  console.log("   Sem domínio verificado só dá para enviar de onboarding@resend.dev,");
  console.log("   que não serve para venda (cai em spam e não passa credibilidade).");
}

for (const d of lista) {
  const cor = d.status === "verified" ? verde : d.status === "failed" ? vermelho : amarelo;
  console.log(`\n   ${d.name}`);
  console.log(`     status ...... ${cor(d.status)}`);
  console.log(`     região ...... ${d.region}`);
  console.log(`     criado ...... ${new Date(d.created_at).toLocaleDateString("pt-BR")}`);

  const det = await get(`/domains/${d.id}`);
  const regs = det.body?.records ?? [];
  if (regs.length) {
    console.log(`     registros DNS:`);
    for (const r of regs) {
      const ok = r.status === "verified";
      console.log(
        `       ${ok ? verde("✓") : vermelho("✗")} ${r.record.padEnd(6)} ${(r.name || "@").slice(0, 42).padEnd(44)} ${r.status}`
      );
      if (!ok) console.log(`           valor: ${String(r.value).slice(0, 90)}`);
    }
  }
}

/* ----------------------------------------------------------- remetentes */

linha("2. O que o funil precisa");
const verificados = lista.filter((d) => d.status === "verified").map((d) => d.name);
const alvo = "techprovider.prismeapp.com.br";
const cobre = verificados.find((v) => alvo === v || alvo.endsWith(`.${v}`) || v.endsWith(alvo));

console.log(`   remetente planejado: nattan@send.${alvo}`);
if (cobre) {
  console.log(verde(`   coberto pelo domínio verificado "${cobre}" ✓`));
} else if (verificados.length) {
  console.log(amarelo(`   NÃO coberto. Verificados: ${verificados.join(", ")}`));
  console.log(`   → ou cadastra send.${alvo}, ou envia de um domínio já verificado.`);
} else {
  console.log(vermelho(`   NÃO coberto — nenhum domínio verificado na conta.`));
}

/* ---------------------------------------------------------------- chaves */

linha("3. Chaves de API");
const keys = await get("/api-keys");
if (keys.ok) {
  for (const k of keys.body.data ?? []) {
    console.log(`   ${k.name} · criada em ${new Date(k.created_at).toLocaleDateString("pt-BR")}`);
  }
} else {
  console.log(`   (não foi possível listar: ${keys.status})`);
}

/* -------------------------------------------------------------- webhooks */

linha("4. Webhooks do Resend (entrega, bounce, spam)");
const wh = await get("/webhooks");
if (wh.ok) {
  const ws = wh.body.data ?? [];
  if (!ws.length) console.log("   (nenhum) — sem isso você não fica sabendo de bounce nem de spam");
  ws.forEach((w) => console.log(`   ${w.status} · ${w.endpoint} · ${(w.events || []).join(", ")}`));
} else {
  console.log(`   (não disponível neste plano ou chave: ${wh.status})`);
}

console.log("");
