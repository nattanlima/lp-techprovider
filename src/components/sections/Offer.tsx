"use client";

import { motion } from "framer-motion";
import {
    ShieldCheck,
    MessageCircle,
    ArrowRight,
    Zap,
    Lock,
    FileCheck,
} from "lucide-react";
import { AnimatedShinyText } from "@/components/ui/AnimatedShinyText";
import { openCheckout, PRECO, PRECO_ANCORA } from "@/lib/checkout";

export const Offer = () => {
    return (
        <section id="oferta" className="py-32 relative overflow-hidden section-dark">
            {/* Golden spotlight */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

            <div className="absolute top-1/2 left-1/2 -z-10 h-full w-full -translate-x-1/2 -translate-y-1/2">
                <div className="absolute top-1/2 left-1/2 h-[700px] w-[700px] bg-primary/8 blur-[150px] rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            </div>

            <div className="container px-6 mx-auto">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="p-10 md:p-20 rounded-[3rem] border border-primary/15 relative overflow-hidden text-center bg-background-alt"
                    >
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-m-black uppercase tracking-[0.2em] mb-12">
                            <Zap className="h-4 w-4 fill-primary" />
                            <AnimatedShinyText className="!text-primary">
                                Webinar Gravado + Bônus + Atualização de Outubro
                            </AnimatedShinyText>
                        </div>

                        <h2 className="text-4xl md:text-6xl font-m-black text-text-primary mb-8 leading-[1.1] tracking-tight text-balance">
                            Torne-se Tech Provider Por Menos Que{" "}
                            <span className="heading-gradient italic">
                                Uma Mensalidade de White Label
                            </span>
                        </h2>

                        <p className="text-xl text-text-secondary mb-14 max-w-2xl mx-auto font-medium">
                            Pagamento único. O app é seu, os clientes são seus, as
                            atualizações estão inclusas — nada de anuidade de R$ 2.797
                            pra usar plataforma dos outros.
                        </p>

                        <div className="flex flex-col items-center justify-center mb-16">
                            <div className="text-text-secondary line-through text-2xl font-medium mb-3 opacity-40">
                                De R$ {PRECO_ANCORA}
                            </div>
                            <div className="flex items-start gap-1">
                                <span className="text-3xl font-bold text-primary mt-6">
                                    R$
                                </span>
                                <span className="text-[6rem] md:text-[9rem] font-m-black heading-gradient leading-none tracking-tighter">
                                    {PRECO}
                                </span>
                            </div>
                            <div className="px-6 py-2 rounded-lg bg-primary/10 text-primary text-xs font-m-black uppercase tracking-[0.3em] mt-6">
                                Pagamento único • Pix, cartão ou boleto • Acesso vitalício
                            </div>
                        </div>

                        <div className="flex flex-col gap-8 items-center">
                            <button
                                id="cta-offer"
                                onClick={openCheckout}
                                className="h-24 w-full max-w-md px-12 rounded-2xl bg-primary text-background font-m-black text-xl md:text-2xl uppercase tracking-[0.1em] shadow-primary-strong hover:shadow-[0_0_80px_rgba(245,158,11,0.4)] hover:-translate-y-2 transition-all duration-500 flex items-center justify-center gap-4 active:scale-95 group relative overflow-hidden"
                            >
                                <span className="relative z-10">
                                    Quero Ser Tech Provider
                                </span>
                                <ArrowRight className="h-8 w-8 relative z-10 group-hover:translate-x-2 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            </button>

                            {/* Garantia dupla */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="w-full max-w-2xl p-6 md:p-8 rounded-2xl bg-primary/5 border border-primary/15 text-left flex flex-col gap-4"
                            >
                                <div className="flex items-start gap-4">
                                    <ShieldCheck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                                    <p className="text-text-secondary text-sm md:text-base font-medium">
                                        <span className="text-text-primary font-m-bold">
                                            14 dias de garantia incondicional
                                        </span>{" "}
                                        — o dobro do que a lei exige.
                                    </p>
                                </div>
                                <div className="flex items-start gap-4">
                                    <ShieldCheck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                                    <p className="text-text-secondary text-sm md:text-base font-medium">
                                        <span className="text-text-primary font-m-bold">
                                            Garantia de aprovação:
                                        </span>{" "}
                                        seguiu o processo e seu app não passou no App
                                        Review? Devolvemos tudo.
                                    </p>
                                </div>
                            </motion.div>

                            {/* Trust row */}
                            <div className="flex flex-wrap items-center gap-8 pt-10 border-t border-white/5 w-full justify-center">
                                <div className="flex items-center gap-2 text-text-secondary text-sm font-semibold">
                                    <Lock className="h-5 w-5 text-primary" />
                                    Pagamento processado pela Stripe
                                </div>
                                <div className="flex items-center gap-2 text-text-secondary text-sm font-semibold">
                                    <FileCheck className="h-5 w-5 text-primary" />
                                    Nota fiscal emitida
                                </div>
                                <div className="flex items-center gap-2 text-text-secondary text-sm font-semibold">
                                    <MessageCircle className="h-5 w-5 text-primary" />
                                    Suporte via WhatsApp
                                </div>
                            </div>
                        </div>

                        {/* Corner dot pattern */}
                        <div className="absolute -bottom-10 -right-10 grid grid-cols-5 gap-3 opacity-10">
                            {[...Array(25)].map((_, i) => (
                                <div key={i} className="h-2 w-2 rounded-full bg-primary" />
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
