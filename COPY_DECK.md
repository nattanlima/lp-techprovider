# COPY DECK — LP Webinar Tech Provider (techprovider.prismeapp.com.br)

Fonte única de conteúdo para todas as seções. Baseado no estudo de mercado de 14/08/2026
(concorrentes, doc oficial da Meta, Stripe BR). Quem edita uma seção segue ESTE arquivo.

## O produto

Webinar GRAVADO (curso, do básico ao avançado) que ensina a se tornar **Tech Provider da
plataforma WhatsApp Business da Meta**: criar o próprio app na Meta, passar no App Review,
plugar números de WhatsApp — seus e de clientes — na Cloud API oficial via Embedded Signup,
e cobrar mensalidade pelo seu software/serviço. **Preço: R$ 997,90** (âncora: de R$ 1.997).
Pagamento único via **Asaas**, em **até 12x de R$ 83,16 sem juros** no cartão, ou à vista no
Pix/boleto. Acesso vitalício + atualizações (inclui a atualização de outubro/2026 das regras
de cobrança da Meta).

**Comunicar o preço pela parcela.** No mercado BR de infoproduto a decisão passa pela
parcela, não pelo total: "12x de R$ 83,16" vem primeiro, "R$ 997,90 à vista" vem depois.
O parcelamento do Asaas é divisão pura — o comprador NÃO paga juros, a taxa é nossa
(~3% em 12x). Nunca escrever "12x com juros" nem "parcelado em até 21x" (só Visa e
Mastercard passam de 12x; as demais bandeiras param aí, e a promessa quebraria).

## Voz e tom (Faz q Vende)

- Honestidade brutal: admitir custos, limites e riscos na própria página. "Cartas na mesa."
- "Se não vende, não serve": toda feature termina em efeito prático, não em adjetivo.
- Sem enrolação: frases curtas, voz ativa, zero corporativês.
- PROIBIDO: "Revolucione", "Potencialize", "Eleve", "próximo nível", "soluções inovadoras",
  "Rápido. Simples. Poderoso.", escassez falsa ("últimas vagas", "apenas X vagas por semana").
- PROIBIDO: "o primeiro/único curso de Tech Provider do Brasil" (existe concorrente a R$ 397 —
  claim seria falso). Posicionamento correto: **a formação completa de negócio, ensinada por
  quem opera um SaaS de verdade**.
- CUIDADO: "oficial" qualifica a API/plataforma da Meta, nunca o Nattan ou o curso
  ("API oficial do WhatsApp" ✔ · "Tech Provider oficial da Meta" como título pessoal ✘).
- Público: empresários, agências, devs e aspirantes a SaaS. Gente que testa contador em aba
  anônima. Prova com mecânica explícita > print de faturamento.

## Fatos verificados (usar exatamente estes números)

- Modelo de negócio: o cliente do Tech Provider cadastra o PRÓPRIO cartão e a Meta cobra as
  mensagens direto dele; o Tech Provider fatura o software/serviço por fora. Sem linha de
  crédito (isso é BSP/Solution Partner).
- Caminho oficial (6 passos): (1) App Business com use case WhatsApp; (2) Business
  Verification com CNPJ; (3) App Review — Advanced Access em whatsapp_business_messaging e
  whatsapp_business_management, com 2 vídeos de demonstração; (4) Embedded Signup — o cliente
  conecta o número dele no seu painel em ~2 minutos; (5) Webhooks — um endpoint para todos os
  clientes; (6) cliente cadastra o cartão e começa a operar.
- Preços Meta Brasil (por mensagem de template entregue, desde 01/07/2025): marketing
  US$ 0,0625 (~R$ 0,34) · utility e authentication US$ 0,0068 (~R$ 0,04) · mensagens de
  serviço grátis — ATÉ 01/10/2026. Faturamento em reais (Facebook Brasil) desde 01/07/2026.
- 01/10/2026: mensagens de serviço e templates utility dentro da janela de 24h passam a ser
  cobrados. O "atendimento grátis ilimitado" acaba. Quem vive de WhatsApp precisa entender
  isso AGORA — e o curso inclui a atualização de outubro.
- Janela de 24h; anúncios Click-to-WhatsApp abrem janela grátis de 72h.
- Limites de envio (por portfólio): 250 → 2.000 → 10.000 → 100.000 → ilimitado (escala
  automática em até 6h com qualidade alta).
- Enforcement da Meta (API não oficial e spam): aviso → bloqueio de 1/3 dias → 5/7/30 dias →
  conta travada → banimento permanente.
