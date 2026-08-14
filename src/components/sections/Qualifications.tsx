"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

export const Qualifications = () => {
    const isFor = [
        "Agências que já cuidam do WhatsApp de clientes",
        "Devs e no-coders que querem produto próprio, não freela",
        "Empresários de SaaS e plataformas de atendimento",
        "Quem usa API não oficial e cansou de viver com medo de ban",
        "Consultores que querem vender infraestrutura, não só serviço"
    ];

    const isntFor = [
        "Quem procura renda automática sem executar nada",
        "Quem não pretende ter CNPJ — a Meta exige empresa verificada",
        "Quem quer robô de disparo em massa: isso é spam, e spam derruba conta",
        "Quem espera que a Meta aprove tudo no mesmo dia",
        "Quem quer o passo a passo técnico e nada mais — existe material mais barato pra isso"
    ];

    return (
        <section id="para-quem" className="section-light py-24 overflow-hidden">
            <div className="container px-6 mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center max-w-3xl mx-auto mb-16"
                >
                    <h2 className="text-3xl md:text-4xl font-bold font-montserrat text-text-dark mb-6">
                        Pra quem é (e pra quem NÃO é)
                    </h2>
                    <div className="h-1.5 w-20 bg-primary mx-auto rounded-full" />
                </motion.div>

                <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
                    {/* Positivo */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="card-light p-8 md:p-12 rounded-radius-card border-2 border-success/20 bg-success-light/30"
                    >
                        <h3 className="text-2xl font-extrabold font-montserrat text-success mb-8 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-success/10 flex items-center justify-center">
                                <Check className="h-6 w-6" />
                            </div>
                            É PARA VOCÊ SE:
                        </h3>
                        <ul className="space-y-6">
                            {isFor.map((item, i) => (
                                <li key={i} className="flex items-start gap-4">
                                    <div className="h-6 w-6 rounded-full bg-success/10 flex items-center justify-center shrink-0 mt-0.5">
                                        <Check className="h-4 w-4 text-success" />
                                    </div>
                                    <span className="text-text-dark text-lg">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Negativo */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="card-light p-8 md:p-12 rounded-radius-card border-2 border-error/10 bg-error-light/30"
                    >
                        <h3 className="text-2xl font-extrabold font-montserrat text-text-dark-secondary mb-8 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-error/10 flex items-center justify-center">
                                <X className="h-6 w-6 text-error" />
                            </div>
                            NÃO É PARA VOCÊ SE:
                        </h3>
                        <ul className="space-y-6">
                            {isntFor.map((item, i) => (
                                <li key={i} className="flex items-start gap-4">
                                    <div className="h-6 w-6 rounded-full bg-error/10 flex items-center justify-center shrink-0 mt-0.5">
                                        <X className="h-4 w-4 text-error" />
                                    </div>
                                    <span className="text-text-dark-secondary text-lg">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
