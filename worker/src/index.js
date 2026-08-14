/**
 * Backend do funil da Formação Tech Provider.
 *
 * A landing page é estática (GitHub Pages) e não pode guardar a chave do Asaas.
 * Este Worker é a única peça com servidor, e faz três coisas:
 *
 *   POST /api/lead      grava o lead, agenda a régua de recuperação e devolve o
 *                       link de checkout para onde o browser redireciona
 *   POST /api/webhook   recebe o Asaas, libera o acesso, cancela a régua e
 *                       manda a conversão para o Meta (server-side)
 *   GET  /api/health    sinal de vida
 *
 * Regra que organiza tudo: a VENDA SE COMPLETA NO WEBHOOK, nunca no redirect.
 * Se o comprador fechar a aba, o successUrl não dispara — o webhook dispara.
 */

const CORS = {
  "Access-Control-Allow-Origin": "https://techprovider.prismeapp.com.br",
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
      console.error(pathname, err.stack || err.message);
      // Nunca devolver 500 no /lead: o front tem fallback, mas um 500 aqui
      // vira erro no console do comprador bem na hora de pagar.
      return pathname === "/api/lead" ? json({ checkoutUrl: null }) : json({ erro: true }, 500);
    }

    return json({ erro: "rota inexistente" }, 404);
  },
};

export default worker;

/* ---------------------------------------------------------------- lead ---- */

async function tratarLead(request, env, ctx) {
  const dados = await request.json();
  const { leadId, nome, email, telefone, modo = "cartao", parcial, consentimento, utm } = dados;

  if (!leadId || !email) return json({ erro: "dados incompletos" }, 400);

  const agora = new Date().toISOString();
  const ip = request.headers.get("CF-Connecting-IP") || "";

  // upsert: a captura incremental chama isto várias vezes com o mesmo leadId
  await env.DB.prepare(
    `INSERT INTO leads (id, nome, email, telefone, modo, utm, ip, consentimento, criado_em, atualizado_em)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)
     ON CONFLICT(id) DO UPDATE SET
       nome = COALESCE(NULLIF(?2, ''), nome),
       email = COALESCE(NULLIF(?3, ''), email),
       telefone = COALESCE(NULLIF(?4, ''), telefone),
       atualizado_em = ?9`
  )
    .bind(leadId, nome || "", email, telefone || "", modo, utm || "", ip, consentimento || "", agora)
    .run();

  // Parcial é só rastro de quem está preenchendo: não gera checkout nem e-mail.
  if (parcial) return json({ ok: true });

  const checkoutUrl = await criarCheckout(env, leadId);

  await env.DB.prepare(`UPDATE leads SET checkout_url = ?1 WHERE id = ?2`)
    .bind(checkoutUrl || "", leadId)
    .run();

  // Nada disso pode segurar o redirect do comprador.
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
  // Sem chave configurada, o front usa o link fixo — a venda continua de pé.
  if (!env.ASAAS_TOKEN) return null;

  const res = await fetch(`${env.ASAAS_BASE}/checkouts`, {
    method: "POST",
    headers: {
      access_token: env.ASAAS_TOKEN,
      "Content-Type": "application/json",
      "User-Agent": "lp-techprovider-worker",
    },
    body: JSON.stringify({
      // Pix à vista e cartão parcelado convivem na mesma tela.
      billingTypes: ["CREDIT_CARD", "PIX"],
      chargeTypes: ["DETACHED", "INSTALLMENT"],
      installment: { maxInstallmentCount: 12 },
      // 24h é o teto do Asaas. Menos que isso mataria o link do e-mail de
      // recuperação antes de a pessoa voltar.
      minutesToExpire: 1440,
      externalReference: leadId,
      items: [
        {
          name: "Formação Tech Provider",
          description: "Webinar gravado: do básico ao avançado na API oficial do WhatsApp",
          quantity: 1,
          value: 997.9,
        },
      ],
      callback: {
        successUrl: "https://techprovider.prismeapp.com.br/obrigado/",
        cancelUrl: "https://techprovider.prismeapp.com.br/#oferta",
        expiredUrl: "https://techprovider.prismeapp.com.br/#oferta",
      },
      // customerData exigiria CEP e endereço, que não pedimos no modal de 3
      // campos. O comprador preenche na tela do Asaas.
    }),
  });

  if (!res.ok) {
    console.error("checkout falhou", res.status, await res.text());
    return null;
  }
  const { link, id } = await res.json();
  await env.DB.prepare(`UPDATE leads SET checkout_id = ?1 WHERE id = ?2`).bind(id, leadId).run();
  return link;
}