- Números do Nattan (já usados na base): 110.000+ inscritos no YouTube (Faz q Vende),
  1.500+ membros na comunidade, 125 aulas publicadas, 16+ anos de vendas, 6+ países
  atendidos. Prisme: SaaS próprio de WhatsApp rodando na Cloud API oficial, em produção.
- Concorrência (para contraste, sem citar nomes na página): cursos de automação constroem
  sobre API não oficial (risco de banimento); plataformas white label custam R$ 1.997–2.797
  POR ANO e o "dono" nunca é dono do app; comunidades cobram anuidade. Aqui: pagamento único,
  caminho oficial, você é dono do app.
- Garantia: 14 dias incondicionais (o dobro do mínimo legal) + condicional: seguiu o processo
  e seu app não foi aprovado pela Meta → devolvemos o valor.

## Mecânica de CTA (todas as seções)

- Import: `import { openCheckout, PRECO, PRECO_ANCORA, PARCELAS, PARCELA_VALOR } from "@/lib/checkout";`
- CTA primário chama `openCheckout()` — abre o link de pagamento do Asaas configurado para
  **cartão parcelado**. O CTA secundário da oferta chama `openCheckoutPix()`, um segundo link
  restrito a Pix/boleto à vista. Ambos caem no WhatsApp enquanto os links não são colados.
- **Por que dois links:** um link único com `billingType: "UNDEFINED"` + `chargeType:
  "INSTALLMENT"` permitiria parcelar NO BOLETO — o Asaas geraria 12 boletos mensais e o
  comprador levaria o curso pagando só o primeiro. Separar restringe o parcelamento ao cartão.
- Demais CTAs fazem scroll para âncoras (`#oferta`, `#curriculo`, etc.).
- Âncoras das seções: hero (sem id) · `#problema` · `#caminho` (HowItWorks) · `#curriculo`
  (Inclusions) · `#calculadora` · `#sobre` (About) · `#numeros` (SocialProof) · `#para-quem`
  (Qualifications) · `#comparativo` (Comparison) · `#oferta` (Offer) · `#faq`.

---

## SEÇÃO A SEÇÃO

### Hero (src/components/sections/Hero.tsx)

- Badge topo: `Webinar Gravado • Do Básico ao Avançado • API Oficial da Meta`
- H1: `Crie Seu Próprio App na Meta e` + TypingAnimation com:
  `["Venda a API Oficial", "Cobre Mensalidade", "Seja Dono do Ativo"]`
  (sr-only: "Crie seu próprio app na Meta e venda a API oficial do WhatsApp como serviço")
- Sub: `Torne-se Tech Provider da plataforma WhatsApp Business: conecte números seus e de
  clientes na Cloud API oficial, transacione mensagens e cobre pelo SEU software — enquanto
  a Meta cobra as mensagens direto do cliente.`
- CTA primário: `Quero Ser Tech Provider` → openCheckout(). CTA secundário: `Ver o Caminho`
  → scroll #caminho.
- Stats bar: manter os 5 números (110000+ YouTube, 1500+ membros, 125 aulas, 16+ anos,
  6+ países). Foto principal.png mantida.
- Floating badges (trocar texto): `App Próprio na Meta` · `Sem Risco de Banimento` ·
  `Clientes no SEU Painel` · `SaaS Real Como Prova`.

### Problem (src/components/sections/Problem.tsx) — id `problema`

- H2: `Quem Constrói Sobre API Não Oficial, Constrói Sobre Areia`
- 3–4 cards de dor (manter estrutura visual da base):
  1. **Número banido, negócio parado** — "QR code caiu, 'ghost messages', número bloqueado
     de madrugada. Quem opera com biblioteca não oficial vive com a espada no pescoço — e a
     Meta baniu em escala em 2025 e 2026."
  2. **Alugando a plataforma dos outros** — "White label de R$ 2.797 por ano onde o app, a
     infraestrutura e até seus clientes ficam presos no fornecedor. Se ele sumir, você some."
  3. **Pagando caro pra revender BSP** — "Margens espremidas revendendo plataforma de
     terceiro, sem controle de custo nem de roadmap."
  4. **Tutorial gratuito não fecha o ciclo** — "A doc da Meta é em inglês e espalhada; o
     YouTube ensina a apertar botão. Ninguém junta App Review + clientes + cobrança."

### Empathy (src/components/sections/Empathy.tsx)

- Virada de chave. H2: `Existe um Caminho Oficial — e Ele é Self-Service`
- Corpo: `A Meta abriu um caminho que quase ninguém no Brasil percorreu: o Tech Provider.
  Qualquer empresa verificada pode criar o próprio app, passar no App Review e conectar
  números de clientes na Cloud API — sem virar BSP, sem linha de crédito, sem pedir
  licença pra ninguém. Eu percorri esse caminho na prática: a Prisme roda nele todos os
  dias. Neste webinar eu te mostro o mapa inteiro, do zero ao primeiro cliente pagando.`
