"use client";

import { motion } from "framer-motion";
import { AppWindow, BadgeCheck, FileSearch, PlugZap, Webhook, CreditCard, AlertTriangle } from "lucide-react";
import { MorphingText } from "@/components/ui/MorphingText";

const Step = ({ number, icon: Icon, title, description, delay }: { number: string, icon: React.ElementType, title: string, description: string, delay: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center px-6 relative z-10 group"
    >
        <div className="relative mb-10">
            {/* Large Background Number */}
            <div className="text-[7rem] font-m-black text-primary/10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] leading-none select-none transition-transform duration-1000 group-hover:scale-110 group-hover:text-primary/20">
                {number}
            </div>

            {/* Icon Container */}
            <div className="h-24 w-24 rounded-[1.5rem] bg-white flex items-center justify-center text-primary relative z-10 border-2 border-primary/20 shadow-light group-hover:bg-primary group-hover:text-white group-hover:-translate-y-2 transition-all duration-700 overflow-hidden">
                <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Icon className="h-10 w-10 relative z-10" />
            </div>
        </div>

        <h3 className="text-xl font-m-black mb-4 text-text-dark tracking-tight leading-tight uppercase">{title}</h3>
        <p className="text-text-dark-description font-medium leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-700">{description}</p>
    </motion.div>
);

export const HowItWorks = () => {
    const steps = [
        {
            number: "01",
            icon: AppWindow,
            title: "Crie o app na Meta",
            description: "Conta de desenvolvedor, app do tipo Business com o caso de uso WhatsApp e o portfólio de negócios conectado. A primeira mensagem sai por API em minutos, pelo número de teste.",
        },
        {
            number: "02",
            icon: BadgeCheck,
            title: "Verifique a empresa",
            description: "Business Verification no Security Center com CNPJ, contrato social e comprovantes. É o portão de entrada: sem empresa verificada, a Meta não libera nada além do teste.",
        },
        {
            number: "03",
            icon: FileSearch,
            title: "Passe no App Review",
            description: "Acesso avançado em whatsapp_business_messaging e whatsapp_business_management, com os dois vídeos de demonstração que a Meta exige. É aqui que a maioria trava — e onde o curso mais economiza seu tempo.",
        },
        {
            number: "04",
            icon: PlugZap,
            title: "Instale o Embedded Signup",
            description: "O coração do negócio: o botão no seu painel onde o cliente conecta o WhatsApp dele em cerca de dois minutos, sem QR code e sem trocar de número.",
        },
        {
            number: "05",
            icon: Webhook,
            title: "Receba tudo por webhook",
            description: "Um único endpoint recebe mensagens, status de template e alertas de qualidade de todos os clientes. É o que transforma o app em plataforma multi-cliente.",
        },
        {
            number: "06",
            icon: CreditCard,
            title: "Cobre pelo seu software",
            description: "O cliente cadastra o cartão dele e a Meta cobra as mensagens direto dele. Você fatura a mensalidade do seu painel e do seu serviço — essa margem é sua.",
        },
    ];

    return (
        <section id="caminho" className="section-light py-32 relative overflow-hidden">
            {/* Background text */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 opacity-[0.03] font-m-black text-[12vw] whitespace-nowrap select-none pointer-events-none uppercase text-text-dark">
                TECH PROVIDER
            </div>

            <div className="container px-6 mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center max-w-3xl mx-auto mb-24"
                >
                    <span className="text-[10px] font-m-black uppercase tracking-[0.5em] text-primary mb-6 block">O Caminho Oficial</span>
                    <h2 className="text-4xl md:text-5xl font-m-black text-text-dark mb-8 tracking-tighter">
                        Do zero ao primeiro cliente em{" "}
                        <MorphingText
                            texts={["6 passos", "6 etapas", "6 entregas"]}
                            className="text-primary italic"
                        />
                    </h2>
                    <div className="h-1.5 w-24 bg-primary mx-auto rounded-full opacity-60" />
                </motion.div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-x-8 max-w-[80rem] mx-auto">
                    {steps.map((s, i) => (
                        <Step key={s.number} {...s} delay={0.1 + i * 0.08} />
                    ))}
                </div>

                {/* Nota de honestidade */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="max-w-3xl mx-auto mt-24 p-8 rounded-2xl card-light flex items-start gap-5"
                >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                        <AlertTriangle className="h-6 w-6 text-primary" />
                    </div>
                    <p className="text-text-dark-description font-medium leading-relaxed">
                        <span className="font-m-bold text-text-dark">Cartas na mesa:</span> a Business Verification exige CNPJ — sem empresa não há caminho oficial. E o App Review leva dias e pode reprovar. No curso você vê os motivos reais de reprovação, um a um, e como evitar cada um deles antes de submeter.
                    </p>
                </motion.div>
            </div>
        </section>
    );
};
