/** Dados institucionais (NAP) — fonte única usada em páginas, schema, llms.txt e footer. */
export const SITE = {
  name: "Espaço Vital ZethA",
  shortName: "ZethA Vital",
  url: "https://zethavital.com.br",
  locale: "pt-BR",
  slogan: "Seu oásis de paz, alegria, acolhimento, desenvolvimento e cura",
  description:
    "Espaço de saúde integrativa na zona sul de São Paulo com psicologia, psicanálise, homeopatia, nutrição clínica, terapias orientais e locação de salas por hora para profissionais.",
  cnpj: "18.284.856/0001-00",
  address: {
    street: "Rua Alexandre Dumas, 1268, cj. 126",
    city: "São Paulo",
    region: "SP",
    postalCode: "04717-003",
    country: "BR",
    full: "Rua Alexandre Dumas, 1268, cj. 126 — São Paulo, SP — CEP 04717-003",
  },
  phoneDisplay: "(11) 97318-7272",
  phoneE164: "+5511973187272",
  whatsapp: "5511973187272",
  instagram: "https://www.instagram.com/zethavital/",
  instagramHandle: "@zethavital",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Rua+Alexandre+Dumas%2C+1268+-+S%C3%A3o+Paulo+-+SP%2C+04717-003",
  mapsEmbed:
    "https://www.google.com/maps?q=Rua+Alexandre+Dumas,+1268,+S%C3%A3o+Paulo+-+SP,+04717-003&output=embed",
  credit: { label: "P12 Digital", url: "https://p12digital.com.br/" },
} as const;

export function waLink(message: string, number: string = SITE.whatsapp): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const NAV = [
  { href: "/servicos/", label: "Serviços" },
  { href: "/profissionais/", label: "Profissionais" },
  { href: "/artigos/", label: "Artigos" },
  { href: "/cursos/", label: "Cursos" },
  { href: "/produtos/", label: "Produtos" },
  { href: "/locacao-de-salas/", label: "Locação de salas" },
  { href: "/contato/", label: "Contato" },
] as const;

/** Manifesto — textos que no site antigo estavam "queimados" dentro das imagens do carrossel. */
export const MANIFESTO = {
  oasis:
    "Seu oásis de paz, alegria, acolhimento, desenvolvimento e cura, onde você vai recarregar sua energia para prosseguir nos seus propósitos de vida.",
  seres:
    "Somos seres multidimensionais, com aspectos bio, psico, social e espiritual que precisam ser respeitados, entendidos e integrados a fim de termos uma vivência mais plena.",
  autocura:
    "Toda cura é uma autocura. Todo ser humano traz em si a semente para a sua cura e evolução, e esperamos que você encontre o profissional que o auxiliará nessa jornada de desenvolvimento de seus potenciais de cura e felicidade.",
  salas:
    "Se você é um profissional que precisa de local de trabalho, temos salas adequadas e aconchegantes para você atender.",
};

export const AREAS = [
  {
    title: "Saúde",
    items: [
      "Psicologia",
      "Psicanálise",
      "Homeopatia",
      "Acupuntura",
      "Fitoterapia",
      "Ortomolecular",
      "Nutrição",
      "Dermatologia",
      "Longevidade",
    ],
  },
  {
    title: "Bem-estar",
    items: [
      "Estética",
      "Terapias sistêmicas",
      "Coaching",
      "Terapias holísticas",
      "Terapias orientais",
      "Yoga",
      "Meditação",
    ],
  },
  {
    title: "Educação",
    items: [
      "Psicopedagogia",
      "Arte educação e terapia",
      "Apoio educacional e vocacional",
      "Cursos e eventos",
    ],
  },
] as const;

/** Perguntas frequentes da home (respostas 100% baseadas no conteúdo do site). */
export const FAQ_HOME = [
  {
    q: "Onde fica o Espaço Vital ZethA?",
    a: `Na Rua Alexandre Dumas, 1268, conjunto 126, zona sul de São Paulo (SP), CEP 04717-003.`,
  },
  {
    q: "Como agendar uma consulta?",
    a: `Pelo WhatsApp do Espaço Vital ZethA, ${SITE.phoneDisplay}, ou diretamente com o profissional escolhido — o contato de cada um está na página dele, em Profissionais.`,
  },
  {
    q: "Quais especialidades são atendidas?",
    a: "Psicologia, psicanálise, consulta homeopática, nutrição clínica, psicopedagogia, psiquiatria integrativa, terapias orientais (acupuntura, moxa, ventosa, ozonioterapia, ayurveda e seitai), terapias sistêmicas e constelações, arte educação e estética facial.",
  },
  {
    q: "Há atendimento online?",
    a: "Alguns profissionais atendem online e presencialmente, como as psicanalistas Simone Simeeji e Priscila Karen S. Costa. A modalidade de cada profissional aparece na página dele.",
  },
  {
    q: "Posso alugar uma sala para atender meus pacientes?",
    a: `Sim. A locação é feita apenas por hora, em salas aconchegantes e preparadas para atendimento. Consulte disponibilidade e valores pelo WhatsApp ${SITE.phoneDisplay}.`,
  },
  {
    q: "O Espaço vende produtos naturais?",
    a: "Sim: elixir harmonizador de ambiente com cristais de ametista, aromaterapia com óleos essenciais, incensos indianos, produtos AlmaZeen, óleo de massagem e sais de banho. Os pedidos são feitos pelo WhatsApp.",
  },
];
