# LP — Formação Tech Provider

Landing page do **webinar gravado Tech Provider** (R$ 997,90, pagamento único via Stripe).
Ensina a criar o próprio app na Meta e transacionar mensagens de WhatsApp — próprias e de
clientes — pela Cloud API oficial.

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

## Pendências antes de publicar

1. **Stripe Payment Link** — criar o produto no Dashboard (Catálogo → "Webinar Tech Provider",
   preço R$ 997,90 / `99790` centavos, BRL, cobrança única), gerar o Payment Link com Pix +
   cartão + boleto e `tax_id_collection` ligado, e colar a URL em
   [`src/lib/checkout.ts`](src/lib/checkout.ts). **Enquanto o link estiver vazio, todos os CTAs
   caem no WhatsApp como lista de espera** — o site funciona, mas não vende.
2. **Ativar o Pix na Stripe** (liberação por convite, leva semanas — pedir com antecedência).
   Sem Pix, resta cartão Visa/Master à vista e boleto: a Stripe Brasil não tem parcelamento.
3. **Conta Stripe separada** da conta do SaaS Prisme, para que uma onda de disputas no
   lançamento não congele o faturamento da plataforma. O CNPJ não pode ser trocado depois.
4. **Meta Pixel** — hoje reaproveita o pixel da consultoria (`996380206611800`). Decidir se
   usa o mesmo ou um dedicado, e configurar o evento de conversão.
5. **OG image própria** — hoje usa `logo_canal.png`. O compartilhamento no WhatsApp é o
   principal canal de divulgação; vale uma imagem 1200×630 desenhada.
6. **Foto e provas** — `principal.png` e `about.png` vieram da LP de consultoria. Substituir
   por imagens no contexto do produto (painel da Meta, app aprovado) fortalece a página.
7. **Entrega do curso** — área de membros liberada por webhook (`checkout.session.completed`
   **e** `checkout.session.async_payment_succeeded`, porque Pix e boleto são assíncronos).

## Regras que a página precisa manter

- Nunca afirmar que é "o primeiro/único curso de Tech Provider do Brasil" — existe concorrente
  a R$ 397 usando o mesmo termo; o claim seria falso.
- "Oficial" qualifica a API da Meta, nunca o curso ou o Nattan (brand guidelines da Meta).
- Nada de escassez falsa (contador que reseta, "últimas vagas"). O público testa em aba anônima.
- A calculadora precisa manter o disclaimer de "simulação, não promessa de renda" visível.
- Sem depoimentos inventados. Só métricas verificáveis enquanto não houver cases de alunos.
