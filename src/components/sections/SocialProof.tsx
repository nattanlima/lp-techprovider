"use client";

import { motion } from "framer-motion";
import { Youtube, Users, Briefcase, Globe, Server, Quote } from "lucide-react";
import { NumberTicker } from "@/components/ui/NumberTicker";

const MetricCard = ({ icon: Icon, value, suffix, label, description, delay }: { icon: React.ElementType, value?: number, suffix?: string, label: string, description: string, delay: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay }}
        className="p-8 rounded-[2rem] border border-white/8 hover:border-primary/30 transition-all duration-500 bg-background-alt group"
    >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 mb-6 group-hover:bg-primary/20 transition-colors duration-500">
            <Icon className="h-6 w-6 text-primary" />
        </div>

        <div className="text-4xl font-m-black text-text-primary leading-none tracking-tight mb-3 tabular-nums">
            {typeof value === "number" ? (
                <>
                    <span aria-hidden="true"><NumberTicker value={value} />{suffix}</span>
                    <span className="sr-only">{value.toLocaleString("pt-BR")}{suffix}</span>
                </>
            ) : (
                <span className="heading-gradient italic text-3xl">{label}</span>
            )}
        </div>

        {typeof value === "number" && (
            <div className="text-[10px] font-m-black uppercase tracking-[0.2em] text-primary mb-3">{label}</div>
        )}

        <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
    </motion.div>
);

export const SocialProof = () => {
    return (
        <section id="numeros" className="py-32 section-dark relative overflow-hidden">
            {/* Ambient glow */}
            <div className="absolute top-1/2 left-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full -translate-x-1/2" />

            <div className="container px-6 mx-auto">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl md:text-5xl font-m-black text-text-primary mb-6 tracking-tight text-balance">
                            Números, não <span className="heading-gradient italic">promessas</span>
                        </h2>
                        <div className="h-1.5 w-24 bg-primary mx-auto rounded-full opacity-50 mb-8" />
                        <p className="text-xl text-text-secondary font-medium">
                            Não vou te mostrar print de faturamento. Vou te mostrar o que dá pra conferir.
                        </p>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
                    <MetricCard
                        icon={Youtube}
                        value={110000}
                        suffix="+"
                        label="inscritos no canal"
                        description="O Faz q Vende ensina empresário a vender no WhatsApp desde antes de existir Cloud API no Brasil."
                        delay={0.05}
                    />
                    <MetricCard
                        icon={Users}
                        value={1500}
                        suffix="+"
                        label="membros na comunidade"
                        description="Gente executando de verdade, trocando o que funciona e o que quebrou no caminho."
                        delay={0.1}
                    />
                    <MetricCard
                        icon={Briefcase}
                        value={300}
                        suffix="+"
                        label="empresários atendidos"
                        description="Consultoria individual olhando operação real de WhatsApp, tráfego e atendimento."
                        delay={0.15}
                    />
                    <MetricCard
                        icon={Globe}
                        value={6}
                        suffix="+"
                        label="países atendidos"
                        description="A operação não é só brasileira — o caminho oficial da Meta funciona em qualquer mercado."
                        delay={0.2}
                    />
                    <MetricCard
                        icon={Server}
                        label="SaaS próprio em produção"
                        description="A Prisme roda na Cloud API oficial todos os dias, com clientes reais conectados por Embedded Signup. É o mesmo caminho que você vai aprender."
                        delay={0.25}
                    />
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="p-8 rounded-[2rem] border border-primary/20 bg-primary/5 relative overflow-hidden flex flex-col justify-center"
                    >
                        <Quote className="h-10 w-10 text-primary/20 mb-4" />
                        <p className="text-text-primary font-m-bold text-xl leading-snug mb-3 italic">
                            &ldquo;Se não vende, não serve.&rdquo;
                        </p>
                        <p className="text-text-secondary text-sm leading-relaxed">
                            É a régua do canal e é a régua deste curso: cada módulo termina em algo que aproxima você do primeiro cliente pagando.
                        </p>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