- Assinatura: Nattan Lima.

### HowItWorks (src/components/sections/HowItWorks.tsx) — id `caminho`

- H2: `O Caminho do Tech Provider em 6 Passos`
- Os 6 passos dos fatos acima, cada um com 1 frase de descrição direta. Numeração real
  (é uma sequência de verdade). Nota de honestidade ao final: `Business Verification exige
  CNPJ. App Review leva dias e pode reprovar — no curso você vê os motivos reais de
  reprovação e como evitar cada um.`

### Inclusions → Currículo (src/components/sections/Inclusions.tsx) — id `curriculo`

- H2: `13 Módulos, do Zero ao Primeiro Cliente Pagando`
- Lista dos módulos (títulos curtos): 0 A oportunidade Tech Provider · 1 Fundamentos da
  plataforma · 2 Setup do zero (primeira mensagem via API) · 3 Business Verification na
  prática · 4 App Review sem reprovar · 5 Embedded Signup: o coração do negócio · 6
  Arquitetura multi-tenant · 7 Billing da Meta e precificação do SEU SaaS · 8 Escala e
  qualidade (limites, anti-bloqueio) · 9 Marketing Messages API · 10 Políticas e anti-ban ·
  11 Avançado: Flows, Calling, Pix nativo · 12 Go-to-market: nichos, oferta, contrato.
- Card de bônus (manter visual): Comunidade de alunos · Pack de templates e código
  (boilerplate de painel, scripts de onboarding) · Planilha de precificação de planos ·
  Modelo de contrato + guia de compliance · Turma de implementação ao vivo mensal ·
  Certificado · Atualização de outubro/2026 inclusa.

### Calculator (NOVA — src/components/sections/Calculator.tsx) — id `calculadora`

- H2: `A Conta é Simples — e é Sua`
- Calculadora interativa client-side: slider/steppers de nº de clientes (1–50, default 10) e
  mensalidade cobrada (R$ 97–997, default R$ 297). Mostra MRR (clientes × mensalidade) e
  receita anual. Ao lado, a mecânica explícita (honestidade brutal):
  `Quem paga as mensagens à Meta é o SEU cliente, direto no cartão dele (marketing ~R$ 0,34,
  utility ~R$ 0,04 por mensagem entregue). Você cobra pelo software e pelo serviço.`
- Disclaimer obrigatório (visível, junto do resultado): `Simulação matemática, não promessa
  de renda. Resultado depende do seu esforço de vendas, nicho e execução.`
- Visual: seguir o design system (section-dark, cards com border-primary/15, NumberTicker se
  útil). "use client".

### About (src/components/sections/About.tsx) — id `sobre`

- H2: `Ensinado por Quem Opera, Não por Quem Só Ensina`
- Corpo: Nattan Lima, 16+ anos de vendas, criador do canal Faz q Vende (110 mil+ inscritos),
  fundador da Prisme — SaaS de WhatsApp que roda na Cloud API oficial, em produção, com
  clientes reais. `Cada aula sai da operação de um app aprovado pela Meta — inclusive as
  mensagens deste lançamento passam pela infraestrutura que você vai aprender a construir.`
- Manter foto (about.png se existir na base, senão principal.png).

### SocialProof (src/components/sections/SocialProof.tsx) — id `numeros`

