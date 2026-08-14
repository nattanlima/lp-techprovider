import type { Metadata } from "next";
import { Montserrat, Open_Sans } from "next/font/google";
import Script from "next/script";
import { FlyingMoney } from "@/components/effects/FlyingMoney";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const SITE_URL = "https://techprovider.prismeapp.com.br";
const TITLE = "Formação Tech Provider | Crie Seu App na Meta e Venda a API Oficial do WhatsApp";
const DESCRIPTION =
  "Webinar gravado, do básico ao avançado: crie seu próprio app na Meta, passe no App Review e conecte números seus e de clientes na WhatsApp Cloud API oficial. Pagamento único de R$ 997,90.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },

  // Open Graph (WhatsApp, Facebook, LinkedIn). Imagem estática 1200x630 gerada por
  // scripts/gen-og.mjs — .png de verdade (MIME correto no GitHub Pages).
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    siteName: "Faz Que Vende",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        // ?v=1: chave de cache nova (o Cloudflare tinha cacheado 404 da URL sem query)
        url: "/og-image.png?v=1",
        width: 1200,
        height: 630,
        alt: "Formação Tech Provider: crie seu app na Meta e venda a API oficial do WhatsApp",
      },
    ],
  },

  // Twitter Card, mesma imagem (summary_large_image).
  twitter: {
    card: "summary_large_image",
    title: "Formação Tech Provider com Nattan Lima",
    description:
      "Crie seu próprio app na Meta e transacione mensagens de WhatsApp suas e de clientes pela API oficial.",
    images: ["/og-image.png?v=1"],
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Course",
      name: "Formação Tech Provider: WhatsApp Cloud API",
      description:
        "Webinar gravado do básico ao avançado sobre como se tornar Tech Provider da plataforma WhatsApp Business da Meta: criar o próprio app, Business Verification, App Review, Embedded Signup, tarifação da Meta e go-to-market.",
      url: SITE_URL,
      inLanguage: "pt-BR",
      provider: {
        "@type": "Organization",
        name: "Prisme Sales",
        url: "https://www.prismesales.com.br/",
      },
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "online",
        courseWorkload: "PT12H",
      },
      offers: {
        "@type": "Offer",
        price: "997.90",
        priceCurrency: "BRL",
        category: "Paid",
        availability: "https://schema.org/InStock",
        url: SITE_URL,
      },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#nattan`,
      name: "Nattan Lima",
      jobTitle: "Fundador da Prisme Sales e criador do canal Faz que Vende",
      worksFor: {
        "@type": "Organization",
        name: "Prisme Sales",
        url: "https://www.prismesales.com.br/",
      },
      sameAs: [
        "https://www.youtube.com/@fazqvende",
        "https://www.instagram.com/nattan.prisme",
        "https://www.linkedin.com/in/nattanlima/",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Preciso saber programar para me tornar Tech Provider?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ajuda, mas não é pré-requisito. Boa parte do caminho é feita no painel da Meta, e existe uma versão do Embedded Signup sem código. As partes técnicas vêm com código pronto no pack de templates.",
          },
        },
        {
          "@type": "Question",
          name: "Preciso de CNPJ para ser Tech Provider da Meta?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sim. A Meta só aprova Tech Provider com empresa verificada por meio da Business Verification, que exige CNPJ e documentos da empresa.",
          },
        },
        {
          "@type": "Question",
          name: "Quanto custa transacionar mensagens na WhatsApp Cloud API?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Quem paga a Meta é o cliente final, no cartão dele. No Brasil, a mensagem de marketing entregue custa em torno de R$ 0,34 e as de utilidade e autenticação em torno de R$ 0,04. O Tech Provider cobra à parte pelo próprio software e serviço.",
          },
        },
        {
          "@type": "Question",
          name: "Corro risco de banimento usando a API oficial?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "O caminho oficial é o oposto do QR code não oficial, mas contas oficiais também podem ser restringidas em caso de spam. O curso cobre políticas, qualidade, opt-in, anti-bloqueio e como recorrer de restrições.",
          },
        },
        {
          "@type": "Question",
          name: "Funciona para agência que gerencia o WhatsApp de clientes?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sim, é o caso de uso central. O Embedded Signup permite que o cliente conecte o número dele no painel da agência em poucos minutos, sem trocar de número.",
          },
        },
        {
          "@type": "Question",
          name: "Existe garantia?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "São 14 dias de garantia incondicional, o dobro do mínimo legal. Além disso, se o aluno seguir o processo e o app não for aprovado pela Meta, o valor é devolvido.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        {/* Meta Pixel Code */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '996380206611800');
fbq('track', 'PageView');`}
        </Script>
        {/* End Meta Pixel Code */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        {/* End JSON-LD */}
      </head>
      <body
        className={`${montserrat.variable} ${openSans.variable} font-open-sans antialiased bg-background text-text-primary`}
      >
        {/* Meta Pixel noscript fallback */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=996380206611800&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <FlyingMoney />
        {children}
      </body>
    </html>
  );
}
