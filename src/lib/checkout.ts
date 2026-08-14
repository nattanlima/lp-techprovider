// Checkout do Webinar Tech Provider.
// A LP é export estático (GitHub Pages) — sem API routes. O checkout usa um
// Stripe Payment Link, criado no Dashboard (Catálogo → Produto "Webinar Tech
// Provider" → Payment Link com Pix + cartão + boleto e tax_id_collection).
// Enquanto o link não existir, o CTA cai no WhatsApp (lista de espera).
export const STRIPE_PAYMENT_LINK = ""; // colar aqui o https://buy.stripe.com/...

export const WHATSAPP_URL =
  "https://wa.me/5524992592320?text=" +
  encodeURIComponent("Quero entrar na lista de espera do Webinar Tech Provider");

export const PRECO = "997,90";
export const PRECO_ANCORA = "1.997";

export function openCheckout() {
  const url = STRIPE_PAYMENT_LINK || WHATSAPP_URL;
  window.open(url, "_blank", "noopener,noreferrer");
}
