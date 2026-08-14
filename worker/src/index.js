/**
 * Backend do funil da Formação Tech Provider.
 *
 * A landing page é estática (GitHub Pages) e não pode guardar a chave do Asaas.
 * Este Worker é a única peça com servidor, e faz:
 *
 *   POST /api/lead      valida o Turnstile, grava o lead, cria o checkout e
 *                       agenda a régua. Devolve o link para o browser redirecionar.
 *   POST /api/webhook   recebe o Asaas e libera o acesso — mas só depois de
 *                       CONFIRMAR o pagamento na API do Asaas (o corpo do webhook
 *                       nunca é autoridade sozinho).
 *   GET  /api/health    sinal de vida
 *
 * Princípios de segurança (endurecido após pentest de 14/08/2026):
 *   - Fail-closed: falta de segredo BLOQUEIA, nunca libera.
 *   - O webhook é gatilho, não prova: a venda é confirmada consultando o Asaas.
 *   - Todo dado de usuário é validado (formato, tamanho, tipo) e escapado antes
 *     de ir para HTML de e-mail.
 *   - /api/lead é público, então tem Turnstile + teto de tamanho.
 */

const ORIGEM = "https://techprovider.prismeapp.com.br";

// Preço do produto. A liberação exige que o valor pago bata com isto — com uma
// folga para baixo que cobre um eventual desconto de Pix, mas trava a fraude de
// "pagar R$ 5 e liberar R$ 997,90".
const PRECO = 997.9;
const PRECO_MINIMO = 900;

// Tetos de tamanho: sem isto um bot infla cada linha do D1 com centenas de KB.
const LIMITES = { nome: 120, email: 160, telefone: 20, utm: 512, consentimento: 400, leadId: 40 };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const CORS = {
  "Access-Control-Allow-Origin": ORIGEM,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });

const worker = {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (pathname === "/api/health") return json({ ok: true });

    try {
      if (pathname === "/api/lead" && request.method === "POST") {
        return await tratarLead(request, env, ctx);
      }
      if (pathname === "/api/webhook" && request.method === "POST") {
        return await tratarWebhook(request, env, ctx);
      }
    } catch (err) {
      // Loga só a mensagem, nunca o corpo (que tem PII) nem segredos.
      console.error(pathname, err?.message || "erro");
      // 500 no /lead viraria erro no console do comprador na hora de pagar; o
      // front tem fallback para o link fixo, então devolvemos checkoutUrl nulo.
      return pathname === "/api/lead" ? json({ checkoutUrl: null }) : json({ erro: true }, 500);
    }

    return json({ erro: "rota inexistente" }, 404);
  },
};

export default worker;

/* --------------------------------------------------------------- helpers ---- */

// Comparação de tempo constante: um !== simples vaza o token byte a byte por
// timing. Compara hashes de mesmo tamanho, então o tempo não depende do conteúdo.
async function igualSeguro(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const ha = await crypto.subtle.digest("SHA-256", enc.encode(a));
  const hb = await crypto.subtle.digest("SHA-256", enc.encode(b));
  const va = new Uint8Array(ha);
  const vb = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const soDigitos = (v) => String(v ?? "").replace(/\D/g, "").slice(0, 15);

const escapar = (v) =>
  String(v ?? "—").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]);

/* --------------------------------------------------------------- turnstile ---- */

async function turnstileOk(env, token, ip) {
  // Fail-closed: sem segredo, ninguém passa.
  if (!env.TURNSTILE_SECRET) {
    console.error("TURNSTILE_SECRET ausente — bloqueando /api/lead");
    return false;
  }
  if (!token) return false;
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
    });
    const j = await r.json();
    return j.success === true;
  } catch {
    return false;
  }
}

/* ---------------------------------------------------------------- lead ---- */