/* ------------------------------------------------------------- webhook ---- */

const LIBERA_ACESSO = new Set(["PAYMENT_CONFIRMED", "PAYMENT_RECEIVED", "CHECKOUT_PAID"]);
const REVOGA_ACESSO = new Set([
  "PAYMENT_REFUNDED",
  "PAYMENT_CHARGEBACK_REQUESTED",
  "PAYMENT_DELETED",
]);

async function tratarWebhook(request, env, ctx) {
  if (env.ASAAS_WEBHOOK_TOKEN) {
    const token = request.headers.get("asaas-access-token");
    if (token !== env.ASAAS_WEBHOOK_TOKEN) return json({ erro: "não autorizado" }, 401);
  }

  const evento = await request.json();
  const { id: eventoId, event: tipo } = evento;

  // O Asaas entrega "pelo menos uma vez": sem isto o aluno recebe o e-mail de
  // boas-vindas três vezes.
  const novo = await env.DB.prepare(
    `INSERT OR IGNORE INTO eventos (id, tipo, recebido_em) VALUES (?1, ?2, ?3)`
  )
    .bind(eventoId, tipo, new Date().toISOString())
    .run();

  if (novo.meta.changes === 0) return json({ ok: true, duplicado: true });

  const pagamento = evento.payment || evento.checkout || {};
  const ref = pagamento.externalReference || null;
  const checkoutId = evento.checkout?.id || null;

  const lead = ref
    ? await env.DB.prepare(`SELECT * FROM leads WHERE id = ?1`).bind(ref).first()
    : checkoutId
      ? await env.DB.prepare(`SELECT * FROM leads WHERE checkout_id = ?1`).bind(checkoutId).first()
      : null;

  if (LIBERA_ACESSO.has(tipo)) {
    // No cartão parcelado, PAYMENT_CONFIRMED chega na autorização e
    // PAYMENT_RECEIVED só em D+32. Liberar no primeiro: ninguém espera um mês.
    ctx.waitUntil(liberarAcesso(env, { lead, pagamento, tipo }));
  } else if (REVOGA_ACESSO.has(tipo)) {
    ctx.waitUntil(revogarAcesso(env, { lead, pagamento }));
  } else if (tipo === "PAYMENT_CREDIT_CARD_CAPTURE_REFUSED") {
    // ~15% das tentativas no Brasil. Oferecer Pix aqui costuma ser o e-mail de
    // melhor retorno do funil inteiro.
    ctx.waitUntil(enviarEmailCartaoRecusado(env, { lead }));
  }

  // Responder rápido: o Asaas espera 200 em até 10 segundos.
  return json({ ok: true });
}

async function liberarAcesso(env, { lead, pagamento, tipo }) {
  if (!lead) return console.warn("pagamento sem lead", pagamento.id);

  const jaLiberado = await env.DB.prepare(`SELECT liberado_em FROM leads WHERE id = ?1`)
    .bind(lead.id)
    .first();
  if (jaLiberado?.liberado_em) return;

  await env.DB.prepare(
    `UPDATE leads SET status = 'pago', liberado_em = ?1, pagamento_id = ?2 WHERE id = ?3`
  )
    .bind(new Date().toISOString(), pagamento.id || "", lead.id)
    .run();

  await Promise.allSettled([
    cancelarRegua(env, lead.id),
    enviarEmailAcesso(env, lead),
    notificarVenda(env, { lead, pagamento }),
  ]);

  console.log(`acesso liberado: ${lead.email} (${tipo})`);
}

