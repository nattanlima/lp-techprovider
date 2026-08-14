"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { CheckCircle2, Mail, MessageCircle, Clock, ArrowRight } from "lucide-react";
import { WHATSAPP_SUPORTE_URL } from "@/lib/checkout";

const Passo = ({ icon: Icon, title, description, delay }: { icon: React.ElementType, title: string, description: string, delay: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay }}
        className="flex items-start gap-4 p-6 rounded-2xl bg-background-alt border border-white/5 text-left"
    >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
            <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
            <h3 className="font-m-bold text-text-primary mb-1">{title}</h3>
            <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
        </div>
    </motion.div>
);

// Esta página é só o retorno do checkout — ela NÃO prova pagamento.
// Quem chega aqui pode ter gerado um boleto, ter um Pix pendente ou ter caído em
// análise antifraude. Por isso:
//   - o texto fala em "pedido recebido", nunca em "pagamento confirmado";
//   - o evento Purchase do Pixel NÃO é disparado daqui. Ele tem que sair do
//     webhook (server-side, via CAPI), no PAYMENT_CONFIRMED — senão a campanha
//     otimiza para boleto que ninguém paga e o ROAS vira ficção.
export const Obrigado = () => {
    return (
        <main className="min-h-screen section-dark flex items-center justify-center py-24 px-6 relative overflow-hidden">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(245,158,11,0.12),transparent_60%)]" />

            <div className="container mx-auto max-w-2xl text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center justify-center h-20 w-20 rounded-3xl bg-primary/10 border border-primary/25 mb-10"
                >
                    <CheckCircle2 className="h-10 w-10 text-primary" />
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="text-4xl md:text-5xl font-m-black text-text-primary mb-6 tracking-tight text-balance"
                >
    Pedido recebido.{" "}
                    <span className="heading-gradient italic">Falta pouco.</span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-xl text-text-secondary mb-12 font-medium"
                >
                    Assim que o pagamento for confirmado, eu te envio o acesso à Formação Tech Provider por e-mail e WhatsApp.
                </motion.p>

                <div className="flex flex-col gap-4 mb-12">
                    <Passo
                        icon={Mail}
                        title="Você recebe um e-mail de confirmação"
                        description="No cartão e no Pix a confirmação costuma sair em minutos. No boleto, só quando o banco compensa — 1 a 2 dias úteis. Confira também a caixa de spam e a aba de promoções."
                        delay={0.3}
                    />
                    <Passo
                        icon={MessageCircle}
                        title="O acesso chega pelo WhatsApp"
                        description="Eu te mando o acesso completo pelo número que você cadastrou na compra. Fica de olho que é rapidinho."
                        delay={0.4}
                    />
                    <Passo
                        icon={Clock}
                        title="Não chegou depois da confirmação?"
                        description="Me chama no WhatsApp com o e-mail que você usou na compra. Resolvo na hora — não fica sem acesso."
                        delay={0.5}
                    />
                </div>

                <motion.a
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    href={WHATSAPP_SUPORTE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-16 px-10 rounded-2xl bg-primary text-background font-m-black uppercase tracking-wider items-center justify-center gap-3 shadow-primary-strong hover:-translate-y-1 transition-all duration-500 active:scale-95"
                >
                    Falar no WhatsApp
                    <ArrowRight className="h-5 w-5" />
                </motion.a>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.8 }}
                    className="mt-16 pt-10 border-t border-white/5 flex flex-col items-center gap-3"
                >
                    <div className="relative h-10 w-10 rounded-full overflow-hidden">
                        <Image src="/logo_canal.png" alt="Faz Que Vende" fill className="object-cover" />
                    </div>
                    <p className="text-text-secondary/70 text-xs">
                        Guarde este número: qualquer coisa sobre o curso passa por ele.
                    </p>
                </motion.div>
            </div>
        </main>
    );
};
