/**
 * Gera a imagem de preview Open Graph (WhatsApp/Instagram/Facebook/LinkedIn)
 * como arquivo estático public/og-image.png (1200x630).
 *
 *   node scripts/gen-og.mjs
 *
 * Por que um script, e não o opengraph-image.tsx do Next: no export estático o
 * Next cria um arquivo SEM extensão, que o GitHub Pages serve como octet-stream
 * — e o WhatsApp rejeita. Um .png de verdade em public/ tem o MIME correto.
 * As fontes ficam embutidas (src/assets), então não depende de rede.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
// next/og não resolve em script node puro; o @vercel/og compilado do Next, sim.
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";
import { createElement as h } from "react";

const CWD = process.cwd();
const fontRegular = readFileSync(join(CWD, "src/assets/montserrat-400.ttf"));
const fontBold = readFileSync(join(CWD, "src/assets/montserrat-800.ttf"));

const BG = "#020617", GOLD = "#F59E0B", INK = "#F8FAFC", MUTED = "#94A3B8";
const flex = (extra) => ({ display: "flex", ...extra });

const el = h("div", {
  style: flex({
    width: "100%", height: "100%", flexDirection: "column", justifyContent: "space-between",
    background: BG,
    backgroundImage: "radial-gradient(900px circle at 78% -10%, rgba(245,158,11,0.22), transparent 55%)",
    padding: "72px 80px", fontFamily: "Montserrat",
  }),
}, [
  // topo: selo
  h("div", { key: "t", style: flex({ alignItems: "center" }) }, [
    h("div", { key: "b", style: flex({
      alignItems: "center", gap: 12, padding: "10px 20px", borderRadius: 999,
      border: "1px solid rgba(245,158,11,0.35)", background: "rgba(245,158,11,0.10)",
    }) }, [
      h("div", { key: "d", style: flex({ width: 12, height: 12, borderRadius: 999, background: GOLD }) }),
      h("div", { key: "x", style: flex({ color: GOLD, fontSize: 22, fontWeight: 800, letterSpacing: 3, textTransform: "uppercase" }) }, "Webinar • API Oficial da Meta"),
    ]),
  ]),
  // meio: headline
  h("div", { key: "m", style: flex({ flexDirection: "column", gap: 26 }) }, [
    h("div", { key: "h", style: flex({ flexWrap: "wrap", color: INK, fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }) }, [
      "Torne-se ",
      h("span", { key: "g", style: flex({ color: GOLD }) }, "Tech Provider"),
    ]),
    h("div", { key: "s", style: flex({ color: MUTED, fontSize: 34, fontWeight: 400, lineHeight: 1.3, maxWidth: 900 }) },
      "Crie seu app na Meta e venda a API oficial do WhatsApp. Do zero ao primeiro cliente pagando."),
  ]),
  // base: preco + dominio
  h("div", { key: "f", style: flex({ alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.10)", paddingTop: 32 }) }, [
    h("div", { key: "p", style: flex({ alignItems: "baseline", gap: 14 }) }, [
      h("div", { key: "v", style: flex({ color: INK, fontSize: 40, fontWeight: 800 }) }, "12x de R$ 83,16"),
      h("div", { key: "j", style: flex({ color: MUTED, fontSize: 26, fontWeight: 400 }) }, "sem juros"),
    ]),
    h("div", { key: "u", style: flex({ color: GOLD, fontSize: 28, fontWeight: 800 }) }, "techprovider.prismeapp.com.br"),
  ]),
]);

const resp = new ImageResponse(el, {
  width: 1200, height: 630,
  fonts: [
    { name: "Montserrat", data: fontRegular, weight: 400, style: "normal" },
    { name: "Montserrat", data: fontBold, weight: 800, style: "normal" },
  ],
});
const buf = Buffer.from(await resp.arrayBuffer());
writeFileSync(join(CWD, "public/og-image.png"), buf);
console.log("public/og-image.png gerado:", buf.length, "bytes");
