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
// ⚠️ LINKS DE SANDBOX — não vendem nada de verdade.
// Trocar pelos links de produção (https://www.asaas.com/c/...) antes de publicar:
// rode `node scripts/asaas-setup.mjs` com a chave $aact_prod_ e cole o resultado.
// Enquanto estiverem vazios, os CTAs caem no WhatsApp (lista de espera).
export const ASAAS_LINK_CARTAO = "https://sandbox.asaas.com/c/cecfmpfzlmtqkum0";
export const ASAAS_LINK_PIX = "https://sandbox.asaas.com/c/fw7o26vqt3n61gut";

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