async function revogarAcesso(env, { lead }) {
  if (!lead) return;
  await env.DB.prepare(`UPDATE leads SET status = 'revogado' WHERE id = ?1`).bind(lead.id).run();
  console.log(`acesso revogado: ${lead.email}`);
}

/* --------------------------------------------------------------- e-mail ---- */

// prismesales.com.br é o domínio já verificado no Resend (DKIM e SPF ok, região
// sa-east-1) e com quatro meses de envio — ou seja, reputação construída. Criar
// um domínio novo custaria três semanas de warm-up sem ganho real: é a mesma
// empresa, e o rodapé da LP já assina Prisme Sales.
const REMETENTE = "Nattan Lima <nattan@prismesales.com.br>";
const RESPONDER_PARA = "nattan.lima@prismeapp.com.br";

async function resend(env, caminho, corpo, idempotencyKey) {
  if (!env.RESEND_API_KEY) return null;
  const res = await fetch(`https://api.resend.com${caminho}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      // O Asaas reentrega webhooks: sem isto o aluno recebe o mesmo e-mail 3x.
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    // reply_to no domínio do dia a dia: resposta de aluno não pode cair num
    // remetente que ninguém lê.
    body: JSON.stringify({ reply_to: RESPONDER_PARA, ...corpo }),
  });
  if (!res.ok) {
    console.error("resend", res.status, await res.text());
    return null;
  }
  return res.json();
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
  `<p style="margin:24px 0"><a href="${url}" style="display:inline-block;background:#F59E0B;color:#020617;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:12px">${texto}</a></p>`;

function enviarEmailBoasVindas(env, { nome, email, checkoutUrl }) {
  if (!checkoutUrl) return null;
  const primeiro = (nome || "").split(" ")[0] || "tudo bem";
  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: email,
      subject: "Seu acesso à Formação Tech Provider está a um passo",
      html: layout(
        `${primeiro}, guardei seu lugar`,
        `<p>É só concluir o pagamento e o acesso é liberado automaticamente.</p>
         <p><strong>12x de R$ 83,16 sem juros</strong> no cartão, ou R$ 997,90 à vista no Pix.</p>
         ${botao(checkoutUrl, "Concluir minha inscrição")}
         <p style="color:#6b6862;font-size:13px">Este link vale por 24 horas. Se expirar, é só me responder que eu mando outro.</p>`
      ),
    },
    `boas-vindas/${email}`
  );
}

function enviarEmailAcesso(env, lead) {
  const primeiro = (lead.nome || "").split(" ")[0] || "tudo certo";
  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: lead.email,
      subject: "Pagamento confirmado — seu acesso está liberado",
      html: layout(
        `${primeiro}, bem-vindo à Formação Tech Provider`,
        `<p>Pagamento confirmado. Seu acesso está liberado e é vitalício, com todas as atualizações inclusas — incluindo a aula sobre as mudanças de tarifação da Meta de outubro.</p>
         ${botao("https://techprovider.prismeapp.com.br/acesso/", "Começar agora")}
         <p>Qualquer coisa, é só chamar no WhatsApp. Não fica travado sozinho.</p>`
      ),
    },
    `acesso/${lead.pagamento_id || lead.id}`
  );
}

function enviarEmailCartaoRecusado(env, { lead }) {
  if (!lead) return null;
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
         ${botao(lead.checkout_url || "https://techprovider.prismeapp.com.br/#oferta", "Tentar de novo")}`
      ),
    },
    `recusado/${lead.id}`
  );
}

