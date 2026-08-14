# LP — Formação Tech Provider

Landing page do **webinar gravado Tech Provider** (R$ 997,90 — 12x de R$ 83,16 sem juros —
pagamento único via **Asaas**). Ensina a criar o próprio app na Meta e transacionar mensagens
de WhatsApp — próprias e de clientes — pela Cloud API oficial.

Construída sobre a base da LP de consultoria (`nattanlima/lpconsultoria-nattan` /
mentoria.prismeapp.com.br), preservando o design system dourado sobre fundo escuro.

- **No ar:** https://techprovider.prismeapp.com.br (GitHub Pages + proxy Cloudflare, HTTPS forçado)
- **Repositório:** github.com/nattanlima/lp-techprovider — push na `main` publica via Actions
- **Stack:** Next.js 16 (App Router, `output: 'export'`), Tailwind v4, framer-motion, lucide-react
- **Deploy:** GitHub Pages via `.github/workflows/nextjs.yml` (push na `main` publica)

## Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # gera ./out (estático)
```

## Estrutura

`src/app/page.tsx` monta 13 seções, nesta ordem:

| Seção | Âncora | Papel |
|---|---|---|
| Hero | — | Promessa + prova (números do canal) |
| Problem | `#problema` | A dor: construir sobre API não oficial |
| Empathy | — | A virada: existe caminho oficial self-service |
| HowItWorks | `#caminho` | Os 6 passos do caminho Tech Provider |
| Inclusions | `#curriculo` | 13 módulos + o que vem junto |
| Calculator | `#calculadora` | Simulador de MRR com a mecânica de custo explícita |
| About | `#sobre` | Autoridade operacional (Prisme como prova) |
| SocialProof | `#numeros` | Métricas verificáveis (sem depoimento inventado) |
| Qualifications | `#para-quem` | É para / não é para |
| Comparison | `#comparativo` | QR code vs API oficial + mudança de 01/10/2026 |
| Offer | `#oferta` | Preço, garantia dupla, CTA de checkout |
| FAQ | `#faq` | 9 objeções reais, incluindo as que não favorecem a venda |

**[COPY_DECK.md](COPY_DECK.md) é a fonte única de copy, tom e fatos verificados.** Antes de
editar texto de qualquer seção, leia o deck — ele traz as regras de claim (o que não pode ser
dito), os números oficiais da Meta e as decisões de posicionamento.

## Pagamento: Asaas

A Stripe foi descartada porque **não tem parcelamento no Brasil** (a documentação oficial de
installments cobre só México, Japão e Mastercard Installments). O Asaas parcela em até 21x —
na prática **12x**, porque só Visa e Mastercard passam desse ponto.

**Como o parcelamento do Asaas funciona:** é divisão aritmética pura. O comprador paga
`valor ÷ n` sem juros, e o lojista absorve a taxa. Não existe, em nenhum endpoint da API, um
campo que gere tabela Price para o comprador — o que existe é `interest`, que é **juros de
mora por atraso**, coisa diferente. Se um dia quiser repassar, é gross-up manual no `value`.

**Custo sobre R$ 997,90.** Os valores abaixo com ✓ foram **medidos no sandbox** (campo
`netValue` da própria API), não tirados da tabela publicada:

| Método | Taxa | Custo | Você recebe | Prazo |
|---|---|---|---|---|
| Pix | R$ 1,99 fixo (R$ 0,99 na promo) | R$ 1,99 | R$ 995,91 | na hora |
| Boleto | R$ 1,99 fixo | R$ 1,99 | R$ 995,91 | D+1 a D+2 |
| Cartão 1x | 1,99% + R$ 0,49 (promo) | R$ 20,34 ✓ | R$ 977,56 ✓ | D+32 |
| Cartão 6x | 2,49% + R$ 0,49 (promo) | R$ 25,32 ✓ | R$ 972,58 ✓ | 6 meses |
| **Cartão 12x** | 2,99% + R$ 0,49 (promo) | **R$ 30,24 ✓** | **R$ 967,66 ✓** | 12 meses, D+32 cada |

Fora da promoção os percentuais sobem para 2,99% (1x), 3,49% (6x) e 3,99% (12x) — em 12x o
custo passa para ~R$ 40,31.