async function tratarLead(request, env, ctx) {
  const dados = await request.json().catch(() => null);
  if (!dados || typeof dados !== "object") return json({ erro: "payload inválido" }, 400);

  const leadId = str(dados.leadId, LIMITES.leadId);
  const email = str(dados.email, LIMITES.email).trim().toLowerCase();
  const nome = str(dados.nome, LIMITES.nome);
  const telefone = soDigitos(dados.telefone);
  const modo = dados.modo === "pix" ? "pix" : "cartao";
  const utm = str(dados.utm, LIMITES.utm);
  const parcial = dados.parcial === true;
  const aceite = dados.aceite === true;

  // Validação de formato antes de qualquer efeito colateral.
  if (!UUID_RE.test(leadId)) return json({ erro: "leadId inválido" }, 400);
  if (!EMAIL_RE.test(email)) return json({ erro: "e-mail inválido" }, 400);

  const ip = request.headers.get("CF-Connecting-IP") || "";

  // Turnstile só no envio final (o parcial é gravação silenciosa e frequente).
  // Sem consentimento, nada de gravar nem disparar e-mail.
  if (!parcial) {
    if (!aceite) return json({ erro: "consentimento obrigatório" }, 400);
    const ok = await turnstileOk(env, dados.turnstile, ip);
    if (!ok) return json({ erro: "verificação anti-robô falhou" }, 403);
  }

  const agora = new Date().toISOString();
  const consentimento = aceite ? str(dados.consentimento, LIMITES.consentimento) : "";

  await env.DB.prepare(
    `INSERT INTO leads (id, nome, email, telefone, modo, utm, ip, consentimento, criado_em, atualizado_em)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)
     ON CONFLICT(id) DO UPDATE SET
       nome = COALESCE(NULLIF(?2, ''), nome),
       email = COALESCE(NULLIF(?3, ''), email),
       telefone = COALESCE(NULLIF(?4, ''), telefone),
       consentimento = COALESCE(NULLIF(?8, ''), consentimento),
       atualizado_em = ?9`
  )
    .bind(leadId, nome, email, telefone, modo, utm, ip, consentimento, agora)
    .run();

  // Parcial é só rastro de quem está preenchendo: não cria checkout nem e-mail.
  if (parcial) return json({ ok: true });

  const checkoutUrl = await criarCheckout(env, leadId);
  await env.DB.prepare(`UPDATE leads SET checkout_url = ?1 WHERE id = ?2`)
    .bind(checkoutUrl || "", leadId)
    .run();

  ctx.waitUntil(
    Promise.allSettled([
      enviarEmailBoasVindas(env, { nome, email, checkoutUrl }),
      agendarRegua(env, { leadId, nome, email, checkoutUrl }),
      notificarInterno(env, { leadId, nome, email, telefone, utm, checkoutUrl }),
    ])
  );

  return json({ checkoutUrl });
}

async function criarCheckout(env, leadId) {
  if (!env.ASAAS_TOKEN) return null;

  try {
    const res = await fetch(`${env.ASAAS_BASE}/checkouts`, {
      method: "POST",
      headers: {
        access_token: env.ASAAS_TOKEN,
        "Content-Type": "application/json",
        "User-Agent": "lp-techprovider-worker",
      },
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({
        billingTypes: ["CREDIT_CARD", "PIX"],
        chargeTypes: ["DETACHED", "INSTALLMENT"],
        installment: { maxInstallmentCount: 12 },
        minutesToExpire: 1440,
        externalReference: leadId,
        items: [
          {
            name: "Formação Tech Provider",
            description: "Webinar gravado: do básico ao avançado na API oficial do WhatsApp",
            quantity: 1,
            value: PRECO,
          },
        ],
        callback: {
          successUrl: `${ORIGEM}/obrigado/`,
          cancelUrl: `${ORIGEM}/#oferta`,
          expiredUrl: `${ORIGEM}/#oferta`,
        },
      }),
    });
    if (!res.ok) {
      console.error("checkout falhou", res.status);
      return null;
    }
    const { link, id } = await res.json();
    await env.DB.prepare(`UPDATE leads SET checkout_id = ?1 WHERE id = ?2`).bind(id, leadId).run();
    return link;
  } catch (e) {
    console.error("checkout erro", e?.message);
    return null;
  }
}

/* ------------------------------------------------------------- webhook ---- */

const LIBERA_ACESSO = new Set(["PAYMENT_CONFIRMED", "PAYMENT_RECEIVED", "CHECKOUT_PAID"]);
const REVOGA_ACESSO = new Set(["PAYMENT_REFUNDED", "PAYMENT_CHARGEBACK_REQUESTED", "PAYMENT_DELETED"]);

