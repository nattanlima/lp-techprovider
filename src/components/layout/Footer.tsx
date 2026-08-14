import { Youtube, Instagram, Linkedin, MessageCircle } from "lucide-react";
import Image from "next/image";

export const Footer = () => {
    return (
        <footer className="py-20 section-dark border-t border-white/5 relative overflow-hidden">
            {/* Ambient glow */}
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/3 blur-[150px] rounded-full translate-x-1/3 translate-y-1/3" />

            <div className="container px-6 mx-auto relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-center gap-12">
                    <div className="flex flex-col items-center md:items-start text-center md:text-left">
                        <div className="font-m-black text-2xl tracking-tighter mb-4 flex items-center gap-3 text-white">
                            <div className="relative h-10 w-10 rounded-full overflow-hidden shadow-primary">
                                <Image
                                    src="/logo_canal.png"
                                    alt="Faz Que Vende"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            FAZ QUE <span className="text-primary italic">VENDE</span>
                        </div>
                        <p className="text-text-secondary font-medium tracking-wide">Formação Tech Provider — WhatsApp Cloud API</p>
                        <p className="text-text-secondary/60 text-sm mt-1">Desenvolvido por Nattan Lima</p>
                    </div>

                    <div className="flex items-center gap-4">
                        {[
                            { icon: Youtube, href: "https://www.youtube.com/@fazqvende", label: "YouTube" },
                            { icon: Instagram, href: "https://www.instagram.com/nattan.prisme", label: "Instagram" },
                            { icon: Linkedin, href: "https://www.linkedin.com/in/nattanlima/", label: "LinkedIn" },
                            { icon: MessageCircle, href: "https://wa.me/5524992592320", label: "WhatsApp" }
                        ].map((social) => (
                            <a
                                key={social.label}
                                href={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={social.label}
                                className="h-12 w-12 rounded-xl bg-background-alt border border-white/5 flex items-center justify-center text-text-secondary hover:text-primary hover:border-primary/30 transition-all duration-500 group"
                            >
                                <social.icon className="h-5 w-5 group-hover:scale-110 transition-transform" />
                            </a>
                        ))}
                    </div>
                </div>

                {/* Ecossistema */}
                <div className="mt-16 pt-10 border-t border-white/5 text-center">
                    <p className="text-text-secondary text-sm leading-relaxed">
                        Conheça o ecossistema Prisme:{" "}
                        <a href="https://www.prismesales.com.br/" className="underline hover:text-primary transition-colors">Prisme Sales</a>{" · "}
                        <a href="https://chatbot.prismeapp.com.br/" className="underline hover:text-primary transition-colors">Chatbot Omnichannel</a>{" · "}
                        <a href="https://coex.prismeapp.com.br/" className="underline hover:text-primary transition-colors">API Oficial + Coex</a>{" · "}
                        <a href="https://performance.prismeapp.com.br/" className="underline hover:text-primary transition-colors">Tráfego Pago</a>{" · "}
                        <a href="https://mentoria.prismeapp.com.br/" className="underline hover:text-primary transition-colors">Consultoria com Nattan Lima</a>
                    </p>
                </div>

                {/* Disclaimers legais */}
                <div className="mt-10 pt-10 border-t border-white/5 max-w-4xl mx-auto text-center">
                    <p className="text-text-secondary/70 text-xs leading-relaxed">
                        Este produto não é afiliado, endossado ou patrocinado pela Meta. WhatsApp e Meta são marcas da Meta Platforms, Inc.
                        O conteúdo ensina o uso da plataforma oficial WhatsApp Business conforme a documentação pública da Meta, que pode mudar a qualquer momento.
                        Resultados dependem de execução, nicho e esforço de vendas — nenhuma renda é garantida.
                    </p>
                </div>

                <div className="mt-12 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] text-text-secondary font-m-black uppercase tracking-[0.4em] opacity-40">
                    <p>© 2026 PRISME SALES · CNPJ 34.322.622/0001-58</p>
                    <p>TODOS OS DIREITOS RESERVADOS</p>
                </div>
            </div>
        </footer>
    );
};