**O R$ 0,49 é cobrado uma única vez por venda, não por parcela** — a medição resolveu essa
dúvida: se fosse por parcela, o custo em 12x teria sido R$ 35,72, e foi R$ 30,24.

O Pix custa 0,2% contra 1,19% da Stripe — a maior vantagem do Asaas para este ticket. E o
parcelamento em 12x sai por apenas ~R$ 10 a mais que a venda à vista: 1% de lift na conversão
já paga a diferença.

**Nos 3 primeiros meses** as taxas caem para R$ 0,99 (Pix/boleto), 1,99% (1x) e 2,99% (12x).
A contagem começa na **criação do cadastro**, não na primeira venda — então abra a conta perto
do lançamento, não com meses de antecedência, para não queimar a promoção.

**Não antecipe recebíveis** a menos que o caixa exija: a antecipação de parcelado custa
1,70% ao mês, o que leva o custo total de uma venda em 12x para cerca de 15% — pior que
Hotmart e Kiwify. Melhor deixar o volume de Pix bancar o caixa.

**Atenção ao descasamento da garantia:** a página promete 14 dias de garantia incondicional,
mas o cartão só liquida em D+32. Um reembolso no início vai acontecer antes de o dinheiro
entrar, e o Asaas exige saldo livre para estornar. Reserve caixa para isso.

### Sandbox: setup automático

```bash
# .env.local (já ignorado pelo git)
ASAAS_TOKEN=$aact_hmlg_...          # sandbox.asaas.com → Configurações → Integrações
WEBHOOK_URL=https://webhook.site/...  # opcional

node scripts/asaas-setup.mjs
```

O script confere as taxas reais da conta, cria o cliente de teste, mede o `netValue` de uma
venda em 12x (respondendo com número se o R$ 0,49 é por venda ou por parcela), cria os dois
links de pagamento e registra o webhook. No fim imprime as duas linhas para colar em
[`src/lib/checkout.ts`](src/lib/checkout.ts). Ele recusa chave de produção de propósito.

Cartões do sandbox: **4444 4444 4444 4444** aprova, **5184 0197 4037 3151** recusa. Pix e
boleto se confirmam à mão no painel.

**Pegadinha do `successUrl`:** o Asaas só aceita callback para um domínio cadastrado na conta
(Minha Conta → Informações → Site). Sem isso, ele recusa o link inteiro com "Não há nenhum
domínio configurado" — não é erro do link, é do callback. O script detecta e cria sem redirect
quando o site está vazio. Cadastrar o site pela API cai em `AWAITING_ACTION_AUTHORIZATION`
(token de ação crítica), então é mais rápido fazer isso pelo painel.

Auxiliares: `node scripts/asaas-conta.mjs` mostra os dados comerciais da conta, e
`node scripts/asaas-diag.mjs` mede o líquido em 1x, 6x e 12x.

### Criar os dois links de pagamento (manualmente)

São dois de propósito. Um link único com `billingType: "UNDEFINED"` + `chargeType:
"INSTALLMENT"` deixaria o comprador **parcelar no boleto** — o Asaas geraria 12 boletos e ele
levaria o curso pagando só o primeiro.

```bash
# LINK 1 — cartão parcelado (CTA principal)
curl -X POST https://api.asaas.com/v3/paymentLinks \
  -H "access_token: $ASAAS_TOKEN" -H "User-Agent: lp-techprovider" \
  -H "Content-Type: application/json" \
  -d '{"name":"Formação Tech Provider","value":997.90,"billingType":"CREDIT_CARD",
       "chargeType":"INSTALLMENT","maxInstallmentCount":12,
       "callback":{"successUrl":"https://techprovider.prismeapp.com.br/obrigado/"}}'

# LINK 2 — Pix/boleto à vista (CTA secundário)
curl -X POST https://api.asaas.com/v3/paymentLinks \
  -H "access_token: $ASAAS_TOKEN" -H "User-Agent: lp-techprovider" \
  -H "Content-Type: application/json" \
  -d '{"name":"Formação Tech Provider — à vista","value":997.90,"billingType":"UNDEFINED",
       "chargeType":"DETACHED","dueDateLimitDays":3,
       "callback":{"successUrl":"https://techprovider.prismeapp.com.br/obrigado/"}}'
```

