/**
 * Aplica a identidade do Faz q Vende na página de checkout do Asaas.
 *
 *   node scripts/asaas-branding.mjs          # mostra a config atual
 *   node scripts/asaas-branding.mjs --apply  # envia logo + cores
 *
 * A personalização é POR CONTA (vale para todas as cobranças), aceita apenas um
 * logo e três cores, e passa por APROVAÇÃO MANUAL do Asaas — costuma levar
 * algumas horas. Por isso vale enviar cedo: a fila corre em paralelo ao resto.
 */

import { readFileSync, existsSync } from "node:fs";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const TOKEN = process.env.ASAAS_TOKEN;
if (!TOKEN) {
  console.error("Falta ASAAS_TOKEN em .env.local");
  process.exit(1);
}

const BASE = TOKEN.startsWith("$aact_hmlg_")
  ? "https://api-sandbox.asaas.com/v3"
  : "https://api.asaas.com/v3";

// Cores tiradas do design system da LP (src/app/globals.css), para o comprador
// não sentir que trocou de empresa ao clicar em comprar.
const CORES = {
  logoBackgroundColor: "#020617", // --color-background
  infoBackgroundColor: "#0A0F1E", // --color-background-alt
  fontColor: "#F8FAFC", // --color-text-primary
};

const LOGO = "public/logo_canal.png";

const headers = { access_token: TOKEN, "User-Agent": "lp-techprovider-branding" };

const atual = await (await fetch(`${BASE}/myAccount/paymentCheckoutConfig`, { headers })).json();
console.log("\nConfig atual:");
console.log(`   habilitada .... ${atual.enabled}`);
console.log(`   status ........ ${atual.status ?? "(nunca configurado)"}`);
console.log(`   logo .......... ${atual.logoUrl ?? "(nenhum)"}`);
console.log(`   cores ......... ${atual.logoBackgroundColor} / ${atual.infoBackgroundColor} / ${atual.fontColor}`);

if (!process.argv.includes("--apply")) {
  console.log("\nRode com --apply para enviar a identidade do Faz q Vende.\n");
  process.exit(0);
}

if (!existsSync(LOGO)) {
  console.error(`\nLogo não encontrado em ${LOGO}\n`);
  process.exit(1);
}

const form = new FormData();
form.append("logoBackgroundColor", CORES.logoBackgroundColor);
form.append("infoBackgroundColor", CORES.infoBackgroundColor);
form.append("fontColor", CORES.fontColor);
form.append("enabled", "true");
form.append("logoFile", new Blob([readFileSync(LOGO)], { type: "image/png" }), "logo_canal.png");

const res = await fetch(`${BASE}/myAccount/paymentCheckoutConfig/`, {
  method: "POST",
  headers, // sem Content-Type: o fetch monta o boundary do multipart
  body: form,
});
const body = await res.json();

console.log(`\nPOST → ${res.status}`);
if (!res.ok) {
  console.error((body.errors || []).map((e) => `   ${e.description}`).join("\n") || JSON.stringify(body));
  process.exit(1);
}
console.log(`   status ........ ${body.status}`);
console.log(`   logo .......... ${body.logoUrl ?? "(processando)"}`);
console.log(
  body.status === "AWAITING_APPROVAL"
    ? "\nNa fila de aprovação do Asaas (costuma sair em algumas horas).\nAté lá o checkout segue com o visual anterior.\n"
    : "\n"
);
