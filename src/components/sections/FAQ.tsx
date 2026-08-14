"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";

const FAQItem = ({ question, answer, i }: { question: string, answer: string, i: number }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="mb-4"
        >
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                className={`w-full text-left p-8 rounded-2xl card-light flex items-center justify-between transition-all duration-500 group relative overflow-hidden ${isOpen ? 'border-2 border-primary/30 shadow-light-hover' : ''}`}
            >
                <span className="font-m-bold text-text-dark pr-8 text-lg relative z-10">{question}</span>
                <ChevronDown className={`h-6 w-6 text-primary transition-transform duration-500 relative z-10 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="p-8 text-text-dark-description leading-relaxed border-x border-b border-primary/10 rounded-b-2xl bg-white text-lg">
                            {answer}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export const FAQ = () => {
    const faqs = [
        {
            question: "Preciso saber programar?",
            answer: "Ajuda, mas não é pré-requisito. Boa parte do caminho é no painel da Meta, e existe até uma versão do Embedded Signup sem código. As partes técnicas vêm com código pronto no pack de templates. Uma agência com um dev, ou um no-coder dedicado, executa."
        },
        {
            question: "Preciso de CNPJ?",
            answer: "Sim. A Meta só aprova Tech Provider com empresa verificada — é a Business Verification, com CNPJ e documentos. Estou dizendo isso antes de você comprar, e não depois: sem empresa, não existe caminho oficial."
        },
        {
            question: "Quanto custa transacionar as mensagens?",
            answer: "Quem paga a Meta é o SEU cliente, no cartão dele. No Brasil, a mensagem de marketing entregue sai por volta de R$ 0,34 e as de utilidade e autenticação por volta de R$ 0,04. Seu custo é o app e a infraestrutura. O curso mostra a conta completa, com o rate card oficial e como precificar seu plano por cima disso."
        },
        {
            question: "Corro risco de banimento?",
            answer: "O caminho ensinado é o oficial, dentro das políticas da Meta — o oposto do QR code. Mas conta oficial também cai se fizer spam: por isso tem um módulo inteiro de políticas, qualidade, opt-in e anti-bloqueio, incluindo como responder a uma restrição e recorrer."
        },
        {
            question: "E quando a Meta mudar a API?",
            answer: "Mudança faz parte do jogo. Em 1º de outubro de 2026 a própria cobrança muda de novo: mensagens de serviço e templates de utilidade dentro da janela de 24 horas passam a ser cobrados. A atualização de outubro já está inclusa — acesso vitalício significa acompanhar as mudanças."
        },
        {
            question: "Por que não um curso mais barato?",
            answer: "Curso de API ensina a apertar botão. Aqui é a formação de negócio inteira: App Review, arquitetura multi-cliente, precificação, contrato e aquisição — com um SaaS real, a Prisme, rodando nesse caminho todos os dias como prova de que ele fecha. Se você só quer ver o passo a passo técnico, existe material mais barato, e eu prefiro dizer isso do que vender errado."
        },
        {
            question: "Funciona para agência que cuida do WhatsApp de clientes?",
            answer: "É o caso de uso central. O Embedded Signup existe exatamente para isso: o cliente conecta o número dele no SEU painel, em minutos, sem trocar de número e sem te dar a senha de nada. Você passa a gerenciar todos eles de um lugar só."
        },
        {
            question: "Como recebo o acesso?",
            answer: "Imediatamente após a confirmação do pagamento, por e-mail e WhatsApp. É um webinar gravado: você assiste no seu ritmo, quantas vezes quiser, e volta nos módulos conforme for executando."
        },
        {
            question: "E se eu não gostar?",
            answer: "São 14 dias de garantia incondicional, o dobro do que a lei exige. E tem mais: se você seguir o processo e mesmo assim seu app não for aprovado pela Meta, devolvemos o valor. O risco é meu, não seu."
        }
    ];

    return (
        <section id="faq" className="section-light py-32 relative overflow-hidden">
            <div className="container px-6 mx-auto relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary border border-primary/20 mb-8"
                    >
                        <HelpCircle className="h-8 w-8" />
                    </motion.div>
                    <h2 className="text-4xl md:text-5xl font-m-black text-text-dark mb-6 tracking-tight">
                        As perguntas que você <span className="text-primary italic">faria</span>
                    </h2>
                    <p className="text-xl text-text-dark-secondary font-medium">Respostas diretas, inclusive as que não me favorecem.</p>
                </div>

                <div className="max-w-4xl mx-auto">
                    {faqs.map((faq, i) => (
                        <FAQItem key={i} {...faq} i={i} />
                    ))}
                </div>
            </div>
        </section>
    );
};