Dá para criar os dois pelo painel também, sem código. Depois cole as URLs
(`https://www.asaas.com/c/...`) em [`src/lib/checkout.ts`](src/lib/checkout.ts).

## Captura de lead (modal + Worker)

O funil não pode mandar a pessoa direto para o Asaas: aquele checkout roda em domínio de
terceiro, não aceita Pixel e pede onze campos antes do cartão. Quem desiste lá some sem
deixar rastro. Por isso existe um modal de três campos antes.

- **[`src/components/checkout/CheckoutModal.tsx`](src/components/checkout/CheckoutModal.tsx)** —
  nome, e-mail e WhatsApp, com consentimento explícito. Salva parcial a cada campo (quem
  desiste no meio já é lead recuperável) e tem saída para quem não quer preencher.
- **[`worker/src/index.js`](worker/src/index.js)** — grava no D1, cria o checkout, agenda a
  régua no Resend e trata o webhook.

**Está no ar** (`LEAD_API = "/api"` em [`checkout.ts`](src/lib/checkout.ts)). Para desligar e
voltar a mandar direto ao checkout, basta esvaziar essa constante.

### E-mail (Resend)

Os e-mails saem de **`nattan@prismesales.com.br`**, com resposta para
`nattan.lima@prismeapp.com.br`. Esse domínio já está verificado na conta (DKIM e SPF ok,
região sa-east-1) e envia desde abril de 2026 — ou seja, **reputação já construída**. Criar
`send.techprovider.prismeapp.com.br` custaria três semanas de warm-up sem ganho: é a mesma
empresa, e o rodapé da LP já assina Prisme Sales.

Validado com envio real em 14/08/2026: entregue no Gmail, sem cair em spam.

Falta configurar **webhooks de bounce e spam** no Resend — hoje não há nenhum, então uma
lista suja passaria despercebida até a conta ser suspensa (o limite é 4% de bounce).

`node scripts/resend-auditoria.mjs` mostra domínios, registros DNS e o que falta.

### Infraestrutura provisionada (14/08/2026)

| Peça | Estado |
|---|---|
| Worker `techprovider-api` | no ar em `techprovider.prismeapp.com.br/api/*` |
| Banco D1 `techprovider` | `d57824e8-04fd-4ec5-9662-a36903037000` |
| DNS `techprovider` | CNAME → `nattanlima.github.io`, **com proxy** |
| Segredos | `ASAAS_TOKEN` (sandbox), `RESEND_API_KEY`, `ASAAS_WEBHOOK_TOKEN` |
| Webhook no Asaas | registrado no sandbox, 6 eventos |

Conta Cloudflare: **Nattanslima@gmail.com** (`993a5a69...`). O token enxerga também a conta do
PitStopShop, então o script resolve a conta pela **dona da zona**, nunca pela primeira da
lista — do contrário a infraestrutura do curso iria para a conta errada.

O proxy no DNS é o que permite o Worker responder em `/api/*` no mesmo hostname da LP: sem
CORS e com o cookie do Pixel first-party. Custo zero — o free dá 100 mil requisições por dia.
Os leads vão para **D1, nunca KV**: o free do KV só permite mil escritas diárias e a captura
incremental faz duas por lead.

```bash
node scripts/cloudflare-setup.mjs             # diagnóstico, não altera nada
node scripts/cloudflare-setup.mjs --aplicar   # cria o que faltar
cd worker && npx wrangler deploy              # redeploy do Worker
```

Testado ponta a ponta em 14/08: lead gravado no D1, checkout criado no Asaas, régua agendada
no Resend, webhook liberando o acesso (`status: pago`), evento registrado para idempotência e
o endpoint recusando requisição sem token (401).

### Falta para vender de verdade

1. Trocar `ASAAS_BASE` em [`worker/wrangler.jsonc`](worker/wrangler.jsonc) para
   `https://api.asaas.com/v3` e regravar `ASAAS_TOKEN` com a chave `$aact_prod_`.
