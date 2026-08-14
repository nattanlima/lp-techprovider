// Checkout do Webinar Tech Provider — Asaas.
//
// A LP é export estático (GitHub Pages), sem API routes. O checkout usa LINKS DE
// PAGAMENTO do Asaas (POST /v3/paymentLinks): páginas hospedadas pelo próprio
// Asaas, em https://www.asaas.com/c/{codigo}. Link fixo, reutilizável, sem backend
// e sem expor a access_token no bundle.
//
// SÃO DOIS LINKS, DE PROPÓSITO.
// Um link único com billingType "UNDEFINED" + chargeType "INSTALLMENT" deixaria o
// comprador parcelar NO BOLETO: o Asaas geraria 12 boletos mensais e ele levaria o
// curso pagando só o primeiro. Separando, o parcelamento fica restrito ao cartão.
//
//   LINK 1 — cartão parcelado (CTA principal)
//   {
//     "name": "Formação Tech Provider",
//     "description": "Webinar gravado: crie seu app na Meta e venda a API oficial do WhatsApp",
//     "value": 997.90,
//     "billingType": "CREDIT_CARD",
//     "chargeType": "INSTALLMENT",
//     "maxInstallmentCount": 12,
//     "notificationEnabled": true,
//     "callback": { "successUrl": "https://techprovider.prismeapp.com.br/obrigado/" }
//   }
//
//   LINK 2 — Pix/boleto à vista (CTA secundário)
//   {
//     "name": "Formação Tech Provider — à vista",
//     "value": 997.90,                  // ver PRECO_PIX abaixo se for dar desconto
//     "billingType": "UNDEFINED",
//     "chargeType": "DETACHED",
//     "dueDateLimitDays": 3,
//     "callback": { "successUrl": "https://techprovider.prismeapp.com.br/obrigado/" }
//   }
//
// Links de PRODUÇÃO. São só o fallback: o fluxo normal é o Worker criar um
// checkout via /api/lead. Estes links entram se o Worker estiver fora do ar.
export const ASAAS_LINK_CARTAO = "https://www.asaas.com/c/2wrv3yzz702ey52s";
export const ASAAS_LINK_PIX = "https://www.asaas.com/c/qcn5q5wb6e9rl11y";

const WHATSAPP = "https://wa.me/5524992592320?text=";

// Fallback dos CTAs enquanto os links de pagamento não existem.
export const WHATSAPP_URL =
  WHATSAPP + encodeURIComponent("Quero entrar na lista de espera do Webinar Tech Provider");

// Suporte de quem JÁ comprou (usado na página /obrigado). Texto diferente de
// propósito: quem acabou de pagar não pode receber "lista de espera".
export const WHATSAPP_SUPORTE_URL =
  WHATSAPP + encodeURIComponent("Comprei a Formação Tech Provider e preciso de ajuda com o acesso");

export const PRECO = "997,90";
export const PRECO_ANCORA = "1.997";

// Lançamento oficial: 12 de setembro de 2026, 10h (horário de Brasília, UTC-3).
export const LANCAMENTO_ISO = "2026-09-12T10:00:00-03:00";
export const LANCAMENTO_LABEL = "12 de setembro de 2026, às 10h";

// Mentoria individual de 1h (alternativa ao curso), no ecossistema Prisme.
export const MENTORIA_URL = "https://mentoria.prismeapp.com.br";

// O Asaas parcela em até 21x, mas só Visa e Mastercard passam de 12x — as demais
// bandeiras param aí. Anunciar 12x é a promessa que se cumpre para todo mundo.
// O parcelamento é divisão pura: o comprador não paga juros, a taxa é nossa.
export const PARCELAS = 12;
export const PARCELA_VALOR = "83,16"; // 997,90 / 12

// Preço à vista no Pix. A taxa do Pix é fixa (R$ 0,99–1,99 por transação, ~0,2%),
// contra ~3% do cartão parcelado, então um desconto de até ~R$ 30 ainda deixa o
// Pix mais lucrativo que o cartão — e traz o caixa hoje em vez de em 12 meses.
// Para dar desconto: troque por "947,90" e ajuste o value do LINK 2 no Asaas.
export const PRECO_PIX = PRECO;
export const TEM_DESCONTO_PIX = PRECO_PIX !== PRECO;

// Endpoint de captura de lead (Cloudflare Worker no mesmo hostname, via proxy).
// Vazio = modal desligado, e os CTAs voltam a mandar direto para o checkout.
export const LEAD_API = "/api";

// Site key do Cloudflare Turnstile (público — pode ir no bundle). O segredo fica
// só no Worker. Sem isto o /api/lead recusa o envio (fail-closed no back).
export const TURNSTILE_SITEKEY = "0x4AAAAAAEP6EZw2sBysSZzi";

// Evento interno: os CTAs espalhados pelas seções disparam, o <CheckoutModal>
// montado na página escuta. Evita passar callback por dez componentes.
export const CHECKOUT_EVENT = "abrir-checkout";

export type CheckoutMode = "cartao" | "pix";

export function linkDoCheckout(mode: CheckoutMode = "cartao") {
  const link = mode === "pix" ? ASAAS_LINK_PIX : ASAAS_LINK_CARTAO;
  return link || WHATSAPP_URL;
}

// Navegação na mesma aba, de propósito: window.open é bloqueado pelo Safari/iOS
// quando a chamada não é síncrona ao clique, e boa parte do tráfego vem de link
// no YouTube e no WhatsApp, ou seja, mobile.
export function irParaCheckout(mode: CheckoutMode = "cartao") {
  window.location.assign(linkDoCheckout(mode));
}

function abrir(mode: CheckoutMode) {
  if (!LEAD_API) return irParaCheckout(mode);
  window.dispatchEvent(new CustomEvent(CHECKOUT_EVENT, { detail: { mode } }));
}

export function openCheckout() {
  abrir("cartao");
}

export function openCheckoutPix() {
  abrir("pix");
}