async function tratarWebhook(request, env, ctx) {
  // Fail-closed: sem o segredo configurado, o webhook não processa NADA.
  if (!env.ASAAS_WEBHOOK_TOKEN) {
    console.error("ASAAS_WEBHOOK_TOKEN ausente — recusando webhook");
    return json({ erro: "config" }, 503);
  }
  const token = request.headers.get("asaas-access-token") || "";
  if (!(await igualSeguro(token, env.ASAAS_WEBHOOK_TOKEN))) {
    return json({ erro: "não autorizado" }, 401);
  }

  const evento = await request.json().catch(() => null);
  const eventoId = evento?.id;
  const tipo = evento?.event;
  if (!evento || typeof eventoId !== "string" || !tipo) {
    return json({ erro: "evento inválido" }, 400);
  }

  // Idempotência do "pelo menos uma vez" do Asaas (não é controle de segurança —
  // a segurança vem da confirmação out-of-band abaixo).
  const novo = await env.DB.prepare(
    `INSERT OR IGNORE INTO eventos (id, tipo, recebido_em) VALUES (?1, ?2, ?3)`
  )
    .bind(eventoId, tipo, new Date().toISOString())
    .run();
  if (novo.meta.changes === 0) return json({ ok: true, duplicado: true });

  const pagamento = evento.payment || {};
  // O elo real com o lead é o checkoutSession. O externalReference NÃO se propaga
  // do checkout para o pagamento (vem nulo) — descoberto em teste real.
  const checkoutId = pagamento.checkoutSession || evento.checkout?.id || null;
  const pagamentoId = pagamento.id || null;
  const ref = pagamento.externalReference || null;

  if (LIBERA_ACESSO.has(tipo)) {
    ctx.waitUntil(liberarSeConfirmado(env, { pagamentoId, checkoutId, tipo }));
  } else if (REVOGA_ACESSO.has(tipo)) {
    ctx.waitUntil(revogarAcesso(env, { ref, checkoutId, pagamentoId }));
  } else if (tipo === "PAYMENT_CREDIT_CARD_CAPTURE_REFUSED") {
    ctx.waitUntil(avisarCartaoRecusado(env, { ref, checkoutId }));
  }

  return json({ ok: true }); // 200 rápido; o Asaas espera resposta em 10s
}

