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

export const WHATSAPP_URL =
  "https://wa.me/5524992592320?text=" +
  encodeURIComponent("Quero entrar na lista de espera do Webinar Tech Provider");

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

export function openCheckout() {
  window.open(ASAAS_LINK_CARTAO || WHATSAPP_URL, "_blank", "noopener,noreferrer");
}

export function openCheckoutPix() {
  window.open(ASAAS_LINK_PIX || WHATSAPP_URL, "_blank", "noopener,noreferrer");
}
