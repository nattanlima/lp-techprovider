# LP — Formação Tech Provider

Landing page do **webinar gravado Tech Provider** (R$ 997,90 — 12x de R$ 83,16 sem juros —
pagamento único via **Asaas**). Ensina a criar o próprio app na Meta e transacionar mensagens
de WhatsApp — próprias e de clientes — pela Cloud API oficial.

Construída sobre a base da LP de consultoria (`nattanlima/lpconsultoria-nattan` /
mentoria.prismeapp.com.br), preservando o design system dourado sobre fundo escuro.

- **Domínio previsto:** `techprovider.prismeapp.com.br` (ver `public/CNAME`)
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

**Custo sobre R$ 997,90** (taxa padrão; os 3 primeiros meses da conta são promocionais):

| Método | Taxa | Custo | Você recebe | Prazo |
|---|---|---|---|---|
| Pix | R$ 1,99 fixo | R$ 1,99 | R$ 995,91 | na hora |
| Boleto | R$ 1,99 fixo | R$ 1,99 | R$ 995,91 | D+1 a D+2 |
| Cartão 1x | 2,99% + R$ 0,49 | R$ 30,33 | R$ 967,57 | D+32 |
| **Cartão 12x** | 3,99% + R$ 0,49 | R$ 40,31 | R$ 957,59 | parcela a parcela, D+32 cada |

O Pix custa 0,2% contra 1,19% da Stripe — a maior vantagem do Asaas para este ticket. E o
parcelamento sai por ~R$ 10 a mais que a venda à vista: 1% de lift na conversão já paga.

**Não antecipe recebíveis** a menos que o caixa exija: antecipar 12 parcelas custa mais de
10% do valor, ficando pior que Hotmart e Kiwify.

### Criar os dois links de pagamento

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

## Pendências antes de publicar

1. **Criar os dois links de pagamento** (acima) e colar as URLs em
   [`src/lib/checkout.ts`](src/lib/checkout.ts). **Enquanto estiverem vazias, todos os CTAs
   caem no WhatsApp como lista de espera** — o site funciona, mas não vende.
2. **Abrir a conta Asaas com CNPJ** e conferir as taxas reais em `GET /v3/myAccount/fees` —
   elas variam por conta, e o campo `discountExpiration` diz até quando vale a promoção de
   3 meses. Conferir também se o R$ 0,49 do cartão é cobrado por venda ou por parcela: crie
   um parcelamento no sandbox e leia o `netValue`, que é a fonte autoritativa.
3. **Webhook para liberar o acesso** — é o único componente que não roda no GitHub Pages.
   Assine **`PAYMENT_CONFIRMED` e `PAYMENT_RECEIVED`**: no Pix o fluxo vai direto para
   RECEIVED e nunca passa por CONFIRMED, enquanto no cartão o CONFIRMED chega na hora e o
   RECEIVED só 32 dias depois. Deduplique por `payment.id`. O payload **não traz o e-mail** do
   comprador — é preciso um `GET /v3/customers/{id}`. Responda 200 em até 10s. Um Cloudflare
   Worker resolve; no lançamento dá para liberar manualmente pelo painel.
4. **Decidir o desconto no Pix** — a constante `PRECO_PIX` está igual ao preço cheio. Como o
   Pix custa R$ 1,99 contra ~R$ 40 do cartão em 12x, um desconto de até ~R$ 30 ainda deixa o
   Pix mais lucrativo e traz o caixa hoje em vez de ao longo de 12 meses.
5. **Meta Pixel** — hoje reaproveita o pixel da consultoria (`996380206611800`). Decidir se
   usa o mesmo ou um dedicado, e disparar a conversão na página `/obrigado`.
6. **Criar a página `/obrigado`** — é o `successUrl` dos links e onde o Pixel registra a
   conversão. Ainda não existe.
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
