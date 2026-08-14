"use client";

import { useEffect, useState } from "react";
import { LANCAMENTO_ISO, LANCAMENTO_LABEL } from "@/lib/checkout";

type Restante = { dias: number; horas: number; min: number; seg: number; passou: boolean };

function calcular(alvo: number): Restante {
    const diff = alvo - Date.now();
    if (diff <= 0) return { dias: 0, horas: 0, min: 0, seg: 0, passou: true };
    const seg = Math.floor(diff / 1000);
    return {
        dias: Math.floor(seg / 86400),
        horas: Math.floor((seg % 86400) / 3600),
        min: Math.floor((seg % 3600) / 60),
        seg: seg % 60,
        passou: false,
    };
}

const Bloco = ({ valor, rotulo }: { valor: number; rotulo: string }) => (
    <div className="flex flex-col items-center">
        <div className="min-w-[3.2rem] md:min-w-[4rem] px-2 py-2 md:py-3 rounded-xl bg-background-alt border border-primary/20 text-2xl md:text-4xl font-m-black text-text-primary tabular-nums leading-none">
            {String(valor).padStart(2, "0")}
        </div>
        <div className="mt-2 text-[9px] md:text-[10px] font-m-black uppercase tracking-[0.2em] text-text-secondary">
            {rotulo}
        </div>
    </div>
);

// Contagem regressiva para o lançamento. Só calcula no cliente (evita mismatch
// de hidratação). Quando a data passa, mostra a mensagem de "no ar".
export const Countdown = ({ className = "" }: { className?: string }) => {
    const alvo = new Date(LANCAMENTO_ISO).getTime();
    const [t, setT] = useState<Restante | null>(null);

    useEffect(() => {
        const tick = () => setT(calcular(alvo));
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [alvo]);

    return (
        <div className={`flex flex-col items-center ${className}`}>
            <div className="text-[10px] font-m-black uppercase tracking-[0.3em] text-primary mb-4">
                {t?.passou ? "Lançado" : "Lançamento em"}
            </div>

            {t?.passou ? (
                <div className="text-xl md:text-2xl font-m-black text-text-primary">
                    Já está no ar. Garanta seu acesso.
                </div>
            ) : (
                <div
                    className="flex items-start gap-2 md:gap-3"
                    // sem token = SSR: reserva o espaço sem piscar números
                    aria-label={`Faltam para o lançamento de ${LANCAMENTO_LABEL}`}
                >
                    <Bloco valor={t?.dias ?? 0} rotulo="dias" />
                    <Bloco valor={t?.horas ?? 0} rotulo="horas" />
                    <Bloco valor={t?.min ?? 0} rotulo="min" />
                    <Bloco valor={t?.seg ?? 0} rotulo="seg" />
                </div>
            )}

            <div className="mt-4 text-sm font-medium text-text-secondary">
                {LANCAMENTO_LABEL}
            </div>
        </div>
    );
};
