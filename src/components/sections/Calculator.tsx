"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Calculator as CalculatorIcon, Info } from "lucide-react";

const brl = (v: number) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 0 });

export const Calculator = () => {
    const [clientes, setClientes] = useState(10);
    const [mensalidade, setMensalidade] = useState(297);

    const mrr = clientes * mensalidade;
    const anual = mrr * 12;

    return (
        <section id="calculadora" className="section-dark-alt py-32 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 bg-primary/5 blur-[140px] rounded-full" />

            <div className="container px-6 mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center max-w-3xl mx-auto mb-16"
                >
                    <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary border border-primary/20 mb-8">
                        <CalculatorIcon className="h-8 w-8" />
                    </div>
                    <h2 className="text-4xl md:text-5xl font-m-black text-text-primary mb-6 tracking-tight text-balance">
                        A conta é simples — e é <span className="heading-gradient italic">sua</span>
                    </h2>
                    <p className="text-xl text-text-secondary font-medium">
                        Mexa nos números e veja o tamanho da operação que você está montando.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-8"
                >
                    {/* Controles */}
                    <div className="p-8 md:p-10 rounded-[2rem] border border-primary/15 bg-background flex flex-col gap-10">
                        <div>
                            <label htmlFor="clientes" className="flex items-baseline justify-between mb-4">
                                <span className="text-[10px] font-m-black uppercase tracking-[0.25em] text-text-secondary">
                                    Clientes conectados
                                </span>
                                <span className="text-2xl font-m-black text-primary tabular-nums">{clientes}</span>
                            </label>
                            <input
                                id="clientes"
                                type="range"
                                min={1}
                                max={50}
                                step={1}
                                value={clientes}
                                onChange={(e) => setClientes(Number(e.target.value))}
                                className="w-full accent-primary cursor-pointer"
                            />
                            <div className="flex justify-between text-xs text-text-secondary opacity-60 mt-2 tabular-nums">
                                <span>1</span>
                                <span>50</span>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="mensalidade" className="flex items-baseline justify-between mb-4">
                                <span className="text-[10px] font-m-black uppercase tracking-[0.25em] text-text-secondary">
                                    Mensalidade que você cobra
                                </span>
                                <span className="text-2xl font-m-black text-primary tabular-nums">{brl(mensalidade)}</span>
                            </label>
                            <input
                                id="mensalidade"
                                type="range"
                                min={97}
                                max={997}
                                step={50}
                                value={mensalidade}
                                onChange={(e) => setMensalidade(Number(e.target.value))}
                                className="w-full accent-primary cursor-pointer"
                            />
                            <div className="flex justify-between text-xs text-text-secondary opacity-60 mt-2 tabular-nums">
                                <span>R$ 97</span>
                                <span>R$ 997</span>
                            </div>
                        </div>
                    </div>

                    {/* Resultado */}
                    <div className="p-8 md:p-10 rounded-[2rem] border border-primary/20 bg-background relative overflow-hidden flex flex-col justify-center">
                        <div className="absolute -top-16 -right-16 h-48 w-48 bg-primary/10 blur-[80px] rounded-full" />

                        <div className="relative z-10">
                            <span className="text-[10px] font-m-black uppercase tracking-[0.25em] text-text-secondary block mb-3">
                                Receita recorrente por mês
                            </span>
                            <div className="text-5xl md:text-6xl font-m-black heading-gradient leading-none tracking-tighter tabular-nums mb-8">
                                {brl(mrr)}
                            </div>

                            <div className="pt-8 border-t border-white/5">
                                <span className="text-[10px] font-m-black uppercase tracking-[0.25em] text-text-secondary block mb-2">
                                    Em 12 meses
                                </span>
                                <div className="text-3xl font-m-bold text-text-primary tabular-nums">{brl(anual)}</div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Mecânica + disclaimer */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="max-w-5xl mx-auto mt-8 grid md:grid-cols-2 gap-6"
                >
                    <div className="p-7 rounded-2xl bg-primary/5 border border-primary/15 flex items-start gap-4">
                        <Info className="h-5 w-5 text-primary shrink-0 mt-1" />
                        <p className="text-text-secondary text-sm leading-relaxed">
                            <span className="text-text-primary font-m-bold">Como a conta fecha:</span> quem paga as mensagens à Meta é o SEU cliente, direto no cartão dele — cerca de R$ 0,34 por mensagem de marketing entregue e R$ 0,04 nas de utilidade e autenticação. Você cobra pelo software e pelo serviço. Essa mensalidade é sua.
                        </p>
                    </div>
                    <div className="p-7 rounded-2xl bg-background border border-white/5 flex items-start gap-4">
                        <Info className="h-5 w-5 text-text-secondary shrink-0 mt-1 opacity-60" />
                        <p className="text-text-secondary text-sm leading-relaxed opacity-80">
                            <span className="font-m-bold">Simulação matemática, não promessa de renda.</span> O resultado depende do seu esforço de vendas, do seu nicho e da sua execução. Ninguém aqui garante faturamento — nem eu.
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};
