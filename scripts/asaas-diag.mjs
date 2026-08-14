/**
 * Diagnóstico: como o Asaas divide R$ 997,90 em 12x, e qual o líquido real.
 * Cria um parcelamento, lista as parcelas uma a uma e remove no fim.
 *
 *   node scripts/asaas-diag.mjs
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
const brl = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      access_token: TOKEN,
      "Content-Type": "application/json",
      "User-Agent": "lp-techprovider-diag",
      ...options.headers,
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(`${path} → ${res.status}: ${text}`);
  return body;
}

const PRECO = 997.9;

const customers = await api("/customers?email=aluno.teste@fazqvende.com.br");
const customer = customers.data[0].id;

for (const parcelas of [1, 6, 12]) {
  const body = {
    customer,
    billingType: "CREDIT_CARD",
    dueDate: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10),
    description: `DIAG ${parcelas}x`,
  };
  if (parcelas === 1) {
    Object.assign(body, { value: PRECO });
  } else {
    Object.assign(body, { installmentCount: parcelas, totalValue: PRECO });
  }

  const endpoint = parcelas === 1 ? "/payments" : "/installments";
  const p = await api(endpoint, { method: "POST", body: JSON.stringify(body) });

  const custo = PRECO - p.netValue;
  console.log(`\n${parcelas}x —————————————————————————————`);
  console.log(`  value ......... ${brl(p.value)}`);
  console.log(`  netValue ...... ${brl(p.netValue)}`);
  console.log(`  custo ......... ${brl(custo)} (${((custo / PRECO) * 100).toFixed(2)}%)`);

  if (parcelas > 1) {
    console.log(`  paymentValue .. ${brl(p.paymentValue)} × ${parcelas} = ${brl(p.paymentValue * parcelas)}`);
    const cobrancas = await api(`/installments/${p.id}/payments`);
    const valores = cobrancas.data.map((c) => Number(c.value));
    const soma = valores.reduce((a, b) => a + b, 0);
    const unicos = [...new Set(valores)];
    console.log(`  parcelas ...... ${unicos.map(brl).join(" / ")}`);
    console.log(`  soma real ..... ${brl(soma)}  ${Math.abs(soma - PRECO) < 0.01 ? "= preço ✓" : `≠ preço (${brl(soma - PRECO)} a mais)`}`);
    await api(`/installments/${p.id}`, { method: "DELETE" }).catch(() => {});
  } else {
    await api(`/payments/${p.id}`, { method: "DELETE" }).catch(() => {});
  }
}
console.log("");