2. Registrar o webhook na conta de produção do Asaas (o atual aponta para o sandbox).
3. `META_PIXEL_ID` e `META_CAPI_TOKEN` — sem eles o `Purchase` server-side não sai.
4. Turnstile no formulário, antes de expor o `/api/lead` ao tráfego real.
5. Webhook de bounce e spam no Resend.

### Personalização do checkout

`node scripts/asaas-branding.mjs --apply` envia o logo do canal e as cores do design system.
São só três cores e um logo — é tudo que o Asaas permite — e passa por aprovação manual
(no sandbox saiu na hora; em produção conte com algumas horas).

## Pendências antes de publicar

1. **Criar os dois links de pagamento** (acima) e colar as URLs em
   [`src/lib/checkout.ts`](src/lib/checkout.ts). **Enquanto estiverem vazias, todos os CTAs
   caem no WhatsApp como lista de espera** — o site funciona, mas não vende.
2. **Abrir a conta Asaas com CNPJ** (PJ é obrigatório para emitir NFS-e pelo Asaas e a
   análise sai em ~2 dias úteis, contra até 7 na PF). Conferir as taxas reais em
   `GET /v3/myAccount/fees` — elas variam por conta, e `discountExpiration` diz até quando
   vale a promoção. Validar o líquido criando um parcelamento no sandbox e lendo `netValue`.
   **Confirmar por escrito com o suporte que venda de curso online é aceita** — não consegui
   verificar as listas oficiais de atividades restritas (a central de ajuda bloqueia acesso
   automatizado), então não trate como resolvido antes de ter a resposta deles.
3. **Webhook para liberar o acesso** — é o único componente que não roda no GitHub Pages.
   Assine **`PAYMENT_CONFIRMED` e `PAYMENT_RECEIVED`**: no Pix o fluxo vai direto para
   RECEIVED e nunca passa por CONFIRMED, enquanto no cartão o CONFIRMED chega na hora e o
   RECEIVED só 32 dias depois. Deduplique por `payment.id`. O payload **não traz o e-mail** do
   comprador — é preciso um `GET /v3/customers/{id}`. Responda 200 em até 10s. Um Cloudflare
   Worker resolve; no lançamento dá para liberar manualmente pelo painel.
4. **Decidir o desconto no Pix** — a constante `PRECO_PIX` está igual ao preço cheio. Como o
   Pix custa R$ 1,99 contra ~R$ 40 do cartão em 12x, um desconto de até ~R$ 30 ainda deixa o
   Pix mais lucrativo e traz o caixa hoje em vez de ao longo de 12 meses.
5. **Nota fiscal** — a oferta promete "nota fiscal emitida", mas `POST /v3/paymentLinks` não
   tem campo de NF: ou você emite à mão no painel a cada venda, ou o webhook dispara
   `POST /v3/invoices`. Exige PJ com Inscrição Municipal homologada na prefeitura.
6. **Meta Pixel** — hoje reaproveita o pixel da consultoria (`996380206611800`). Decidir se
   usa o mesmo ou um dedicado. A página `/obrigado` já dispara o evento `Purchase`.
7. **OG image própria** — hoje usa `logo_canal.png`. O compartilhamento no WhatsApp é o
   principal canal de divulgação; vale uma imagem 1200×630 desenhada.
8. **Foto e provas** — `principal.png` e `about.png` vieram da LP de consultoria. Substituir
   por imagens no contexto do produto (painel da Meta, app aprovado) fortalece a página.

## Regras que a página precisa manter

- Nunca afirmar que é "o primeiro/único curso de Tech Provider do Brasil" — existe concorrente
  a R$ 397 usando o mesmo termo; o claim seria falso.
- "Oficial" qualifica a API da Meta, nunca o curso ou o Nattan (brand guidelines da Meta).
- Nada de escassez falsa (contador que reseta, "últimas vagas"). O público testa em aba anônima.
- A calculadora precisa manter o disclaimer de "simulação, não promessa de renda" visível.
- Sem depoimentos inventados. Só métricas verificáveis enquanto não houver cases de alunos.
- **"12x sem juros" é literal** — o parcelamento do Asaas não cobra juros do comprador.
  Nunca anunciar "até 21x": só Visa e Mastercard chegam lá, as demais bandeiras param em 12x.
