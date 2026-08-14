# Operação — Formação Tech Provider

Guia de quem opera o funil no dia a dia. Para a estrutura do código e a copy, ver
[README.md](README.md) e [COPY_DECK.md](COPY_DECK.md).

**Estado em 14/08/2026:** no ar em https://techprovider.prismeapp.com.br, integrado ao
**sandbox** do Asaas. Ninguém é cobrado de verdade ainda. Falta o go-live de produção
(seção final).

---

## Como o funil funciona, ponta a ponta

```
Visitante clica no CTA
      │
      ▼
Modal (3 campos + consentimento + Turnstile)  ── src/components/checkout/CheckoutModal.tsx
      │  POST /api/lead
      ▼
Cloudflare Worker  ── worker/src/index.js
      ├─ valida Turnstile, formato, consentimento
      ├─ grava o lead no D1
      ├─ cria a sessão de checkout no Asaas
      ├─ e-mail de boas-vindas + "novo lead" para o Nattan (Resend)
      └─ agenda a régua de recuperação (+1h/+24h/+72h)
      │  devolve checkoutUrl
      ▼
Checkout do Asaas (Pix à vista ou cartão 12x, com a marca do Faz q Vende)
      │  paga
      ▼
Asaas → POST /api/webhook ──► Worker CONSULTA o Asaas para confirmar o pagamento
      └─ se confirmado: libera acesso, cancela a régua,
         e-mail de acesso ao aluno + "fale com o aluno" ao Nattan
      │  redireciona
      ▼
/obrigado  ── src/app/obrigado/page.tsx
```

**A regra de ouro:** a venda se completa no webhook, e o webhook nunca é a autoridade
sozinho — o Worker sempre pergunta ao Asaas se o pagamento existe de verdade antes de liberar.

---

## Onde estão as coisas

| Recurso | Onde | Identificador |
|---|---|---|
| Site (produção) | GitHub Pages + proxy Cloudflare | techprovider.prismeapp.com.br |
| Repositório | GitHub | github.com/nattanlima/lp-techprovider |
| Backend | Cloudflare Worker | `techprovider-api` |
| Banco | Cloudflare D1 | `techprovider` (`d57824e8-...`) |
| DNS | Cloudflare, conta Nattanslima@gmail.com | CNAME → nattanlima.github.io, proxy on |
| Turnstile | Cloudflare | sitekey `0x4AAAAAAEP6EZw2sBysSZzi` |
| Pagamento | Asaas, CNPJ 34.322.622/0001-58 | conta hoje em **sandbox** |
| E-mail | Resend, domínio prismesales.com.br | remetente `nattan@prismesales.com.br` |

### Credenciais

Ficam em **`.env.production.local`** e **`.env.local`** na raiz — ambos ignorados pelo git,
**nunca commitados**. Os segredos do Worker vivem no Cloudflare (`wrangler secret`), não no
código. Se perder o arquivo, as chaves se recuperam nos respectivos painéis.

Segredos configurados no Worker: `ASAAS_TOKEN`, `ASAAS_WEBHOOK_TOKEN`, `RESEND_API_KEY`,
`TURNSTILE_SECRET`.

---

## Ferramentas de operação (`scripts/`)

Todas leem a chave do `.env` e não commitam nada. Rodar com `node scripts/<nome>.mjs`.

| Script | O que faz |
|---|---|
| `asaas-auditoria.mjs` | **Leitura.** Estado da conta Asaas: taxas reais, personalização, webhooks, links, saldo. `--sandbox` para o ambiente de teste. |
| `asaas-setup.mjs` | Cria cliente de teste, mede o líquido de uma venda em 12x, cria os dois links de pagamento e registra o webhook. |
| `asaas-branding.mjs` | `--apply` envia o logo do canal e as cores do design system para o checkout. |
| `asaas-conta.mjs` | Mostra/edita os dados comerciais da conta (campo site). |
| `asaas-diag.mjs` | Mede o líquido em 1x, 6x e 12x lendo o `netValue` real. |
| `resend-auditoria.mjs` | **Leitura.** Domínios verificados, registros DNS, chaves e webhooks do Resend. |
| `cloudflare-setup.mjs` | **Diagnóstico por padrão.** `--aplicar` cria D1, aplica schema e ajusta o DNS. Resolve a conta pela dona da zona. |

