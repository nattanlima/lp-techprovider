"use client";

import { motion } from "framer-motion";
import { QrCode, ShieldCheck, X, Check, CalendarClock } from "lucide-react";

const ROWS = [
    {
        criterio: "Estabilidade",
        qr: "Cai sozinho, e a Meta bane em escala. Você descobre pelo cliente ligando.",
        oficial: "Conexão suportada pela própria Meta, com contrato e canal de suporte.",
    },
    {
        criterio: "Propriedade",
        qr: "Você usa um fork de alguém. O app, a infra e os clientes ficam presos ao fornecedor.",
        oficial: "O app é seu, aprovado no seu nome. Os clientes conectam no SEU painel.",
    },
    {
        criterio: "Custo",
        qr: "Mensalidade fixa da ferramenta, caia ou não caia, use ou não use.",
        oficial: "O cliente paga a Meta pelo que usa, direto no cartão dele. Sua receita é a mensalidade do seu software.",
    },
    {
        criterio: "Escala",
        qr: "Um número frágil por vez, com risco de perder o histórico junto.",
        oficial: "De 250 a envios ilimitados por portfólio, subindo automaticamente conforme a qualidade.",
    },
    {
        criterio: "Futuro",
        qr: "Punição crescente: bloqueio de 1 dia, depois 30, depois conta travada.",
        oficial: "Plataforma em que a Meta investe: Flows, chamadas por API, Pix nativo, novos recursos a cada trimestre.",
    },
];

export const Comparison = () => {
    return (
        <section id="comparativo" className="section-dark py-32 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

            <div className="container px-6 mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center max-w-3xl mx-auto mb-16"
                >
                    <span className="text-[10px] font-m-black uppercase tracking-[0.5em] text-primary mb-6 block">
                        Cartas na mesa
                    </span>
                    <h2 className="text-4xl md:text-5xl font-m-black text-text-primary mb-6 tracking-tight text-balance">
                        QR code <span className="text-text-secondary opacity-50">vs</span>{" "}
                        <span className="heading-gradient italic">API oficial</span>
                    </h2>
                    <p className="text-xl text-text-secondary font-medium">
                        A comparação que quem vende ferramenta não oficial evita fazer.
                    </p>
                </motion.div>

                <div className="max-w-5xl mx-auto">
                    {/* Cabeçalho das colunas */}
                    <div className="hidden md:grid grid-cols-[1fr_1.4fr_1.4fr] gap-4 mb-4 px-2">
                        <div />
                        <div className="flex items-center gap-2 text-error font-m-black uppercase text-xs tracking-[0.2em]">
                            <QrCode className="h-4 w-4" />
                            QR code / não oficial
                        </div>
                        <div className="flex items-center gap-2 text-primary font-m-black uppercase text-xs tracking-[0.2em]">
                            <ShieldCheck className="h-4 w-4" />
                            Seu app na API oficial
                        </div>
                    </div>

                    <div className="space-y-3">
                        {ROWS.map((row, i) => (
                            <motion.div
                                key={row.criterio}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.06 }}
                                className="grid md:grid-cols-[1fr_1.4fr_1.4fr] gap-4 p-6 rounded-2xl bg-background-alt border border-white/5 hover:border-primary/20 transition-colors duration-500"
                            >
                                <div className="font-m-black text-text-primary uppercase text-sm tracking-wide flex items-center">
                                    {row.criterio}
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="shrink-0 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-error/10">
                                        <X className="h-3 w-3 text-error" />
                                    </span>
                                    <span className="text-text-secondary text-sm leading-relaxed">{row.qr}</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="shrink-0 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10">
                                        <Check className="h-3 w-3 text-primary" />
                                    </span>
                                    <span className="text-text-primary text-sm leading-relaxed font-medium">{row.oficial}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Box de urgência legítima */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.97 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="mt-10 p-8 md:p-10 rounded-[2rem] border border-primary/25 bg-primary/5 flex flex-col md:flex-row items-start gap-6"
                    >
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 border border-primary/25">
                            <CalendarClock className="h-7 w-7 text-primary" />
                        </div>
                        <div>
                            <h3 className="text-xl md:text-2xl font-m-black text-text-primary mb-3 leading-tight">
                                1º de outubro de 2026: as regras mudam de novo
                            </h3>
                            <p className="text-text-secondary leading-relaxed">
                                A Meta passa a cobrar as mensagens de serviço e os templates de utilidade dentro da janela de 24 horas. O atendimento ilimitado gratuito acaba, e todo mundo que vive de WhatsApp vai precisar refazer a conta. Quem entende a tarifação antes disso sai na frente — e a aula com as regras novas já está inclusa no seu acesso.
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
