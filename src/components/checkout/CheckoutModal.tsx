"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import {
    CHECKOUT_EVENT,
    LEAD_API,
    PARCELAS,
    PARCELA_VALOR,
    PRECO,
    TURNSTILE_SITEKEY,
    irParaCheckout,
    type CheckoutMode,
} from "@/lib/checkout";

const TEXTO_CONSENTIMENTO =
    "Aceito receber informações sobre a Formação Tech Provider por e-mail e WhatsApp.";

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js";

type TurnstileAPI = {
    render: (el: HTMLElement, opts: Record<string, unknown>) => string;
    reset: (id?: string) => void;
    remove: (id?: string) => void;
};
declare global {
    interface Window {
        turnstile?: TurnstileAPI;
    }
}

type Campos = { nome: string; email: string; telefone: string };
const VAZIO: Campos = { nome: "", email: "", telefone: "" };

// (00) 00000-0000 — o Asaas e a Cloud API querem só dígitos, a máscara é para o olho.
function mascararTelefone(v: string) {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const emailValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const telefoneValido = (v: string) => v.replace(/\D/g, "").length >= 10;

export const CheckoutModal = () => {
    const [aberto, setAberto] = useState(false);
    const [modo, setModo] = useState<CheckoutMode>("cartao");
    const [campos, setCampos] = useState<Campos>(VAZIO);
    const [aceite, setAceite] = useState(false);
    const [erros, setErros] = useState<Partial<Campos> & { aceite?: string; robo?: string }>({});
    const [enviando, setEnviando] = useState(false);

    const leadId = useRef<string>("");
    const primeiroCampo = useRef<HTMLInputElement>(null);
    const dialogo = useRef<HTMLDivElement>(null);
    const turnstileBox = useRef<HTMLDivElement>(null);
    const turnstileId = useRef<string | null>(null);
    const turnstileToken = useRef<string>("");

    useEffect(() => {
        const abrir = (e: Event) => {
            setModo((e as CustomEvent).detail?.mode ?? "cartao");
            setAberto(true);
        };
        window.addEventListener(CHECKOUT_EVENT, abrir);
        return () => window.removeEventListener(CHECKOUT_EVENT, abrir);
    }, []);

    useEffect(() => {
        if (!aberto) return;
        if (!leadId.current) leadId.current = crypto.randomUUID();
        document.body.style.overflow = "hidden";
        primeiroCampo.current?.focus();
        return () => {
            document.body.style.overflow = "";
        };
    }, [aberto]);

    // Turnstile: carrega o script uma vez e renderiza o widget invisível quando o
    // modal abre. O token prova que é gente, não bot, e o Worker recusa sem ele.
    useEffect(() => {
        if (!aberto || !LEAD_API) return;

        const render = () => {
            if (!window.turnstile || !turnstileBox.current || turnstileId.current) return;
            turnstileId.current = window.turnstile.render(turnstileBox.current, {
                sitekey: TURNSTILE_SITEKEY,
                callback: (t: string) => {
                    turnstileToken.current = t;
                    setErros((e) => ({ ...e, robo: undefined }));
                },
                "error-callback": () => {
                    turnstileToken.current = "";
                },
                "expired-callback": () => {
                    turnstileToken.current = "";
                },
            });
        };

        if (window.turnstile) {
            render();
        } else if (!document.querySelector(`script[src="${TURNSTILE_SRC}"]`)) {
            const s = document.createElement("script");
            s.src = TURNSTILE_SRC;
            s.async = true;
            s.onload = render;
            document.head.appendChild(s);
        } else {
            const t = setInterval(() => window.turnstile && (clearInterval(t), render()), 200);
            return () => clearInterval(t);
        }

        return () => {
            if (turnstileId.current && window.turnstile) {
                window.turnstile.remove(turnstileId.current);
                turnstileId.current = null;
                turnstileToken.current = "";
            }
        };
    }, [aberto]);

    // Esc fecha; Tab circula dentro do modal.
    useEffect(() => {
        if (!aberto) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") return setAberto(false);
            if (e.key !== "Tab") return;
            const foco = dialogo.current?.querySelectorAll<HTMLElement>(
                'button, input, [href], [tabindex]:not([tabindex="-1"])'
            );
            if (!foco?.length) return;
            const primeiro = foco[0];
            const ultimo = foco[foco.length - 1];
            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault();
                primeiro.focus();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [aberto]);

    // Captura incremental: cada campo preenchido já vira lead recuperável, mesmo
    // que a pessoa desista antes de enviar. Falha aqui é silenciosa de propósito —
    // nada disso pode atrapalhar a compra.
    const salvarParcial = useCallback(
        (parcial: Partial<Campos>) => {
            if (!LEAD_API || !aceite) return;
            const corpo = { ...campos, ...parcial, leadId: leadId.current, parcial: true };
            if (!emailValido(corpo.email)) return;
            navigator.sendBeacon?.(
                `${LEAD_API}/lead`,
                new Blob([JSON.stringify(corpo)], { type: "application/json" })
            );
        },
        [campos, aceite]
    );

    const validar = () => {
        const e: typeof erros = {};
        if (campos.nome.trim().length < 3) e.nome = "Como você se chama?";
        if (!emailValido(campos.email)) e.email = "Confere esse e-mail?";
        if (!telefoneValido(campos.telefone)) e.telefone = "Precisa do DDD também";
        // Consentimento é obrigatório de verdade: sem opt-in não há base legal
        // (LGPD) para o e-mail e a régua de recuperação.
        if (!aceite) e.aceite = "Precisa aceitar para continuar";
        if (LEAD_API && !turnstileToken.current) e.robo = "Confirme que você não é um robô";
        setErros(e);
        return Object.keys(e).length === 0;
    };

    const enviar = async (ev: React.FormEvent) => {
        ev.preventDefault();
        if (!validar()) return;
        setEnviando(true);

        try {
            const res = await fetch(`${LEAD_API}/lead`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...campos,
                    telefone: campos.telefone.replace(/\D/g, ""),
                    leadId: leadId.current,
                    modo,
                    aceite,
                    consentimento: TEXTO_CONSENTIMENTO,
                    turnstile: turnstileToken.current,
                    utm: window.location.search,
                }),
                // Se o backend demorar, a venda não espera: 6s e segue.
                signal: AbortSignal.timeout(6000),
            });
            const dados = await res.json();
            if (dados.checkoutUrl) {
                window.location.assign(dados.checkoutUrl);
                return;
            }
            // Token do Turnstile é de uso único; se o back recusou, renova.
            window.turnstile?.reset(turnstileId.current ?? undefined);
            turnstileToken.current = "";
        } catch {
            // Backend fora do ar não pode custar uma venda de R$ 997,90.
        }
        // Qualquer falha cai no link fixo, que sempre funciona.
        irParaCheckout(modo);
    };

    const campo = (
        id: keyof Campos,
        label: string,
        tipo: string,
        placeholder: string,
        extra?: Partial<React.InputHTMLAttributes<HTMLInputElement>>
    ) => (
        <div>
            <label htmlFor={id} className="block text-xs font-m-black uppercase tracking-[0.18em] text-text-secondary mb-2">
                {label}
            </label>
            <input
                {...extra}
                ref={id === "nome" ? primeiroCampo : undefined}
                id={id}
                type={tipo}
                placeholder={placeholder}
                value={campos[id]}
                aria-invalid={Boolean(erros[id])}
                aria-describedby={erros[id] ? `${id}-erro` : undefined}
                onChange={(e) => {
                    const v = id === "telefone" ? mascararTelefone(e.target.value) : e.target.value;
                    setCampos((c) => ({ ...c, [id]: v }));
                    if (erros[id]) setErros((x) => ({ ...x, [id]: undefined }));
                }}
                onBlur={() => salvarParcial({ [id]: campos[id] } as Partial<Campos>)}
                className={`w-full h-14 px-5 rounded-xl bg-background border text-text-primary placeholder:text-text-secondary/40 outline-none transition-colors ${
                    erros[id] ? "border-error" : "border-white/10 focus:border-primary"
                }`}
            />
            {erros[id] && (
                <p id={`${id}-erro`} className="text-error text-xs mt-1.5 font-medium">
                    {erros[id]}
                </p>
            )}
        </div>
    );

    return (
        <AnimatePresence>
            {aberto && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    onClick={(e) => e.target === e.currentTarget && setAberto(false)}
                >
                    <motion.div
                        ref={dialogo}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="checkout-titulo"
                        initial={{ opacity: 0, y: 24, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 24, scale: 0.97 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="w-full max-w-md rounded-[2rem] border border-primary/20 bg-background-alt p-8 md:p-10 relative max-h-[90vh] overflow-y-auto"
                    >
                        <button
                            onClick={() => setAberto(false)}
                            aria-label="Fechar"
                            className="absolute top-5 right-5 h-10 w-10 rounded-xl flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-white/5 transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <h2 id="checkout-titulo" className="text-2xl font-m-black text-text-primary mb-2 pr-10 leading-tight">
                            Falta pouco pra você começar
                        </h2>
                        <p className="text-text-secondary text-sm mb-8">
                            {PARCELAS}x de <span className="text-primary font-m-bold">R$ {PARCELA_VALOR}</span> sem juros
                            {" · "}ou R$ {PRECO} à vista
                        </p>

                        <form onSubmit={enviar} className="flex flex-col gap-5">
                            {campo("nome", "Seu nome", "text", "Como quer ser chamado", { autoComplete: "name" })}
                            {campo("email", "Seu melhor e-mail", "email", "onde recebe o acesso", { autoComplete: "email" })}
                            {campo("telefone", "WhatsApp", "tel", "(00) 00000-0000", { autoComplete: "tel", inputMode: "numeric" })}

                            <div>
                                <label className="flex items-start gap-3 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={aceite}
                                        onChange={(e) => {
                                            setAceite(e.target.checked);
                                            if (e.target.checked) setErros((x) => ({ ...x, aceite: undefined }));
                                        }}
                                        aria-invalid={Boolean(erros.aceite)}
                                        className="mt-1 h-4 w-4 shrink-0 accent-primary cursor-pointer"
                                    />
                                    <span className="text-text-secondary text-xs leading-relaxed group-hover:text-text-description transition-colors">
                                        {TEXTO_CONSENTIMENTO} Posso sair quando quiser.
                                    </span>
                                </label>
                                {erros.aceite && (
                                    <p className="text-error text-xs mt-1.5 font-medium">{erros.aceite}</p>
                                )}
                            </div>

                            {/* Turnstile invisível: só aparece se o Cloudflare pedir interação. */}
                            <div ref={turnstileBox} className="flex justify-center empty:hidden" />
                            {erros.robo && (
                                <p className="text-error text-xs -mt-3 text-center font-medium">{erros.robo}</p>
                            )}

                            <button
                                type="submit"
                                disabled={enviando}
                                className="h-16 rounded-2xl bg-primary text-background font-m-black uppercase tracking-wider flex items-center justify-center gap-3 shadow-primary-strong hover:-translate-y-1 transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:hover:translate-y-0"
                            >
                                {enviando ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        Abrindo pagamento
                                    </>
                                ) : (
                                    <>
                                        Ir para o pagamento
                                        <ArrowRight className="h-5 w-5" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="flex items-center gap-2 justify-center mt-6 text-text-secondary text-xs">
                            <ShieldCheck className="h-4 w-4 text-primary" />
                            Pagamento seguro via Asaas · 14 dias de garantia
                        </div>

                        {/* Quem não quer preencher formulário não pode ser perdido. */}
                        <button
                            onClick={() => irParaCheckout(modo)}
                            className="w-full mt-4 text-text-secondary/60 hover:text-text-secondary text-xs underline underline-offset-4 transition-colors"
                        >
                            prefiro ir direto para o pagamento
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
