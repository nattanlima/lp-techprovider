"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Youtube, Users, PlayCircle, Briefcase } from "lucide-react";
import { AnimatedShinyText } from "@/components/ui/AnimatedShinyText";

const CredibilityBadge = ({ icon: Icon, text, delay }: { icon: React.ElementType, text: string, delay: number }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay }}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary-on-light text-[10px] font-m-black uppercase tracking-widest whitespace-nowrap"
    >
        <Icon className="h-4 w-4 text-primary" />
        {text}
    </motion.div>
);

export const About = () => {
    return (
        <section id="sobre" className="section-light py-32 overflow-hidden relative">
            <div className="container px-6 mx-auto relative z-10">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
                    {/* Photo Column */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                        className="relative"
                    >
                        <div className="aspect-[4/5] rounded-[2.5rem] overflow-hidden relative flex items-center justify-center group shadow-light-hover border border-border-light bg-white">
                            <div className="absolute inset-0 bg-gradient-to-t from-surface-light via-transparent to-transparent z-10 opacity-60" />

                            {/* Real Photo */}
                            <div className="relative z-0 h-full w-full">
                                <Image
                                    src="/about.png"
                                    alt="Nattan Lima - Fundador da Prisme"
                                    fill
                                    className="object-cover object-center transition-transform duration-1000 group-hover:scale-105"
                                />
                            </div>

                            <div className="absolute bottom-8 left-8 right-8 z-20">
                                <div className="h-1 w-12 bg-primary mb-4 rounded-full" />
                                <div className="text-sm font-m-black uppercase tracking-[0.3em] text-text-dark">Fundador da Prisme</div>
                            </div>
                        </div>

                        {/* Float badge */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.5, duration: 0.8 }}
                            className="absolute -bottom-8 -right-8 card-light p-6 rounded-[2rem] border-2 border-primary/30 z-30"
                        >
                            <div className="flex items-center gap-4">
                                <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-primary-strong">
                                    <Youtube className="h-7 w-7" />
                                </div>
                                <div>
                                    <div className="text-2xl font-m-black text-text-dark leading-tight tracking-tight">110 mil+</div>
                                    <div className="text-[10px] uppercase text-text-dark-secondary tracking-[0.2em] font-m-bold opacity-70">Inscritos no Faz q Vende</div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* Content Column */}
                    <div className="flex flex-col">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            <span className="inline-flex items-center gap-2 text-primary font-m-black uppercase tracking-[0.3em] text-xs mb-6 px-4 py-2 rounded-lg bg-primary/5 border border-primary/10">
                                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                                <AnimatedShinyText className="!text-primary">
                                    Quem está por trás do webinar
                                </AnimatedShinyText>
                            </span>

                            <h2 className="text-4xl md:text-6xl font-m-black text-text-dark mb-6 tracking-tighter leading-none">
                                Ensinado por Quem <span className="text-primary italic">Opera</span>,<br className="hidden md:block" /> Não por Quem Só Ensina
                            </h2>

                            <p className="text-xl md:text-2xl text-text-dark font-m-bold mb-10 leading-tight">
                                Nattan Lima — <br className="hidden md:block" />
                                <span className="text-primary opacity-90">fundador da Prisme e criador do canal Faz q Vende.</span>
                            </p>

                            <div className="space-y-8 text-text-dark-description text-lg md:text-xl leading-relaxed mb-12 font-medium">
                                <p>
                                    São <span className="text-text-dark font-m-bold italic underline decoration-primary/40">16+ anos vendendo</span> — e um canal com 110 mil+ inscritos ensinando o que funciona na prática, sem enrolação.
                                </p>
                                <p>
                                    A <span className="text-text-dark font-m-black">Prisme</span> é a prova: um SaaS de WhatsApp que roda na Cloud API oficial, em produção, com clientes reais. Não é teoria de slide — é operação diária.
                                </p>
                                <p className="p-8 rounded-[2rem] bg-white border-l-4 border-primary italic text-text-dark font-medium text-lg relative group shadow-light">
                                    <span className="absolute -top-4 -left-2 text-6xl text-primary/20 font-m-black group-hover:text-primary/30 transition-colors">&ldquo;</span>
                                    Cada aula sai da operação de um app aprovado pela Meta — inclusive as mensagens deste lançamento passam pela infraestrutura que você vai aprender a construir.
                                </p>
                            </div>

                            {/* Credibility Badges */}
                            <div className="flex flex-wrap gap-4 mb-16">
                                <CredibilityBadge icon={Youtube} text="110 mil+ inscritos" delay={0.4} />
                                <CredibilityBadge icon={Users} text="1.500+ na comunidade" delay={0.5} />
                                <CredibilityBadge icon={PlayCircle} text="125 aulas publicadas" delay={0.6} />
                                <CredibilityBadge icon={Briefcase} text="16+ anos de vendas" delay={0.7} />
                            </div>

                            {/* Proof line */}
                            <motion.p
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.8, duration: 0.6 }}
                                className="pt-10 border-t border-black/5 text-text-dark-secondary text-sm font-m-bold uppercase tracking-widest"
                            >
                                Prisme: app próprio aprovado no App Review, rodando na Cloud API oficial do WhatsApp.
                            </motion.p>

                            {/* Evidência: parceria oficial com a Meta.
                                Os selos têm proporções diferentes (Partner 416x256,
                                Certified 279x111), então são normalizados pela ALTURA —
                                mesma altura, largura automática — para ficarem coesos. */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.9, duration: 0.6 }}
                                className="mt-8"
                            >
                                <div className="text-[10px] font-m-black uppercase tracking-[0.3em] text-text-dark-secondary opacity-70 mb-4">
                                    Parceria oficial reconhecida pela Meta
                                </div>
                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center justify-center h-20 px-6 rounded-2xl bg-white border border-border-light shadow-light">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src="/badges/meta-business-partner.avif?v=1"
                                            alt="Meta Business Partner"
                                            width={416}
                                            height={256}
                                            loading="lazy"
                                            className="h-12 w-auto"
                                        />
                                    </div>
                                    <div className="flex items-center justify-center h-20 px-6 rounded-2xl bg-white border border-border-light shadow-light">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src="/badges/meta-certified.avif?v=1"
                                            alt="Meta Certified"
                                            width={279}
                                            height={111}
                                            loading="lazy"
                                            className="h-9 w-auto"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};