// Régua de recuperação sem cron: o Resend agenda, e o webhook cancela quando a
// pessoa paga. scheduled_at aceita linguagem natural e até 30 dias à frente.
async function agendarRegua(env, { leadId, nome, email, checkoutUrl }) {
  if (!env.RESEND_API_KEY || !checkoutUrl) return;

  const toques = [
    { quando: "in 1 hour", assunto: "Ficou alguma dúvida sobre a formação?" },
    { quando: "in 24 hours", assunto: "O que você constrói na primeira semana" },
    { quando: "in 72 hours", assunto: "Última chamada para a turma deste mês" },
  ];

  const ids = [];
  for (const t of toques) {
    const r = await resend(env, "/emails", {
      from: REMETENTE,
      to: email,
      subject: t.assunto,
      scheduled_at: t.quando,
      html: layout(
        t.assunto,
        `<p>Oi ${(nome || "").split(" ")[0] || ""}, vi que você começou a inscrição na Formação Tech Provider e não concluiu.</p>
         <p>Se for dúvida, me responde este e-mail que eu tiro. Se for o momento, o link continua valendo:</p>
         ${botao(checkoutUrl, "Retomar minha inscrição")}`
      ),
    });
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
    }).catch(() => {});
  }
}

/* ------------------------------------------------------------ notificação ---- */

// Cópia interna de cada lead. Sem isso, quem preenche o formulário e não compra
// existiria só no D1 — e ninguém abre banco de dados para lembrar de um cliente.
// Na caixa de entrada, dá para responder na hora.
const INTERNO = "nattan.lima@prismeapp.com.br";

const escapar = (v) =>
  String(v ?? "—").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]);

function notificarInterno(env, { leadId, nome, email, telefone, utm, checkoutUrl }) {
  const fone = String(telefone || "").replace(/\D/g, "");
  const wa = fone ? `https://wa.me/${fone.startsWith("55") ? fone : `55${fone}`}` : null;

  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: INTERNO,
      reply_to: email,
      subject: `Novo lead: ${nome || email}`,
      html: `<!doctype html><html lang="pt-BR"><body style="font-family:-apple-system,'Segoe UI',Arial,sans-serif;color:#1a1917">
        <h2 style="margin:0 0 16px">Novo lead na Formação Tech Provider</h2>
        <table cellpadding="6" style="border-collapse:collapse;font-size:14px">
          <tr><td><strong>Nome</strong></td><td>${escapar(nome)}</td></tr>
          <tr><td><strong>E-mail</strong></td><td><a href="mailto:${escapar(email)}">${escapar(email)}</a></td></tr>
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
    // Uma notificação por lead, mesmo se a requisição for repetida.
    `lead-interno/${leadId}`
  );
}

function notificarVenda(env, { lead, pagamento }) {
  return resend(
    env,
    "/emails",
    {
      from: REMETENTE,
      to: INTERNO,
      subject: `VENDA: ${lead.nome || lead.email}`,
      html: `<!doctype html><html lang="pt-BR"><body style="font-family:-apple-system,'Segoe UI',Arial,sans-serif;color:#1a1917">
        <h2 style="margin:0 0 16px">Venda confirmada</h2>
        <table cellpadding="6" style="border-collapse:collapse;font-size:14px">
          <tr><td><strong>Aluno</strong></td><td>${escapar(lead.nome)}</td></tr>
          <tr><td><strong>E-mail</strong></td><td>${escapar(lead.email)}</td></tr>
          <tr><td><strong>WhatsApp</strong></td><td>${escapar(lead.telefone)}</td></tr>
          <tr><td><strong>Valor</strong></td><td>R$ ${escapar(pagamento.value ?? "997,90")}</td></tr>
          <tr><td><strong>Pagamento</strong></td><td>${escapar(pagamento.id)}</td></tr>
        </table>
        <p style="color:#6b6862;font-size:13px;margin-top:20px">Acesso liberado e régua de recuperação cancelada.</p>
      </body></html>`,
    },
    `venda-interna/${pagamento.id || lead.id}`
  );
}