async function getAsaas(env, path) {
  try {
    const r = await fetch(`${env.ASAAS_BASE}${path}`, {
      headers: { access_token: env.ASAAS_TOKEN, "User-Agent": "lp-techprovider-worker" },
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) {
    console.error("asaas", path, e?.message);
    return null;
  }
}

// O CORAÇÃO DA SEGURANÇA FINANCEIRA: o corpo do webhook é só um aviso. A verdade
// vem de consultas AUTENTICADAS à API do Asaas. Forjar um PAYMENT_CONFIRMED não
// adianta — o pagamento não existe lá, e nada é liberado.
async function liberarSeConfirmado(env, { pagamentoId, checkoutId, tipo }) {
  if (!env.ASAAS_TOKEN) return;

  // CHECKOUT_PAID não traz payment.id, só o checkout. O PAYMENT_CONFIRMED (que
  // sempre chega junto) traz o pagamento — então este caminho é o principal.
  if (!pagamentoId) return;

  const pag = await getAsaas(env, `/payments/${encodeURIComponent(pagamentoId)}`);
  if (!pag) {
    console.error("pagamento não encontrado no Asaas"); // forjado → não existe
    return;
  }

  const statusOk = ["CONFIRMED", "RECEIVED", "RECEIVED_IN_CASH"].includes(pag.status);
  if (!statusOk) {
    console.error(`status recusado: ${pag.status}`);
    return;
  }

  // O checkout que amarra ao lead vem da fonte, não do webhook.
  const sessao = pag.checkoutSession || checkoutId;
  if (!sessao) {
    console.error("pagamento sem checkoutSession");
    return;
  }

  // Valor total: parcelamento tem um grupo com o total; à vista é o próprio
  // pagamento. Cada parcela isolada é uma fração — usar o grupo evita reprovar
  // uma venda legítima parcelada.
  let total = Number(pag.value);
  if (pag.installment) {
    const grupo = await getAsaas(env, `/installments/${encodeURIComponent(pag.installment)}`);
    if (grupo) total = Number(grupo.value);
  }
  if (!(total >= PRECO_MINIMO)) {
    console.error(`valor abaixo do mínimo: ${total}`);
    return;
  }

  const lead = await env.DB.prepare(`SELECT * FROM leads WHERE checkout_id = ?1`).bind(sessao).first();
  if (!lead) {
    console.error("pagamento confirmado sem lead correspondente");
    return;
  }
  if (lead.liberado_em) return; // já liberado (as outras parcelas caem aqui)

  await env.DB.prepare(
    `UPDATE leads SET status = 'pago', liberado_em = ?1, pagamento_id = ?2 WHERE id = ?3`
  )
    .bind(new Date().toISOString(), pag.id, lead.id)
    .run();

  await Promise.allSettled([
    cancelarRegua(env, lead.id),
    enviarEmailAcesso(env, lead),
    notificarVenda(env, { lead, valor: total }),
  ]);

  console.log(`acesso liberado (${tipo})`);
}

// Acha o lead pelos elos possíveis: pagamento já gravado, checkout, ou o
// externalReference (fluxo de pagamento direto, sem checkout).
async function acharLead(env, { pagamentoId, checkoutId, ref }) {
  if (pagamentoId) {
    const l = await env.DB.prepare(`SELECT * FROM leads WHERE pagamento_id = ?1`).bind(pagamentoId).first();
    if (l) return l;
  }
  if (checkoutId) {
    const l = await env.DB.prepare(`SELECT * FROM leads WHERE checkout_id = ?1`).bind(checkoutId).first();
    if (l) return l;
  }
  if (ref) {
    const l = await env.DB.prepare(`SELECT * FROM leads WHERE id = ?1`).bind(ref).first();
    if (l) return l;
  }
  return null;
}

async function revogarAcesso(env, { ref, checkoutId, pagamentoId }) {
  const lead = await acharLead(env, { pagamentoId, checkoutId, ref });
  if (!lead) return;
  // Zera liberado_em também: senão o registro fica "revogado" mas com data de
  // liberação, e a área de membros (quando existir) precisa ver o acesso caído.
  await env.DB.prepare(`UPDATE leads SET status = 'revogado', liberado_em = NULL WHERE id = ?1`)
    .bind(lead.id)
    .run();
  console.log("acesso revogado");
}

async function avisarCartaoRecusado(env, { ref, checkoutId }) {
  const lead = await acharLead(env, { checkoutId, ref });
  if (lead) await enviarEmailCartaoRecusado(env, { lead });
}

/* --------------------------------------------------------------- e-mail ---- */

const REMETENTE = "Nattan Lima <nattan@prismesales.com.br>";
const RESPONDER_PARA = "nattan.lima@prismeapp.com.br";
const WHATSAPP_SUPORTE =
  "https://wa.me/5524992592320?text=" +
  encodeURIComponent("Acabei de comprar a Formação Tech Provider!");

async function resend(env, caminho, corpo, idempotencyKey) {
  if (!env.RESEND_API_KEY) return null;
  try {
    const res = await fetch(`https://api.resend.com${caminho}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({ reply_to: RESPONDER_PARA, ...corpo }),
    });
    if (!res.ok) {
      console.error("resend", res.status);
      return null;
    }
    return res.json();
  } catch (e) {
    console.error("resend erro", e?.message);
    return null;
  }
}

const layout = (titulo, corpo) => `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#f6f6f4;font-family:-apple-system,'Segoe UI',Arial,sans-serif;color:#1a1917">
  <div style="max-width:520px;margin:0 auto;padding:32px 24px">
    <h1 style="font-size:22px;line-height:1.3;margin:0 0 16px">${titulo}</h1>
    ${corpo}
    <p style="color:#8a857d;font-size:12px;margin-top:40px;border-top:1px solid #e2ded6;padding-top:16px">
      Faz q Vende · Prisme Sales · CNPJ 34.322.622/0001-58
    </p>
  </div>
</body></html>`;

const botao = (url, texto) =>
  `<p style="margin:24px 0"><a href="${escapar(url)}" style="display:inline-block;background:#F59E0B;color:#020617;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:12px">${escapar(texto)}</a></p>`;

// primeiro nome, sempre escapado — nunca confiar no que veio do formulário.
const primeiroNome = (nome, padrao) => escapar((nome || "").split(" ")[0] || padrao);

function enviarEmailBoasVindas(env, { nome, email, checkoutUrl }) {
  if (!checkoutUrl) return null;
  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: email,
      subject: "Seu acesso à Formação Tech Provider está a um passo",
      html: layout(
        `${primeiroNome(nome, "tudo bem")}, guardei seu lugar`,
        `<p>É só concluir o pagamento e o acesso é liberado automaticamente.</p>
         <p><strong>12x de R$ 83,16 sem juros</strong> no cartão, ou R$ 997,90 à vista no Pix.</p>
         ${botao(checkoutUrl, "Concluir minha inscrição")}
         <p style="color:#6b6862;font-size:13px">Este link vale por 24 horas. Se expirar, é só me responder que eu mando outro.</p>`
      ),
    },
    `boas-vindas/${email}`
  );
}

// Entrega é feita por fora (manual): o e-mail confirma o pagamento e avisa que o
// acesso chega pelo WhatsApp/e-mail. Nada de link para área de membros — não há.
// O Nattan recebe em paralelo o e-mail "fale com o aluno" e envia o acesso.
function enviarEmailAcesso(env, lead) {
  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: lead.email,
      subject: "Pagamento confirmado — bem-vindo à Formação Tech Provider",
      html: layout(
        `${primeiroNome(lead.nome, "tudo certo")}, seu pagamento foi confirmado`,
        `<p>Bem-vindo à <strong>Formação Tech Provider</strong>. Seu acesso é vitalício, com todas as atualizações inclusas — incluindo a aula sobre as mudanças de tarifação da Meta de outubro.</p>
         <p>Em instantes eu te envio o acesso completo <strong>por aqui e pelo WhatsApp</strong>. É só ficar de olho.</p>
         ${botao(WHATSAPP_SUPORTE, "Falar comigo no WhatsApp")}
         <p style="color:#6b6862;font-size:13px">Se preferir, é só responder este e-mail que eu te respondo direto.</p>`
      ),
    },
    `acesso/${lead.pagamento_id || lead.id}`
  );
}

function enviarEmailCartaoRecusado(env, { lead }) {
  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: lead.email,
      subject: "Seu cartão foi recusado — mas dá pra resolver",
      html: layout(
        "O banco recusou a cobrança",
        `<p>Acontece bastante, e quase nunca é problema seu: costuma ser limite ou bloqueio automático do banco para compras online.</p>
         <p>O caminho mais rápido é o <strong>Pix</strong>, que cai na hora.</p>
         ${botao(lead.checkout_url || `${ORIGEM}/#oferta`, "Tentar de novo")}`
      ),
    },
    `recusado/${lead.id}`
  );
}

// Régua de recuperação sem cron: o Resend agenda, o webhook cancela ao pagar.
// Idempotency-Key por toque impede que replays agendem os mesmos e-mails de novo.
async function agendarRegua(env, { leadId, nome, email, checkoutUrl }) {
  if (!env.RESEND_API_KEY || !checkoutUrl) return;

  const nomeSeguro = primeiroNome(nome, "");
  const toques = [
    { id: "1h", quando: "in 1 hour", assunto: "Ficou alguma dúvida sobre a formação?" },
    { id: "24h", quando: "in 24 hours", assunto: "O que você constrói na primeira semana" },
    { id: "72h", quando: "in 72 hours", assunto: "Última chamada para a turma deste mês" },
  ];

  const ids = [];
  for (const t of toques) {
    const r = await resend(
      env,
      "/emails",
      {
        from: REMETENTE,
        to: email,
        subject: t.assunto,
        scheduled_at: t.quando,
        html: layout(
          t.assunto,
          `<p>Oi ${nomeSeguro}, vi que você começou a inscrição na Formação Tech Provider e não concluiu.</p>
           <p>Se for dúvida, me responde este e-mail que eu tiro. Se for o momento, o link continua valendo:</p>
           ${botao(checkoutUrl, "Retomar minha inscrição")}`
        ),
      },
      `regua/${leadId}/${t.id}`
    );
    if (r?.id) ids.push(r.id);
  }

  if (ids.length) {
    await env.DB.prepare(`UPDATE leads SET regua_ids = ?1 WHERE id = ?2`)
      .bind(JSON.stringify(ids), leadId)
      .run();
  }
}

async function cancelarRegua(env, leadId) {
  const row = await env.DB.prepare(`SELECT regua_ids FROM leads WHERE id = ?1`).bind(leadId).first();
  if (!row?.regua_ids || !env.RESEND_API_KEY) return;
  for (const id of JSON.parse(row.regua_ids)) {
    await fetch(`https://api.resend.com/emails/${id}/cancel`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}` },
      signal: AbortSignal.timeout(5000),
    }).catch(() => {});
  }
}

/* ------------------------------------------------------------ notificação ---- */

const INTERNO = "nattan.lima@prismeapp.com.br";

function notificarInterno(env, { leadId, nome, email, telefone, utm, checkoutUrl }) {
  const fone = soDigitos(telefone);
  const wa = fone ? `https://wa.me/${fone.startsWith("55") ? fone : `55${fone}`}` : null;

  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: INTERNO,
      reply_to: email,
      subject: `Novo lead: ${escapar(nome || email)}`,
      html: `<!doctype html><html lang="pt-BR"><body style="font-family:-apple-system,'Segoe UI',Arial,sans-serif;color:#1a1917">
        <h2 style="margin:0 0 16px">Novo lead na Formação Tech Provider</h2>
        <table cellpadding="6" style="border-collapse:collapse;font-size:14px">
          <tr><td><strong>Nome</strong></td><td>${escapar(nome)}</td></tr>
          <tr><td><strong>E-mail</strong></td><td>${escapar(email)}</td></tr>
          <tr><td><strong>WhatsApp</strong></td><td>${wa ? `<a href="${escapar(wa)}">${escapar(telefone)}</a>` : "—"}</td></tr>
          <tr><td><strong>Origem</strong></td><td>${escapar(utm) || "direto"}</td></tr>
          <tr><td><strong>Checkout</strong></td><td>${checkoutUrl ? `<a href="${escapar(checkoutUrl)}">abrir</a>` : "—"}</td></tr>
          <tr><td><strong>ID</strong></td><td>${escapar(leadId)}</td></tr>
        </table>
        <p style="color:#6b6862;font-size:13px;margin-top:20px">
          Ainda não comprou. Se não converter, o follow-up automático sai em 1h, 24h e 72h.<br>
          Responder este e-mail fala direto com o lead.
        </p>
      </body></html>`,
    },
    `lead-interno/${leadId}`
  );
}