Deploy do Worker: `cd worker && npx wrangler deploy`.

---

## Tarefas do dia a dia

**Ver os leads e as vendas:**
```bash
cd worker
npx wrangler d1 execute techprovider --remote --command \
  "SELECT nome, email, telefone, status, criado_em FROM leads ORDER BY criado_em DESC LIMIT 20;"
```

**Publicar uma mudança no site:** commit + `git push origin main`. O GitHub Actions builda e
publica sozinho em ~1 minuto.

**Publicar uma mudança no Worker:** `cd worker && npx wrangler deploy`.

**Mudar a copy:** editar a seção correspondente em `src/components/sections/`, seguindo o
[COPY_DECK.md](COPY_DECK.md). As regras de claim (o que não pode ser dito) estão lá.

---

## Segurança

Um pentest de 5 frentes rodou em 14/08/2026. As 3 vulnerabilidades críticas — todas
permitiam liberar o curso sem pagar — foram corrigidas e verificadas por ataque real:

- **Webhook forjado** não libera mais: o Worker confirma o pagamento na API do Asaas.
- **Webhook fail-closed:** sem o segredo, recusa (503) em vez de aceitar tudo.
- **Turnstile** no `/api/lead` fecha DoS de custo e mail bombing.

Também: HTML dos e-mails escapado, consentimento LGPD obrigatório de verdade, validação de
formato e tamanho de toda entrada, idempotência na régua, timeouts em todo fetch externo.

Pendências de defesa em profundidade (não são brechas abertas): rate limit por IP como
camada extra ao Turnstile, gate de `status='pago'` na área de membros (quando existir),
webhook de bounce/spam no Resend, e **rotação do token Cloudflare** (o atual alcança também a
conta do PitStopShop — recriar restrito à zona prismeapp.com.br).

---

## Go-live: de sandbox para produção

Quando o teste estiver aprovado e for para cobrar de verdade:

1. **Criar os links de produção** com a chave `$aact_prod_`:
   `node scripts/asaas-setup.mjs` apontando para a chave de produção → colar as duas URLs
   `https://www.asaas.com/c/...` em [`src/lib/checkout.ts`](src/lib/checkout.ts).
2. **Apontar o Worker para produção:** em [`worker/wrangler.jsonc`](worker/wrangler.jsonc)
   trocar `ASAAS_BASE` para `https://api.asaas.com/v3`, e
   `cd worker && npx wrangler secret put ASAAS_TOKEN` com a chave `$aact_prod_`.
3. **Registrar o webhook na conta de produção** do Asaas, apontando para
   `https://techprovider.prismeapp.com.br/api/webhook`, com o mesmo `ASAAS_WEBHOOK_TOKEN`.
4. **Aplicar a marca no checkout de produção:** `node scripts/asaas-branding.mjs --apply`.
5. `git push` e `npx wrangler deploy`.
6. **Teste final:** uma compra real de valor baixo (ou a primeira venda de verdade),
   conferindo que o acesso é liberado e os dois e-mails chegam.

Decisões ainda em aberto (ver README): desconto no Pix, e a produção do curso gravado em si —
sem o conteúdo, o funil não tem o que entregar.

---

## Contatos técnicos das plataformas

- Asaas: painel asaas.com · sandbox sandbox.asaas.com · docs docs.asaas.com
- Resend: resend.com/emails (logs de entrega, bounce)
- Cloudflare: dash.cloudflare.com (conta Nattanslima@gmail.com) → Workers, D1, Turnstile
- GitHub Actions: github.com/nattanlima/lp-techprovider/actions (status do deploy)
