/**
 * Lê e ajusta as informações comerciais da conta (o site/domínio que o Asaas
 * exige antes de deixar criar link de pagamento).
 *
 *   node scripts/asaas-conta.mjs          # só mostra
 *   node scripts/asaas-conta.mjs --set    # grava o site
 */

import { readFileSync, existsSync } from "node:fs";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const TOKEN = process.env.ASAAS_TOKEN;
const BASE = "https://api-sandbox.asaas.com/v3";
const SITE = "https://techprovider.prismeapp.com.br";

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      access_token: TOKEN,
      "Content-Type": "application/json",
      "User-Agent": "lp-techprovider-conta",
      ...options.headers,
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : {};
  return { ok: res.ok, status: res.status, body };
}

const info = await api("/myAccount/commercialInfo");
console.log("\ncommercialInfo:");
console.log(JSON.stringify(info.body, null, 2).slice(0, 1500));

if (process.argv.includes("--set")) {
  const atual = info.body;
  const payload = {
    // O Asaas rejeita atualização parcial: reenvia o que já existe.
    personType: atual.personType,
    name: atual.name,
    companyName: atual.companyName,
    email: atual.email,
    cpfCnpj: atual.cpfCnpj,
    companyType: atual.companyType,
    birthDate: atual.birthDate,
    phone: atual.phone,
    mobilePhone: atual.mobilePhone,
    address: atual.address,
    addressNumber: atual.addressNumber,
    complement: atual.complement,
    province: atual.province,
    postalCode: atual.postalCode,
    site: SITE,
  };
  Object.keys(payload).forEach((k) => payload[k] == null && delete payload[k]);

  const r = await api("/myAccount/commercialInfo", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  console.log(`\nPOST commercialInfo → ${r.status}`);
  console.log(JSON.stringify(r.body, null, 2).slice(0, 800));
}
console.log("");