- H2: `Números, Não Promessas`
- Grid de métricas: 110.000+ inscritos no canal · 1.500+ membros na comunidade · 300+
  empresários atendidos em consultoria · 6+ países · SaaS próprio na Cloud API oficial em
  produção. NÃO inventar depoimentos com nome/foto. Se a base tiver carrossel de
  depoimentos, substituir por cards de métrica + 1 citação do posicionamento ("Se não
  vende, não serve").

### Qualifications (src/components/sections/Qualifications.tsx) — id `para-quem`

- H2: `Pra Quem É (e Pra Quem Não É)`
- É para: agências que gerenciam WhatsApp de clientes · devs/no-coders que querem produto
  próprio · empresários de SaaS/atendimento · quem já usa API não oficial e cansou de viver
  com medo de ban.
- NÃO é para: quem quer renda sem esforço · quem não pretende ter CNPJ (a Meta exige
  empresa verificada) · quem procura "robô de disparo em massa" (spam = banimento, e a
  página diz isso na cara).

### Comparison (NOVA — src/components/sections/Comparison.tsx) — id `comparativo`

- H2: `QR Code vs API Oficial: Cartas na Mesa`
- Tabela/2 colunas comparando: estabilidade (ban vs contrato com a Meta) · propriedade
  (fork alugado vs SEU app) · custo (mensalidade de ferramenta vs paga só o que o cliente
  usa — e quem paga é o cliente) · escala (1 número frágil vs 250→ilimitado por portfólio) ·
  futuro (enforcement crescente vs plataforma que a Meta investe).
- Box destaque: `01/10/2026: a Meta passa a cobrar as mensagens de serviço. As regras do
  jogo mudam em semanas — o curso já inclui a atualização de outubro.`

### Offer (src/components/sections/Offer.tsx) — id `oferta`

- Badge: `Webinar Gravado + Bônus + Atualização de Outubro` (SEM escassez falsa).
- H2: `Torne-se Tech Provider Por Menos Que Uma Mensalidade de White Label`
- Âncora: `De R$ 1.997` riscado → `12x de R$ 83,16` gigante (a parcela é o número herói) →
  `sem juros no cartão — ou R$ 997,90 à vista` → `Pagamento único • Acesso vitalício`.
- CTA primário: `Quero Ser Tech Provider` → openCheckout() (cartão parcelado).
  CTA secundário em texto: `Prefiro pagar à vista no Pix ou boleto` → openCheckoutPix().
- Garantia (2 linhas, ícone escudo): `14 dias de garantia incondicional — o dobro do que a
  lei exige.` + `Garantia de aprovação: seguiu o processo e seu app não passou no App
  Review? Devolvemos tudo.`
- Trust row: Pagamento seguro via Asaas · Nota fiscal emitida · Suporte via WhatsApp.
- Remover o Google Calendar/agendamento por completo.

### FAQ (src/components/sections/FAQ.tsx) — id `faq`

1. **Preciso saber programar?** Ajuda, mas não é pré-requisito. O caminho tem partes
   no-code (painel da Meta, Hosted Embedded Signup) e partes técnicas com código pronto no
   pack de templates. Agência com 1 dev ou no-coder dedicado executa.
2. **Preciso de CNPJ?** Sim. A Meta só aprova Tech Provider com empresa verificada
   (Business Verification). Sem CNPJ não há caminho oficial — é dito antes de você comprar.
3. **Quanto custa transacionar mensagens?** Quem paga a Meta é o SEU cliente, no cartão
   dele: marketing ~R$ 0,34 e utility/autenticação ~R$ 0,04 por mensagem entregue no
   Brasil. Seu custo é o app e a infraestrutura — o curso mostra a conta completa.
4. **Corro risco de banimento?** O caminho ensinado é o oficial, dentro das políticas da
   Meta — o oposto do QR code. O curso tem módulo inteiro de políticas, qualidade e
   anti-bloqueio, porque conta oficial também cai se fizer spam.
5. **E quando a Meta mudar a API?** Mudança faz parte — em 01/10/2026 a cobrança muda de
   novo, e a atualização de outubro já está inclusa. Acesso vitalício = atualizações.
6. **Por que não um curso mais barato?** Curso de API ensina a apertar botão. Aqui é a
   formação de negócio: App Review + multi-tenant + precificação + contrato + aquisição,
   com um SaaS real (Prisme) como prova de que o caminho fecha.
7. **Funciona para agência que cuida do WhatsApp de clientes?** É o caso de uso central:
   Embedded Signup existe exatamente para o cliente conectar o número dele no SEU painel.
8. **Como recebo o acesso?** Imediato após a confirmação do pagamento, por e-mail e
   WhatsApp. Webinar gravado — assista no seu ritmo, quantas vezes quiser. No Pix a
   confirmação é na hora; no cartão, assim que a operadora autoriza; no boleto, quando
   o banco compensa (1 a 2 dias úteis).
9. **E se eu não gostar?** 14 dias incondicionais. E se seguir o processo e seu app não
   for aprovado, devolvemos o valor (garantia de aprovação).

### Header (src/components/layout/Header.tsx)

- Nav: O Caminho (#caminho) · Currículo (#curriculo) · Comparativo (#comparativo) ·
  FAQ (#faq) · botão CTA `Quero Ser Tech Provider` → openCheckout().

### Footer (src/components/layout/Footer.tsx)

- Manter links do ecossistema Prisme e CNPJ 34.322.622/0001-58. Adicionar linha de
  disclaimer: `Este produto não é afiliado, endossado ou patrocinado pela Meta.
  WhatsApp é marca da Meta Platforms, Inc. Resultados dependem de execução — nenhuma
  renda é garantida.`
