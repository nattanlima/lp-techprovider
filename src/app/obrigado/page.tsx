import type { Metadata } from "next";
import { Obrigado } from "@/components/sections/Obrigado";

export const metadata: Metadata = {
  title: "Pagamento confirmado | Formação Tech Provider",
  description: "Seu acesso à Formação Tech Provider está a caminho.",
  robots: { index: false, follow: false },
};

export default function ObrigadoPage() {
  return <Obrigado />;
}
