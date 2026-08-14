"use client";

import { motion } from "framer-motion";
import { Gift, ShieldCheck, RefreshCw } from "lucide-react";

const ModuleItem = ({ number, title, description }: { number: string, title: string, description: string }) => (
    <motion.li
        initial={{ opacity: 0, x: -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="flex items-start gap-4 group"
    >
        <span className="shrink-0 mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-m-black tabular-nums group-hover:bg-primary group-hover:text-background transition-colors duration-300">
            {number}
        </span>
        <div>
            <span className="text-text-primary font-m-bold block leading-snug">{title}</span>
            <span className="text-text-secondary text-sm leading-relaxed">{description}</span>
        </div>
    </motion.li>
);

const BonusCard = ({ icon: Icon, title, description }: { icon: React.ElementType, title: string, description: string }) => (
    <div className="p-6 rounded-2xl bg-background border border-primary/10 hover:border-primary/30 transition-colors group">
        <div className="flex items-center gap-3 mb-3 text-primary">
            <Icon className="h-6 w-6" />
            <span className="font-montserrat font-bold text-sm uppercase tracking-wider">{title}</span>
        </div>
        <p className="text-text-secondary text-sm">{description}</p>
    </div>
);

export const Inclusions = () => {
    const modules = [
        { number: "00", title: "A oportunidade Tech Provider", description: "Solution Partner, Tech Provider e Tech Partner: quem é quem, e onde está o dinheiro." },
        { number: "01", title: "Fundamentos da plataforma", description: "WABA, portfólio, número, templates, janela de 24 horas e coexistência." },
        { number: "02", title: "Setup do zero", description: "App criado e primeira mensagem saindo pela API, ainda na primeira aula prática." },
        { number: "03", title: "Business Verification na prática", description: "Documentos, prazos e os erros que fazem a Meta recusar sua empresa." },
        { number: "04", title: "App Review sem reprovar", description: "As permissões avançadas e o roteiro dos dois vídeos que a Meta exige." },
        { number: "05", title: "Embedded Signup: o coração do negócio", description: "O botão que conecta o WhatsApp do cliente no seu painel em dois minutos." },
        { number: "06", title: "Arquitetura multi-tenant", description: "Tokens por cliente, um webhook para todos, filas e limites de throughput." },
        { number: "07", title: "Billing da Meta e precificação", description: "Quanto custa cada mensagem, quem paga o quê e como montar o preço do seu plano." },
        { number: "08", title: "Escala e qualidade", description: "De 250 a ilimitado: limites por portfólio, quality rating e anti-bloqueio." },
        { number: "09", title: "Marketing Messages API", description: "O canal de marketing otimizado pela Meta e o gancho com Click-to-WhatsApp." },
        { number: "10", title: "Políticas e anti-ban", description: "A escada de punições, o que dá bloqueio e como recorrer quando acontece." },
        { number: "11", title: "Avançado", description: "Flows, chamadas por API, grupos e Pix nativo dentro do WhatsApp." },
        { number: "12", title: "Go-to-market", description: "Nicho, oferta, contrato, onboarding do cliente e como não perder o cliente depois." },
    ];

    return (
        <section id="curriculo" className="section-dark-alt py-24">
            <div className="container px-6 mx-auto">
                <div className="grid lg:grid-cols-2 gap-16 items-start max-w-6xl mx-auto">
                    <div>
                        <motion.h2
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="text-3xl md:text-4xl font-bold font-montserrat text-text-primary mb-4"
                        >
                            13 módulos, do zero ao primeiro cliente pagando
                        </motion.h2>
                        <p className="text-text-secondary mb-10 leading-relaxed">
                            Cada módulo termina em algo funcionando na sua conta — não em teoria.
                        </p>

                        <ul className="space-y-5">
                            {modules.map((m) => (
                                <ModuleItem key={m.number} {...m} />
                            ))}
                        </ul>
                    </div>

                    <div className="space-y-6 lg:sticky lg:top-28">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            className="p-8 rounded-radius-card border border-primary/15 relative overflow-hidden bg-background"
                        >
                            <div className="absolute top-0 right-0 p-6 opacity-10">
                                <ShieldCheck className="h-24 w-24 text-primary" />
                            </div>

                            <h3 className="text-xl font-bold font-montserrat text-text-primary mb-8 flex items-center gap-2">
                                Vem junto <span className="text-primary text-sm">(sem custo extra)</span>
                            </h3>

                            <div className="space-y-4">
                                <BonusCard
                                    icon={Gift}
                                    title="Comunidade de alunos"
                                    description="Canal fechado para destravar App Review, verificação e integração com quem já passou por isso."
                                />
                                <BonusCard
                                    icon={Gift}
                                    title="Pack de templates e código"
                                    description="Boilerplate de painel, scripts de onboarding de número e fluxos prontos para copiar e adaptar."
                                />
                                <BonusCard
                                    icon={Gift}
                                    title="Planilha de precificação"
                                    description="Monte o preço do seu plano em cima do custo real de mensagem da Meta, com a margem visível."
                                />
                                <BonusCard
                                    icon={Gift}
                                    title="Modelo de contrato + compliance"
                                    description="Contrato de prestação de serviço e o guia do que a política da Meta permite prometer ao cliente."
                                />
                                <BonusCard
                                    icon={Gift}
                                    title="Turma de implementação ao vivo"
                                    description="Encontro mensal em grupo para tirar dúvida de execução. Quem compra entra na turma do mês."
                                />
                                <BonusCard
                                    icon={Gift}
                                    title="Certificado de conclusão"
                                    description="Para anexar na proposta comercial e no perfil da sua agência."
                                />
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="flex items-center gap-4 p-6 rounded-2xl bg-primary/5 border border-primary/10"
                        >
                            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                <RefreshCw className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-text-primary font-bold text-sm">Atualização de outubro inclusa</p>
                                <p className="text-text-secondary text-xs leading-relaxed">Em 1º de outubro de 2026 a Meta muda a cobrança das mensagens de serviço. A aula nova entra no seu acesso, sem cobrança adicional.</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};
