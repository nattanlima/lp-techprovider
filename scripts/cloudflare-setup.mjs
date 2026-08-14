/**
 * Setup da Cloudflare para o funil da Formação Tech Provider.
 *
 *   node scripts/cloudflare-setup.mjs            # diagnostica, não altera nada
 *   node scripts/cloudflare-setup.mjs --aplicar  # cria o que falta
 *
 * Lê CLOUDFLARE_API_TOKEN de .env.production.local.
 *
 * Sem --aplicar ele só olha: valida o token, lista contas e zonas, verifica se o
 * DNS de techprovider já existe e se está com proxy, e diz o que falta. Rode
 * assim primeiro — é de graça e mostra o terreno antes de mexer.
 */

import { readFileSync, existsSync, writeFileSync } from "node:fs";

const APLICAR = process.argv.includes("--aplicar");

for (const arquivo of [".env.production.local", ".env.local"]) {
  if (!existsSync(arquivo)) continue;
  for (const line of readFileSync(arquivo, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
if (!TOKEN) {
  console.error(`
Falta CLOUDFLARE_API_TOKEN em .env.production.local.

Crie em https://dash.cloudflare.com/profile/api-tokens → "Create Token" →
"Create Custom Token", com estas permissões:

  Account · Workers Scripts ......... Edit
  Account · D1 ...................... Edit
  Account · Account Settings ........ Read
  Account · Turnstile ............... Edit    (anti-bot no formulário)
  Zone    · Workers Routes .......... Edit
  Zone    · DNS ..................... Edit
  Zone    · Zone .................... Read

Em "Zone Resources", escolha a zona prismeapp.com.br.
`);
  process.exit(1);
}

const API = "https://api.cloudflare.com/client/v4";
const HOST = "techprovider.prismeapp.com.br";
const ZONA = "prismeapp.com.br";

async function cf(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok && body.success !== false, status: res.status, body };
}

const linha = (t) => console.log(`\n${"─".repeat(64)}\n${t}\n${"─".repeat(64)}`);
const verde = (t) => `\x1b[32m${t}\x1b[0m`;
const vermelho = (t) => `\x1b[31m${t}\x1b[0m`;
const amarelo = (t) => `\x1b[33m${t}\x1b[0m`;

console.log(`\n╔${"═".repeat(62)}╗`);
console.log(`║  CLOUDFLARE — ${(APLICAR ? "APLICANDO" : "diagnóstico (nada será alterado)").padEnd(47)}║`);
console.log(`╚${"═".repeat(62)}╝`);

/* --------------------------------------------------------------- token */

linha("1. Token");
const verifica = await cf("/user/tokens/verify");
if (!verifica.ok) {
  console.error(vermelho(`   inválido (${verifica.status})`));
  console.error("   " + JSON.stringify(verifica.body.errors ?? verifica.body).slice(0, 200));
  process.exit(1);
}
console.log(verde(`   válido · status ${verifica.body.result?.status}`));

/* ---------------------------------------------------------- zona e conta */

// A conta certa é a DONA da zona, não a primeira da lista. Este token enxerga
// mais de uma conta, e criar o Worker na errada colocaria a infraestrutura do
// curso na conta de outra pessoa.
linha("2. Zona e conta");
const zonas = await cf(`/zones?name=${ZONA}`);
const zona = zonas.body.result?.[0];
if (!zona) {
  console.error(vermelho(`   zona ${ZONA} não encontrada — verifique o escopo do token`));
  process.exit(1);
}
console.log(`   zona: ${zona.name} · ${zona.status}`);
console.log(`   id:   ${zona.id}`);

const conta = { id: zona.account?.id, name: zona.account?.name };
if (!conta.id) {
  console.error(vermelho("   não consegui identificar a conta dona da zona"));
  process.exit(1);
}
console.log(`\n   conta dona: ${conta.name}`);
console.log(`   id:         ${conta.id}`);

const todas = await cf("/accounts");
const outras = (todas.body.result ?? []).filter((a) => a.id !== conta.id);
if (outras.length) {
  console.log(amarelo(`\n   Atenção: o token também alcança ${outras.length} outra(s) conta(s):`));
  outras.forEach((a) => console.log(amarelo(`     · ${a.name}`)));
  console.log(amarelo(`   Nada será criado nelas — só na conta dona de ${ZONA}.`));
}

/* ----------------------------------------------------------------- DNS */

linha("3. DNS");

const registros = await cf(`/zones/${zona.id}/dns_records?name=${HOST}`);
const registro = registros.body.result?.[0];

if (!registro) {
  console.log(amarelo(`   ${HOST}: não existe ainda`));
} else {
  console.log(`   ${HOST}: ${registro.type} → ${registro.content}`);
  console.log(
    registro.proxied
      ? verde("   proxy ATIVO (nuvem laranja) — o Worker pode responder em /api/*")
      : vermelho("   proxy DESLIGADO — sem isso a rota /api/* do Worker não funciona")
  );
}

/* -------------------------------------------------------------- worker */

linha("4. Worker e banco");
const workers = await cf(`/accounts/${conta.id}/workers/scripts`);
const jaExiste = workers.body.result?.some((w) => w.id === "techprovider-api");
console.log(`   worker techprovider-api: ${jaExiste ? verde("já existe") : amarelo("não criado")}`);

const bancos = await cf(`/accounts/${conta.id}/d1/database`);
const banco = bancos.body.result?.find((d) => d.name === "techprovider");
console.log(`   banco D1 techprovider: ${banco ? verde(`já existe (${banco.uuid})`) : amarelo("não criado")}`);

/* ------------------------------------------------------------ aplicar */

if (!APLICAR) {
  linha("O que falta");
  const pend = [];
  if (!registro) pend.push(`criar o DNS de ${HOST} apontando para o GitHub Pages, com proxy`);
  else if (!registro.proxied) pend.push(`ligar o proxy (nuvem laranja) em ${HOST}`);
  if (!banco) pend.push("criar o banco D1 techprovider");
  if (!jaExiste) pend.push("subir o worker techprovider-api");
  pend.push("gravar os segredos (Asaas, Resend, Meta)");

  pend.forEach((p, i) => console.log(`   ${i + 1}. ${p}`));
  console.log(`\n   Rode com --aplicar para executar.\n`);
  process.exit(0);
}

/* --- cria o banco */
let bancoId = banco?.uuid;
if (!bancoId) {
  linha("Criando o banco D1");
  const novo = await cf(`/accounts/${conta.id}/d1/database`, {
    method: "POST",
    body: JSON.stringify({ name: "techprovider" }),
  });
  if (!novo.ok) {
    console.error(vermelho(`   falhou: ${JSON.stringify(novo.body.errors).slice(0, 200)}`));
    process.exit(1);
  }
  bancoId = novo.body.result.uuid;
  console.log(verde(`   criado: ${bancoId}`));
}

/* --- aplica o schema */
linha("Aplicando o schema");
const schema = readFileSync("worker/schema.sql", "utf8");
const sql = await cf(`/accounts/${conta.id}/d1/database/${bancoId}/query`, {
  method: "POST",
  body: JSON.stringify({ sql: schema }),
});
console.log(sql.ok ? verde("   tabelas criadas") : vermelho(`   falhou: ${JSON.stringify(sql.body.errors).slice(0, 200)}`));

/* --- grava o database_id no wrangler.jsonc */
const wranglerPath = "worker/wrangler.jsonc";
const wrangler = readFileSync(wranglerPath, "utf8");
if (wrangler.includes("PREENCHER_COM_O_ID")) {
  writeFileSync(wranglerPath, wrangler.replace("PREENCHER_COM_O_ID_DO_wrangler_d1_create", bancoId));
  console.log(verde(`   database_id gravado em ${wranglerPath}`));
}

/* --- DNS */
if (!registro) {
  linha("Criando o DNS");
  const novo = await cf(`/zones/${zona.id}/dns_records`, {
    method: "POST",
    body: JSON.stringify({
      type: "CNAME",
      name: "techprovider",
      // O GitHub Pages serve pelo <usuário>.github.io; o CNAME do repositório
      // é que decide qual site responde.
      content: "nattanlima.github.io",
      proxied: true,
      comment: "LP Formação Tech Provider — proxy ligado para o Worker em /api/*",
    }),
  });
  console.log(novo.ok ? verde("   criado com proxy") : vermelho(`   falhou: ${JSON.stringify(novo.body.errors).slice(0, 300)}`));
} else if (!registro.proxied) {
  linha("Ligando o proxy");
  const upd = await cf(`/zones/${zona.id}/dns_records/${registro.id}`, {
    method: "PATCH",
    body: JSON.stringify({ proxied: true }),
  });
  console.log(upd.ok ? verde("   proxy ligado") : vermelho(`   falhou: ${JSON.stringify(upd.body.errors).slice(0, 200)}`));
}

linha("Próximo passo");
console.log(`   cd worker`);
console.log(`   npx wrangler secret put ASAAS_TOKEN`);
console.log(`   npx wrangler secret put RESEND_API_KEY`);
console.log(`   npx wrangler deploy`);
console.log("");