function notificarVenda(env, { lead, valor }) {
  const fone = soDigitos(lead.telefone);
  const wa = fone
    ? `https://wa.me/${fone.startsWith("55") ? fone : `55${fone}`}?text=${encodeURIComponent(
        `Olá ${(lead.nome || "").split(" ")[0]}! Aqui é o Nattan. Vi que você entrou na Formação Tech Provider — bem-vindo! Já está com o acesso?`
      )}`
    : null;

  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: INTERNO,
      reply_to: lead.email,
      subject: `VENDA — fale com ${escapar(lead.nome || lead.email)}`,
      html: `<!doctype html><html lang="pt-BR"><body style="font-family:-apple-system,'Segoe UI',Arial,sans-serif;color:#1a1917">
        <h2 style="margin:0 0 8px">Venda confirmada 🎉</h2>
        <p style="margin:0 0 20px;color:#1a7f4b;font-weight:600">Entre em contato com o aluno para dar as boas-vindas e garantir que o acesso chegou.</p>
        <table cellpadding="6" style="border-collapse:collapse;font-size:14px">
          <tr><td><strong>Aluno</strong></td><td>${escapar(lead.nome)}</td></tr>
          <tr><td><strong>E-mail</strong></td><td><a href="mailto:${escapar(lead.email)}">${escapar(lead.email)}</a></td></tr>
          <tr><td><strong>WhatsApp</strong></td><td>${wa ? `<a href="${escapar(wa)}">${escapar(lead.telefone)}</a>` : escapar(lead.telefone) || "—"}</td></tr>
          <tr><td><strong>Valor</strong></td><td>R$ ${escapar(valor ?? "997,90")}</td></tr>
        </table>
        ${wa ? `<p style="margin:24px 0"><a href="${escapar(wa)}" style="display:inline-block;background:#25D366;color:#fff;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:10px">Chamar no WhatsApp</a></p>` : ""}
        <p style="color:#6b6862;font-size:13px;margin-top:8px">O aluno já recebeu o e-mail de acesso automaticamente. A régua de recuperação foi cancelada.</p>
      </body></html>`,
    },
    `venda-interna/${lead.id}`
  );
}
