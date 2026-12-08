/**
 * Conteúdo migrado de zethavital.com.br (servico.php, profissional.php, artigo.php, produto.php).
 * Textos revisados: caixa alta normalizada, trechos truncados no banco antigo finalizados,
 * artigo quebrado linha a linha (colado de PDF) reunido em parágrafos.
 */

export type AreaTag = "psicologia" | "psicanalise" | "nutricao" | "integrativa" | "desenvolvimento";

export const AREA_LABELS: Record<AreaTag, string> = {
  psicologia: "Psicologia",
  psicanalise: "Psicanálise",
  nutricao: "Nutrição",
  integrativa: "Saúde integrativa",
  desenvolvimento: "Desenvolvimento e bem-estar",
};

export interface Faq { q: string; a: string }

export interface Servico {
  slug: string;
  legacyKey: string;
  title: string;
  seoTitle: string;
  description: string;
  image: string;
  /** Resposta direta (answer capsule) — 1º bloco da página, citável por buscadores e IAs. */
  capsule: string;
  body: string[];
  list?: { intro: string; items: string[] };
  closing?: string[];
  profissionais: string[];
  faq: Faq[];
}

export interface Profissional {
  slug: string;
  legacyKey: string;
  name: string;
  role: string;
  registro?: string;
  headline: string;
  bio: string[];
  formacao?: string[];
  modalidade?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  instagram?: string;
  image: string;
  areas: AreaTag[];
}

export type Block =
  | { type: "p"; html: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; html: string };

export interface Artigo {
  slug: string;
  legacyKey: string;
  title: string;
  description: string;
  author: string;
  authorSlug?: string;
  authorBio: string;
  date: string; // ISO
  image: string;
  body: Block[];
  sources?: { label: string; url: string }[];
}

export interface Produto {
  slug: string;
  legacyKey: string;
  title: string;
  summary: string;
  details: string[];
  price?: number;
  image: string;
}

export interface Curso { youtubeId: string; title: string; description: string }

/* ------------------------------------------------------------------ */
/* Profissionais                                                       */
/* ------------------------------------------------------------------ */

export const PROFISSIONAIS: Profissional[] = [
  {
    slug: "deise-zamboni", legacyKey: "Deise-Zamboni", name: "Deise Zamboni",
    role: "Psicanalista, terapeuta homeopata e fitoterapeuta",
    headline: "Mestre em Ciências (Química) pela USP, com mais de 30 anos lecionando na área da saúde: química geral, orgânica e analítica, físico-química, toxicologia, psicofarmacologia e neurociências.",
    bio: [
      "Psicanalista da Rede CEP e homeopata pelo Instituto Hahnemann (ITH/BH).",
      "A psicanálise, assim como a homeopatia, entende a subjetividade de cada ser. O ser humano é único, com suas peculiaridades e traumas, e a arte da “cura” passa por escutar essa individualidade e auxiliar na harmonização dos processos de desenvolvimento do ser.",
    ],
    email: "deisezamboni@gmail.com", phone: "(11) 99236-5702", whatsapp: "5511992365702",
    image: "profissionais/deise-zamboni", areas: ["psicanalise", "integrativa"],
  },
  {
    slug: "leticia-fregona", legacyKey: "Leticia-Fregona", name: "Letícia Fregona",
    role: "Nutricionista", registro: "CRN-3 89956/P",
    headline: "Especialista em emagrecimento, metabolismo, doenças crônicas e problemas intestinais.",
    bio: [
      "Nutricionista formada pelo Centro Universitário São Camilo, com pós-graduação em Emagrecimento e Metabolismo pela UNIGUAÇU. Pesquisadora do grupo MetaNutri, do departamento de gastroenterologia da USP.",
      "Foco em emagrecimento, doenças crônicas não transmissíveis, problemas intestinais e muito mais.",
      "“Meu compromisso é proporcionar atendimento humanizado, individualizado e de forma íntegra.”",
    ],
    email: "nutri.leticiafregona@gmail.com", phone: "(11) 97255-2959", whatsapp: "5511972552959",
    image: "profissionais/leticia-fregona", areas: ["nutricao"],
  },
  {
    slug: "marly-luiza-pereira", legacyKey: "Marly-Luiza-Pereira", name: "Marly Luiza Pereira",
    role: "Acupunturista e enfermeira de saúde integrativa",
    headline: "Acupuntura, ayurveda, medicina tradicional chinesa (MTC), seitai, moxa, ventosa e gua sha.",
    bio: [
      "A ozonioterapia promove regeneração das células, estimula a circulação sanguínea, elimina bactérias e fungos e alivia dores diversas. Enfermeira habilitada pela ABOZ.",
    ],
    formacao: [
      "Enfermeira de Saúde Integrativa (CRTO-SATOSP)",
      "Medicina Tradicional Chinesa e IHM (Ayurveda)",
      "Terapias orientais",
      "Ozonioterapia (ABO) e ozoniopuntura (EBMC)",
      "Terapia neural",
    ],
    phone: "(11) 98874-5969", whatsapp: "5511988745969",
    image: "profissionais/marly-luiza-pereira", areas: ["integrativa"],
  },
  {
    slug: "nayara-augusti", legacyKey: "Nayara-Augusti", name: "Nayara Augusti",
    role: "Médica psiquiatra e integrativa", registro: "CRM 191320",
    headline: "Especialista em psiquiatria dinâmica e medicina integrativa, com técnicas de florais, auriculoterapia e aromaterapia, entre outras.",
    bio: ["Médica graduada pela Universidade Santo Amaro (UNISA-SP) em 2017."],
    formacao: [
      "Residência médica em Psiquiatria no Hospital Ouro Verde (Campinas)",
      "Médica plantonista na Clínica Vivência Psiquiatria Dinâmica — Campinas, SP (2020–2021)",
      "Plantonista no Hospital Municipal 21 de Junho e em UBS de São Paulo",
      "Métodos integrativos com florais, aromaterapia e auriculoterapia",
      "Médica da Família",
    ],
    phone: "(11) 97226-4339", whatsapp: "5511972264339",
    image: "profissionais/nayara-augusti", areas: ["integrativa"],
  },
  {
    slug: "thais-de-lima-e-silva", legacyKey: "Thais-de-Lima-e-Silva", name: "Thaís de Lima e Silva",
    role: "Psicóloga clínica",
    headline: "Especializada no atendimento de crianças e adolescentes, pós-graduada em psicologia fenomenológica e pesquisadora das interações entre arte e clínica. Atende adultos, crianças e adolescentes.",
    bio: ["Pesquisa os diálogos entre arte e atuação clínica."],
    formacao: [
      "Psicologia — PUC-SP",
      "Especialização em atendimento de crianças e adolescentes (IFEN-RJ)",
      "Pós-graduação em Fenomenologia (Instituto Dasein)",
    ],
    email: "thaisdelima.psico@gmail.com", phone: "(11) 94202-4747", whatsapp: "5511942024747",
    image: "profissionais/thais-de-lima-e-silva", areas: ["psicologia"],
  },
  {
    slug: "simone-simeeji", legacyKey: "Simone-Simeeji", name: "Simone Simeeji",
    role: "Psicanalista e coach",
    headline: "Psicanalista da Rede CEP, com atendimento online e presencial. Como coach, usa uma técnica mais objetiva para orientar o desenvolvimento, sempre considerando os desejos pessoais e as aptidões de cada pessoa.",
    bio: [
      "Formada em Ciências Sociais e em Comunicação Social (Publicidade e Propaganda), graduada pela ESPM em Marketing, com mais de 35 anos de atuação em empresas multinacionais nas áreas comercial e de comunicação corporativa. Coach em desenvolvimento de carreira.",
      "Psicanalista pelo Centro de Estudos Psicanalíticos (CEP).",
    ],
    modalidade: "Online e presencial",
    email: "simonesimeeji@gmail.com", phone: "(11) 96848-8828", whatsapp: "5511968488828",
    image: "profissionais/simone-simeeji", areas: ["psicanalise", "desenvolvimento"],
  },
  {
    slug: "jade-mendes", legacyKey: "JADE-MENDES", name: "Jade Mendes",
    role: "Nutricionista especialista em nutrição vegana",
    headline: "Nutricionista (UNIP-SP), especialista em nutrição e medicina vegetariana e vegana e em nutrigenômica.",
    bio: [
      "Atua de forma sistêmica, com técnicas milenares de equilíbrio da saúde física, mental, emocional e espiritual. Trabalha com nutrição humanizada, transição alimentar, saúde, bem-estar e estética.",
    ],
    phone: "(11) 94019-7473", whatsapp: "5511940197473",
    image: "profissionais/jade-mendes", areas: ["nutricao"],
  },
  {
    slug: "carolina-kawauchi", legacyKey: "Carolina-Kawauchi", name: "Carolina Kawauchi",
    role: "Psicóloga clínica, terapeuta junguiana e arteterapeuta",
    headline: "Psicóloga (Mackenzie), pós-graduada em Arteterapia Analítica (FMU).",
    bio: [
      "Atua com psicologia analítica junguiana.",
      "Media grupo terapêutico com o livro “Mulheres que correm com os lobos”, um estudo do feminino e da temática de identidade.",
    ],
    instagram: "psicarolinakawauchi", phone: "(11) 99122-1820", whatsapp: "5511991221820",
    image: "profissionais/carolina-kawauchi", areas: ["psicologia", "desenvolvimento"],
  },
  {
    slug: "priscila-karen-s-costa", legacyKey: "PRISCILA-KAREN-S.-COSTA", name: "Priscila Karen S. Costa",
    role: "Psicóloga clínica e psicanalista",
    headline: "“Cuidar da saúde mental é um ato de coragem e autocuidado.”",
    bio: [
      "Formada pela UNISA (2017), com experiência na área escolar e na saúde pública, atuando em UBS. Usa abordagem psicanalítica com foco em auxiliar adolescentes e mulheres a lidar com ansiedade, depressão, relacionamentos, conflitos familiares, autoconhecimento e desenvolvimento pessoal.",
    ],
    modalidade: "Online e presencial",
    image: "profissionais/priscila-karen-s-costa", areas: ["psicologia", "psicanalise"],
  },
  {
    slug: "silvia-goncalves-de-almeida", legacyKey: "Silvia-Goncalves-de-Almeida", name: "Silvia Gonçalves de Almeida",
    role: "Psicanalista, doutora em Psicologia Social", registro: "ABRAPSI 50104",
    headline: "Psicanalista especializada no atendimento de mulheres, adolescentes, crianças e idosos.",
    bio: [
      "Doutora em Psicologia Social, mestre em Educação e pedagoga, com mais de vinte anos de experiência como docente no ensino superior, nas áreas de educação, psicologia e neurociência.",
      "Psicanalista associada da ABRAPSI, atende mulheres adolescentes, adultas e idosas.",
    ],
    phone: "(11) 99464-5232", whatsapp: "5511994645232",
    image: "profissionais/silvia-goncalves-de-almeida", areas: ["psicanalise"],
  },
  {
    slug: "lucia-singolo", legacyKey: "Lucia-Singolo", name: "Lucia Singolo",
    role: "Consultora em gestão e finanças e facilitadora de constelações sistêmicas organizacionais",
    headline: "Facilitadora em constelações organizacionais e sistêmicas pelo Infosyon (Alemanha). Economista, MBA ISA (França).",
    bio: [
      "Por meio de teorias como a da Constelação Familiar de Bert Hellinger e outras abordagens sistêmicas, você descobrirá os nós da sua vida profissional e financeira.",
    ],
    image: "profissionais/lucia-singolo", areas: ["desenvolvimento"],
  },
  {
    slug: "humberto-ramos", legacyKey: "Humberto-Ramos", name: "Humberto Ramos",
    role: "Farmacêutico, analista transpessoal reichiano, terapeuta integrativo e naturopata",
    headline: "Farmacêutico pela UNISA-SP, mestre em Reiki, analista psicossomático com base em Reich, terapeuta transpessoal e bioenergético, naturopata e fitoterapeuta. Hoje reside na Holanda.",
    bio: [
      "Farmacêutico formado pela Universidade de Santo Amaro, mestre Reiki pelo sistema Gendai Reiki Ho (linhagem de Hiroshi Doi/Giordano Trazzi) e analista psicossomático de base reichiana e transpessoal. Atua como terapeuta bioenergético, reunindo conhecimentos das ciências da mente e da farmácia — incluindo naturopatia, fitoterapia e homeopatia — para o cuidado do ser humano de forma integrada, associando a ciência em favor da saúde humana.",
    ],
    phone: "(11) 99195-5478", whatsapp: "5511991955478",
    image: "profissionais/humberto-ramos", areas: ["integrativa"],
  },
  {
    slug: "cicera-iva-pereira", legacyKey: "Cicera-IVA-Pereira", name: "Cícera IVA Pereira",
    role: "Psicóloga e psicanalista lacaniana", registro: "CRP 06/152538",
    headline: "Psicóloga com base em psicanálise de orientação lacaniana. Desvende seu potencial, supere desafios e construa uma vida com mais significado.",
    bio: [
      "Com uma trajetória sólida de mais de 15 anos, é psicóloga e analista de desenvolvimento humano e organizacional, dedicada a guiar pessoas e empresas rumo ao crescimento e ao bem-estar.",
      "Especialista em Psicanálise & Saúde pelo Instituto Israelita de Ensino e Pesquisa Albert Einstein; cursa mestrado em Ciências da Saúde pela Fundação Antônio Prudente / A.C. Camargo Cancer Center.",
    ],
    image: "profissionais/cicera-iva-pereira", areas: ["psicologia", "psicanalise"],
  },
  {
    slug: "mayara-zuza-vieira", legacyKey: "Mayara-Zuza-Vieira", name: "Mayara Zuza Vieira",
    role: "Psicóloga",
    headline: "Psicóloga diplomada em 2015 pelo Centro Universitário das Faculdades Metropolitanas Unidas (FMU-SP).",
    bio: [
      "Atua em psicologia clínica com adolescentes, adultos, idosos e casais. Também desenvolve consultoria em psicologia organizacional e processos seletivos voltados para a esfera escolar e universitária.",
      "Sua trajetória profissional foi, em grande parte, voltada para a área da saúde, mental e física, em âmbito clínico e corporativo.",
    ],
    phone: "(11) 99741-6804", whatsapp: "5511997416804",
    image: "profissionais/mayara-zuza-vieira", areas: ["psicologia"],
  },
  {
    slug: "lucelia-santos", legacyKey: "Lucelia-Santos", name: "Lucélia Santos",
    role: "Psicóloga, terapeuta sistêmica e hipnoterapeuta",
    headline: "Facilitadora de constelação familiar e empresarial, thetahealing e terapia multidimensional.",
    bio: [
      "Tem experiência em vivências individuais e em grupo com constelações familiares, técnica desenvolvida por Bert Hellinger que tem revolucionado a visão sobre as relações familiares e empresariais.",
    ],
    formacao: ["Instituto Mauro Bueno", "Instituto Marusa Constelações", "Thetahealing Brasil"],
    phone: "(11) 93481-2880", whatsapp: "5511934812880",
    image: "profissionais/lucelia-santos", areas: ["psicologia", "desenvolvimento"],
  },
  {
    slug: "larissa-menegon", legacyKey: "Larissa-Menegon", name: "Larissa Menegon",
    role: "Psicanalista e psicóloga",
    headline: "Psicanalista graduada em Psicologia, com especialização em atendimento de crianças e adolescentes pela SBP/SP.",
    bio: [],
    phone: "(11) 99606-9243", whatsapp: "5511996069243",
    image: "profissionais/larissa-menegon", areas: ["psicologia", "psicanalise"],
  },
  {
    slug: "neide-zamboni", legacyKey: "Neide-Zamboni", name: "Neide Zamboni",
    role: "Arte-educadora",
    headline: "Especializada em dinâmicas de grupo. Gestora do Lananê Eventos, que organiza reuniões temáticas expressivas por meio de múltiplas linguagens artísticas.",
    bio: [
      "Lananê! Arte, vida e dinâmicas de grupo: a arte e suas múltiplas linguagens. Reuniões no Espaço Vital ZethA, em São Paulo, e vivências expressivas em Itupeva e Ubatuba, com acantonamento, turismo rural e praia.",
    ],
    phone: "(11) 97318-7272", whatsapp: "5511973187272",
    image: "profissionais/neide-zamboni", areas: ["desenvolvimento"],
  },
  {
    slug: "shirley-yamada", legacyKey: "SHIRLEY-YAMADA", name: "Shirley Yamada",
    role: "Esteticista",
    headline: "Especialista em limpeza e estética facial, com limpeza de pele pelo moderno sistema de sucção, praticamente indolor.",
    bio: ["Experiência em instituto multinacional no Brasil. Morou muitos anos no Japão."],
    phone: "(11) 99338-9742", whatsapp: "5511993389742",
    image: "profissionais/shirley-yamada", areas: ["desenvolvimento"],
  },
];

/* ------------------------------------------------------------------ */
/* Serviços                                                            */
/* ------------------------------------------------------------------ */

const AGENDAR = (extra = "") =>
  `Pelo WhatsApp do Espaço Vital ZethA, (11) 97318-7272${extra}. O atendimento acontece na Rua Alexandre Dumas, 1268, cj. 126, zona sul de São Paulo.`;

export const SERVICOS: Servico[] = [
  {
    slug: "consulta-homeopatica", legacyKey: "Consulta-Homeopatica", title: "Consulta Homeopática",
    seoTitle: "Consulta homeopática em São Paulo",
    description: "Consulta homeopática na zona sul de São Paulo: tratamento que foca na saúde integral do indivíduo e no equilíbrio da energia vital. Agende pelo WhatsApp.",
    image: "servicos/consulta-homeopatica",
    capsule: "A homeopatia é uma ciência terapêutica que foca na saúde integral do indivíduo, e não na doença. Trabalha com o conceito de cura pelo semelhante para estimular o organismo a restabelecer o equilíbrio da energia vital.",
    body: [
      "A homeopatia é uma ciência terapêutica que foca na saúde integral do indivíduo e não na doença. Por meio de medicamentos homeopáticos, estimula o organismo a restabelecer a saúde.",
      "Essa ciência é utilizada para restabelecer o equilíbrio da energia vital e tratar uma infinidade de condições físicas e mentais. Diferente da alopatia, o tratamento homeopático foca no paciente e trabalha com o conceito de cura pelo semelhante — semelhante ao conceito das vacinas, que fornecem o estímulo de que o organismo precisa para processar o fortalecimento e a autocura.",
    ],
    closing: ["Para marcar sua consulta homeopática, ligue ou chame no WhatsApp (11) 99236-5702."],
    profissionais: ["deise-zamboni"],
    faq: [
      { q: "Qual a diferença entre homeopatia e alopatia?", a: "Diferente da alopatia, o tratamento homeopático foca no paciente como um todo, e não apenas na doença, e trabalha com o conceito de cura pelo semelhante." },
      { q: "Quem faz a consulta homeopática no Espaço Vital ZethA?", a: "Deise Zamboni, psicanalista e terapeuta homeopata formada pelo Instituto Hahnemann (ITH/BH), mestre em Ciências pela USP." },
      { q: "Como agendar a consulta homeopática?", a: AGENDAR(" ou diretamente com Deise Zamboni pelo (11) 99236-5702") },
    ],
  },
  {
    slug: "consulta-psicanalitica", legacyKey: "Consulta-Psicanalitica", title: "Consulta Psicanalítica",
    seoTitle: "Psicanálise e psicanalistas em São Paulo",
    description: "Consulta psicanalítica na zona sul de São Paulo, presencial ou online: autoconhecimento e escuta do inconsciente para reduzir angústias. Conheça os psicanalistas.",
    image: "servicos/consulta-psicanalitica",
    capsule: "A psicanálise é uma abordagem terapêutica que trabalha profundamente o autoconhecimento e a subjetividade de cada ser humano. Ao escutar a linguagem do inconsciente, ajuda o paciente a reduzir suas angústias e a tornar sua jornada mais leve.",
    body: [
      "A psicanálise é uma abordagem terapêutica que trabalha profundamente o autoconhecimento e a subjetividade de cada ser humano. Por meio de alguns mecanismos, podemos escutar a linguagem do inconsciente e, dessa forma, auxiliar o paciente a reduzir suas angústias, tornando a sua jornada evolutiva mais prazerosa.",
      "No Espaço Vital ZethA você encontra psicanalistas de diferentes formações — Rede CEP, orientação lacaniana, SBP/SP e ABRAPSI — com atendimento para crianças, adolescentes, adultos e idosos.",
    ],
    profissionais: ["deise-zamboni", "simone-simeeji", "priscila-karen-s-costa", "silvia-goncalves-de-almeida", "cicera-iva-pereira", "larissa-menegon"],
    faq: [
      { q: "O que se trabalha na psicanálise?", a: "O autoconhecimento e a subjetividade de cada pessoa. A escuta da linguagem do inconsciente ajuda a reduzir angústias e a compreender repetições que bloqueiam o bem-estar." },
      { q: "Há consulta psicanalítica online?", a: "Sim. As psicanalistas Simone Simeeji e Priscila Karen S. Costa atendem online e presencialmente." },
      { q: "A psicanálise atende crianças e adolescentes?", a: "Sim. Larissa Menegon é especializada no atendimento de crianças e adolescentes pela SBP/SP, e Silvia Gonçalves de Almeida atende mulheres, adolescentes, crianças e idosos." },
      { q: "Como agendar?", a: AGENDAR(" ou diretamente com o psicanalista escolhido") },
    ],
  },
  {
    slug: "consulta-psicologica", legacyKey: "Consulta-Psicologica", title: "Consulta Psicológica",
    seoTitle: "Psicóloga na zona sul de São Paulo",
    description: "Psicólogas na zona sul de São Paulo para crianças, adolescentes, adultos, idosos e casais. Abordagens junguiana, fenomenológica, psicanalítica e sistêmica.",
    image: "servicos/consulta-psicologica",
    capsule: "A psicologia é a ciência que trata dos estados e processos mentais, do comportamento do ser humano e de suas interações com o ambiente físico e social. No Espaço Vital ZethA, psicólogas de diferentes abordagens atendem crianças, adolescentes, adultos, idosos e casais.",
    body: [
      "A psicologia é considerada a ciência que trata dos estados e processos mentais, do comportamento do ser humano e de suas interações com um ambiente físico e social.",
      "Nossa equipe reúne psicólogas com abordagens complementares: psicologia analítica junguiana e arteterapia, psicologia fenomenológica, psicanálise de orientação lacaniana e terapia sistêmica — para que você encontre a escuta que faz sentido para o seu momento.",
    ],
    profissionais: ["thais-de-lima-e-silva", "carolina-kawauchi", "priscila-karen-s-costa", "cicera-iva-pereira", "mayara-zuza-vieira", "lucelia-santos", "larissa-menegon"],
    faq: [
      { q: "Quem pode fazer acompanhamento psicológico no Espaço Vital ZethA?", a: "Crianças, adolescentes, adultos, idosos e casais. Thaís de Lima e Silva é especializada em crianças e adolescentes; Mayara Zuza Vieira atende adolescentes, adultos, idosos e casais." },
      { q: "Quais abordagens estão disponíveis?", a: "Psicologia analítica junguiana e arteterapia, psicologia fenomenológica, psicanálise (incluindo orientação lacaniana) e terapia sistêmica com constelações familiares." },
      { q: "Há atendimento online?", a: "Sim, com Priscila Karen S. Costa, que atende online e presencialmente." },
      { q: "Como agendar?", a: AGENDAR(" ou diretamente com a psicóloga escolhida") },
    ],
  },
  {
    slug: "psicopedagogia", legacyKey: "Psicopedagogia", title: "Psicopedagogia",
    seoTitle: "Psicopedagogia em São Paulo",
    description: "Psicopedagogia na zona sul de São Paulo: entenda seu estilo de aprendizagem, supere dificuldades escolares e potencialize o desempenho no estudo e no trabalho.",
    image: "servicos/psicopedagogia",
    capsule: "A psicopedagogia ajuda as pessoas a entender o próprio estilo e processo de aprendizagem e oferece ferramentas para potencializá-lo — de crianças com dificuldades escolares a pessoas com altas habilidades e idosos.",
    body: [
      "A psicopedagogia ajuda as pessoas a entenderem o próprio estilo e processo de aprendizagem, bem como ferramentas para potencializá-lo.",
      "Existem mecanismos para melhorar o desempenho acadêmico ou no trabalho, corrigir lacunas da escolarização inicial e superar dificuldades de aprendizado. A intervenção psicopedagógica é indicada também para pessoas com altas habilidades — ou seja, superdotadas — e até para idosos.",
    ],
    profissionais: [],
    faq: [
      { q: "Para quem a psicopedagogia é indicada?", a: "Para quem tem dificuldades de aprendizado ou lacunas da escolarização inicial, para quem quer melhorar o desempenho acadêmico ou no trabalho, para pessoas com altas habilidades (superdotadas) e também para idosos." },
      { q: "O que a psicopedagogia trabalha?", a: "O entendimento do próprio estilo e processo de aprendizagem e as ferramentas para potencializá-lo." },
      { q: "Como agendar?", a: AGENDAR(" — a equipe indica o profissional disponível") },
    ],
  },
  {
    slug: "nutricao-clinica", legacyKey: "Nutricao-Clinica", title: "Nutrição Clínica",
    seoTitle: "Nutricionista na zona sul de São Paulo",
    description: "Nutrição clínica em São Paulo: avaliação completa, plano alimentar personalizado e acompanhamento para emagrecimento, doenças crônicas e saúde intestinal.",
    image: "servicos/nutricao-clinica",
    capsule: "O atendimento nutricional é um processo individualizado que avalia, orienta e acompanha o paciente em todas as etapas relacionadas à alimentação e à saúde, resultando em um plano alimentar personalizado para as necessidades, o estilo de vida e os objetivos de cada pessoa.",
    body: [
      "O atendimento nutricional é um processo individualizado que tem como objetivo avaliar, orientar e acompanhar o paciente em todas as etapas relacionadas à sua alimentação e saúde.",
    ],
    list: {
      intro: "Durante a consulta, o nutricionista realiza uma avaliação completa, que inclui:",
      items: [
        "Histórico clínico e alimentar",
        "Hábitos de vida, rotina, preferências e alergias ou intolerâncias alimentares",
        "Composição corporal e parâmetros antropométricos",
        "Solicitação e análise de exames laboratoriais",
        "Quando necessário, uso de suplementos nutricionais e vitaminas individualizadas",
      ],
    },
    closing: [
      "Com base nessa avaliação, é elaborado um plano alimentar personalizado, adequado às necessidades nutricionais, ao estilo de vida e aos objetivos de cada paciente.",
      "Mais do que um plano alimentar, o acompanhamento nutricional tem como foco promover saúde, prevenir doenças e contribuir para o manejo de condições crônicas, como diabetes, obesidade, hipertensão e outros distúrbios metabólicos. Em casos de alterações gastrointestinais, a intervenção nutricional torna-se essencial para restaurar o equilíbrio e o bom funcionamento do trato digestivo.",
      "E, claro, conquistar seus objetivos e se sentir bem com o próprio corpo também faz parte desse processo. A qualidade de vida e a longevidade são pilares fundamentais do atendimento nutricional, guiando cada decisão e orientação dentro do processo de cuidado.",
    ],
    profissionais: ["leticia-fregona", "jade-mendes"],
    faq: [
      { q: "O que é avaliado na consulta de nutrição?", a: "Histórico clínico e alimentar, hábitos de vida, rotina, preferências, alergias e intolerâncias, composição corporal, exames laboratoriais e, quando necessário, suplementação individualizada." },
      { q: "A nutrição clínica ajuda em doenças crônicas?", a: "O acompanhamento contribui para o manejo de condições como diabetes, obesidade, hipertensão e outros distúrbios metabólicos, além de alterações gastrointestinais." },
      { q: "Há nutricionista especializada em alimentação vegana?", a: "Sim. Jade Mendes é especialista em nutrição e medicina vegetariana e vegana e em nutrigenômica." },
      { q: "Como agendar?", a: AGENDAR(" ou diretamente com Letícia Fregona ou Jade Mendes") },
    ],
  },
  {
    slug: "terapias-orientais", legacyKey: "Terapias-Orientais", title: "Terapias Orientais",
    seoTitle: "Acupuntura e terapias orientais em São Paulo",
    description: "Acupuntura, moxa, ventosa, ozonioterapia, ayurveda e seitai na zona sul de São Paulo, para equilíbrio físico, mental e energético. Atendimento com Marly Luiza Pereira.",
    image: "servicos/terapias-orientais",
    capsule: "As terapias orientais reúnem técnicas como acupuntura, moxa, ventosa, ozonioterapia, ayurveda e seitai, que promovem equilíbrio físico, mental e energético e ajudam a restabelecer a saúde de forma integrativa.",
    body: [
      "Técnicas de acupuntura, moxa, ventosa, ozonioterapia, ayurveda e seitai que promovem um equilíbrio físico, mental e energético, restabelecendo sua saúde de forma integrativa.",
      "No Espaço Vital ZethA, as terapias orientais são conduzidas por Marly Luiza Pereira, enfermeira de saúde integrativa com formação em medicina tradicional chinesa, ayurveda e ozonioterapia.",
    ],
    profissionais: ["marly-luiza-pereira"],
    faq: [
      { q: "Quais técnicas de terapia oriental são oferecidas?", a: "Acupuntura, moxa, ventosa, gua sha, ozonioterapia e ozoniopuntura, ayurveda, seitai e terapia neural." },
      { q: "Quem conduz as terapias orientais?", a: "Marly Luiza Pereira, acupunturista e enfermeira de saúde integrativa (CRTO-SATOSP), com formação em MTC, ayurveda (IHM) e ozonioterapia (ABO)." },
      { q: "Como agendar?", a: AGENDAR(" ou diretamente com Marly pelo (11) 98874-5969") },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Artigos                                                             */
/* ------------------------------------------------------------------ */

export const ARTIGOS: Artigo[] = [
  {
    slug: "a-fitoterapia-e-os-profissionais-de-saude", legacyKey: "A-Fitoterapia-e-os-Profissionais-de-Saude",
    title: "A fitoterapia e os profissionais de saúde",
    description: "Por que ainda há resistência dos profissionais de saúde à fitoterapia no Brasil, o que dizem as pesquisas e a importância da capacitação e do uso racional.",
    author: "Ricardo Tabach",
    authorBio: "Professor doutor em plantas medicinais, pesquisador científico do CEBRID e coordenador do Planfavi.",
    date: "2023-04-12", image: "artigos/a-fitoterapia-e-os-profissionais-de-saude",
    body: [
      { type: "p", html: "Com o reconhecimento do uso de fitoterápicos com finalidade profilática e curativa pela Organização Mundial da Saúde (OMS), o Brasil iniciou um processo de validação dessa prática. A Política Nacional de Práticas Integrativas e Complementares (PNPIC) e a Política Nacional de Plantas Medicinais e Fitoterápicos (PNPMF) foram implantadas em 2006; elas contemplam diretrizes, ações e responsabilidades nas três esferas de governo para a oferta de serviços e produtos, culminando na criação do Programa Nacional de Plantas Medicinais e Fitoterápicos, em 2009." },
      { type: "p", html: "Nesse contexto, o mercado de fitoterápicos no Brasil vem apresentando um crescimento significativo nos últimos anos, impulsionado não só pela maior aceitação desses produtos pela população em geral, como também pela sua incorporação e disponibilização nos sistemas públicos de saúde — como é o caso, entre outros, da valeriana e da espinheira-santa. Contudo, ainda encontramos uma grande resistência dos profissionais de saúde em relação à eficácia e à segurança dos fitoterápicos, fazendo com que continuem priorizando a prescrição de medicamentos alopáticos." },
      { type: "p", html: "Os motivos para isso são variados e têm sido objeto de vários estudos. Uma pesquisa realizada em 2022 com 156 profissionais de saúde no município de Rondonópolis (MT) — incluindo enfermeiros, médicos, odontólogos, farmacêuticos, psicólogos, técnicos em enfermagem e agentes comunitários de saúde, entre outros — revelou que:" },
      { type: "ul", items: [
        "58% dos entrevistados não souberam explicar a diferença entre fitoterápicos e plantas medicinais;",
        "52% não sabiam realizar orientações nem citar o nome de medicamentos provenientes das plantas;",
        "88% não fizeram curso ou disciplina na área — no entanto, 86% manifestaram interesse em se qualificar no assunto;",
        "dentre os profissionais prescritores, 72,1% afirmaram prescrever raramente ou não prescrever a fitoterapia em sua prática profissional.",
      ] },
      { type: "p", html: "Há uma grande lacuna no conhecimento, por parte dos profissionais de saúde, a respeito dos efeitos terapêuticos dos fitoterápicos. O desconhecimento e a falta de preparo e capacitação dificultam a adoção desses produtos como recurso terapêutico na rede pública de saúde, fazendo com que os profissionais da área, em sua maioria, deixem de prescrever, recomendar e/ou orientar o uso dessas práticas em suas atividades profissionais." },
      { type: "p", html: "Dessa forma, faz-se necessária a implantação e a implementação de programas de capacitação por meio de cursos, palestras ou até mesmo da introdução da disciplina de fitoterapia na grade curricular de todos os cursos da área da saúde, com a finalidade de auxiliar e orientar o uso dessa prática como uma importante opção terapêutica disponível para a população." },
      { type: "quote", html: "Outro aspecto digno de nota está relacionado com a necessidade de uma ampla campanha de divulgação e conscientização da população para o uso racional e seguro dos medicamentos, mesmo aqueles de “origem natural”, pois a crença de que o que vem da terra não faz mal ainda se encontra enraizada na cultura popular." },
    ],
    sources: [
      { label: "Ministério da Saúde — Política Nacional de Práticas Integrativas e Complementares (PNPIC)", url: "https://www.gov.br/saude/pt-br/composicao/saps/pics" },
    ],
  },
  {
    slug: "homeopatia-e-outras-terapeuticas-energeticas", legacyKey: "----Homeopatia-e-outras-Terapeuticas-Energeticas",
    title: "Homeopatia e outras terapêuticas energéticas",
    description: "Como homeopatia, acupuntura e reflexologia entendem a dimensão energética do corpo, as leis de cura de Hering e o reconhecimento das práticas integrativas no SUS.",
    author: "Deise Zamboni", authorSlug: "deise-zamboni",
    authorBio: "Cientista, psicanalista, espiritualista e aprendiz da arte de cura.",
    date: "2022-06-21", image: "artigos/homeopatia-e-outras-terapeuticas-energeticas",
    body: [
      { type: "p", html: "Considerando-se que os corpos são formados de sistemas, órgãos, tecidos, células, moléculas e, finalmente, átomos, tem-se que a medicina convencional fixa a sua atenção no que é mais material; já as práticas energéticas baseiam-se em algo muito menos ponderável, como os átomos e suas informações energéticas." },
      { type: "p", html: "Práticas como a homeopatia, a acupuntura e a reflexologia — essas últimas milenares — já entendiam a dimensão energética e, de forma efetiva, conseguiam restabelecer o equilíbrio orgânico e a homeostase." },
      { type: "p", html: "Mesmo quando os conceitos de energia e informação ainda eram incipientes, as medicinas ancestrais, de uma forma bastante empírica e com sabedoria popular, entendiam que a cura se processava, mesmo sem conceitos precisos para explicá-la." },
      { type: "p", html: "Com o desenvolvimento da química e, sobretudo, da física, explicando os processos de informação por meio de quanta energéticos, hoje caminhamos para a comprovação científica dessas práticas ancestrais de restabelecimento da saúde." },
      { type: "p", html: "Felizmente, a OMS já ratifica essas medicinas energéticas e sua importância na saúde humana e, pela Portaria nº 971, de 3 de maio de 2006, o Brasil aprovou a Política Nacional de Práticas Integrativas e Complementares (PNPIC) no Sistema Único de Saúde (SUS)." },
      { type: "p", html: "Hering foi um médico discípulo de Hahnemann (o pai da homeopatia) que decidiu observar quais são os caminhos para o restabelecimento integral da energia vital do indivíduo e, dessa forma, da cura, descobrindo os seguintes princípios:" },
      { type: "ul", items: [
        "A cura ocorre de dentro para fora, ou seja, dos órgãos mais internos para os mais externos, como a pele.",
        "A cura ocorre de cima para baixo, em um movimento descendente.",
        "A cura ocorre dos órgãos mais importantes para os menos importantes, ou seja, dos órgãos internos e mais vitais para os mais externos e menos vitais, como estômago, intestino e pele.",
      ] },
      { type: "p", html: "Portanto, segundo Hering, a homeopatia é uma medicina energética que favorece o organismo — de seres humanos, animais ou até vegetais — a drenar as toxinas, promover uma exoneração e, consequentemente, melhorar os processos metabólicos." },
      { type: "quote", html: "Vamos dar uma chance ao organismo com a homeopatia!" },
    ],
    sources: [
      { label: "Ministério da Saúde — Práticas Integrativas e Complementares em Saúde (PICS)", url: "https://www.gov.br/saude/pt-br/composicao/saps/pics" },
    ],
  },
  {
    slug: "ansiedade-e-polaridade", legacyKey: "Ansiedade-e-Polaridade",
    title: "Ansiedade e polaridade",
    description: "Uma reflexão sobre como as polarizações do dia a dia geram angústia e ansiedade, e como a compaixão e a contemplação nos ajudam a voltar ao equilíbrio.",
    author: "Deise Zamboni", authorSlug: "deise-zamboni",
    authorBio: "Mestre em Ciências (Química — USP-SP), psicanalista (CEP-SP) e terapeuta homeopata (Homeobrás-MG).",
    date: "2022-06-07", image: "artigos/ansiedade-e-polaridade",
    body: [
      { type: "p", html: "Vivemos em um mundo de dualidades: tudo tem dois lados, dois polos, como os polos positivo e negativo de uma pilha, que, quando em equilíbrio, fazem o fluxo de energia fluir." },
      { type: "p", html: "A dualidade é uma realidade neste mundo. Entretanto, é necessário prestarmos atenção para não sermos “capturados” por um dos lados." },
      { type: "p", html: "A doença é descrita em várias linhas terapêuticas como a polarização, ou paralisação, do fluxo energético em um órgão ou sistema orgânico. Assim, na acupuntura, por exemplo, fazemos fluir esse fluxo estagnado e polarizado de energia a fim de equilibrar a saúde." },
      { type: "p", html: "Nas terapêuticas psíquicas, procuramos analisar onde se encontra essa estagnação mental, essa polarização, que cria repetições que, em última instância, acabam gerando angústias e bloqueando o fluxo do bem-estar e da paz de um indivíduo." },
      { type: "p", html: "Mas a sociedade atual parece não entender o fluxo da natureza, convocando-nos incessantemente a “tomar partido”: esquerda/direita, natural/sintético, branco/preto, homem/mulher, bom/mau, rico/pobre… Enfim, parece que “pertencer” a algum lado nos traz proteção e identidade, mas, na verdade, nos escraviza, gerando angústias, obrigações e ansiedade." },
      { type: "p", html: "Nos processos meditativos, procuramos nos desapegar dessas polarizações, numa contemplação sem julgamentos. Parece que, para o homem moderno conseguir fazer isso, é necessária muita prática, treino e técnicas variadas que funcionam dentro da subjetividade de cada um; mas, no fundo, o que essas técnicas nos ensinam é voltar à nossa essência, à nossa humanidade una, contemplativa e grata — condição que hoje encontramos apenas em algumas crianças e nos povos de cultura ancestral, como indígenas, aborígenes e ascetas." },
      { type: "p", html: "Se dividirmos os males da vida em duas categorias — os que a humanidade não pode evitar e os que nós mesmos provocamos, por nossos excessos, teimosia, egoísmo ou polarizações —, veremos que a segunda causa é muito mais frequente. Torna-se, pois, evidente que somos os autores da maioria das nossas aflições e que poderíamos ser mais felizes se agíssemos com mais sabedoria e prudência." },
      { type: "p", html: "Se não ultrapassássemos os limites do necessário na satisfação de nossas exigências vitais, não sofreríamos tanto de ansiedade e de tantas outras doenças provocadas pelos excessos e pela falta de observação e respeito ao nosso limite pessoal." },
      { type: "quote", html: "Aumentar a compaixão para ter equilíbrio emocional: essa proposta nos aponta um retorno à nossa humanidade. Compaixão por si mesmo, pelo próximo, pelo planeta e, principalmente, pelas leis da natureza. Talvez isso nos conecte à essência e nos faça transcender as polaridades." },
    ],
  },
  {
    slug: "a-doenca-e-a-cura", legacyKey: "A-Doenca-e-a-Cura",
    title: "A doença e a cura",
    description: "Uma fábula sobre o Paciente, a Doença, o Remédio, a Cura e o Desejo — e por que escutar o próprio coração é parte do caminho para a saúde.",
    author: "Neide Zamboni", authorSlug: "neide-zamboni",
    authorBio: "Arte-educadora, alérgica a medicamentos, entusiasta do desenvolvimento do bom humor.",
    date: "2021-02-01", image: "artigos/a-doenca-e-a-cura",
    body: [
      { type: "p", html: "Vamos conhecer o primeiro personagem desta história: <strong>o Paciente</strong>. Coitado! Todo debilitado, sem forças nem para levantar do leito do hospital." },
      { type: "p", html: "O segundo personagem é <strong>a Doença</strong>. Forte, perigosa, ameaçadora! O terceiro é <strong>o Remédio</strong>. Autoconfiante, dono da razão. O quarto é <strong>a Cura</strong>. Sábia, perseverante, esperançosa. O quinto é <strong>o Desejo</strong>. Incansável, obstinado, corajoso." },
      { type: "p", html: "Nossa história se passa em um leito de hospital. O Paciente, desanimado, olha para o teto sem ter o que fazer. Nesse momento entra a Doença. Olha para ele e fica satisfeita com o que vê: realmente, ele está bem mal. Enquanto ela fica por perto, espreitando o ambiente, entra o Remédio. Olha para o Paciente e aconselha: para o estômago, sal de frutas; para a dor no pé, anti-inflamatório; como ele vai fazer o estômago piorar, mais sal de frutas. Para dormir, um sonífero; para acordar, um estimulante." },
      { type: "p", html: "Nesse momento a Cura entra e fica horrorizada! “Meu Deus, coitado desse homem. Assim vai morrer antes da hora! O tratamento está pior que a doença!” Chega perto do Paciente e pergunta: “Como é que as coisas chegaram a esse ponto?”" },
      { type: "p", html: "O Paciente não tem forças nem para responder quando, de repente, entra no quarto um ser todo iluminado, cheio de vida e entusiasmo. Todos os personagens olham para ele e perguntam quem ele é." },
      { type: "quote", html: "“Eu sou o Desejo! Estou chegando tarde, mas antes tarde do que nunca! Esse senhor que está dodói acreditou no poder dos remédios, acreditou na força da doença e, em vez de acreditar na Cura, preferiu se anestesiar — e o resultado não poderia ser outro. Toda vez que você abandona o seu Desejo, em seu lugar entram o desânimo, o temor do que os outros vão dizer, a falta de coragem.”" },
      { type: "p", html: "“Rapidamente a doença toma conta da situação. É quando chegam os remédios e pioram tudo. Anestesiam em vez de curar. Arrumam o pé e estragam o estômago, arrumam o estômago e estragam o fígado; com o fígado estragado, o mau humor se instala e rapidinho a Morte pode chegar e acabar com tudo de vez!”" },
      { type: "p", html: "Todos os personagens ficam atônitos, menos o Paciente, que olha para a Cura e diz: “O Desejo tem razão! Faz tempo que não escuto meu coração. Faz tempo que só faço aquilo que os outros querem que eu faça. Faz tempo que esqueci de ser feliz, e faz tempo também que todas as dores e fraquezas tomaram conta do meu corpo.”" },
      { type: "p", html: "Logo após ter dito tudo isso, o Paciente olha para o Desejo e pergunta: “Será que ainda dá tempo? Eu quero sarar! Eu quero ser feliz!” O Desejo responde: “É você quem manda! Você tinha me abandonado, mas eu sou teimoso e resolvi te dar mais uma cutucada. Se quiser se curar, procure a Cura!” E a Cura disse: “Se quiser se curar, procure o Desejo!”" },
      { type: "p", html: "A Doença e o Remédio já iam dando palpite quando, movido pelo talvez último impulso de vida, o Paciente acreditou na Cura, deu vida e força aos seus desejos mais lindos e esquecidos — e, com isso, os Remédios e a Doença foram embora!" },
      { type: "quote", html: "Moral da história: realizar seus desejos te faz feliz! Pessoas felizes desenvolvem grande proteção para o seu sistema imunológico. Com um sistema imunológico forte, a doença fica distante." },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Produtos                                                            */
/* ------------------------------------------------------------------ */

export const PRODUTOS: Produto[] = [
  {
    slug: "elixir-harmonizador", legacyKey: "Elixir-Harmonizador", title: "Elixir Harmonizador de Ambiente e Chakras",
    summary: "Fitoterápico elaborado com alfazema, jasmim e cristais de ametista para equilibrar a energia do terceiro e do quarto chakra e harmonizar a energia densa do ambiente.",
    details: ["Spray de 1 litro"], price: 36, image: "produtos/elixir-harmonizador",
  },
  {
    slug: "aromaterapia", legacyKey: "AROMATERAPIA", title: "Aromaterapia",
    summary: "Linha elaborada com óleos essenciais franceses da AZ e também da dōTERRA.",
    details: ["Óleos com selo de pureza dōTERRA e AZ e óleo carreador de semente de uva", "Roll-ons e miniperfumes"],
    image: "produtos/aromaterapia",
  },
  {
    slug: "incensos-indianos", legacyKey: "Incensos-Indianos", title: "Incensos Indianos",
    summary: "Elaborados com minerais que drenam o estresse e óleo essencial que promove uma atmosfera meditativa e de boas energias.",
    details: ["Porta-incensos criativos e práticos"], price: 4, image: "produtos/incensos-indianos",
  },
  {
    slug: "produtos-almazeen", legacyKey: "Produtos-AlmaZeen", title: "Produtos AlmaZeen",
    summary: "Elaborados com sais e ervas terapêuticas segundo técnicas xamânicas.",
    details: ["Embalados lindamente para você presentear"], image: "produtos/produtos-almazeen",
  },
  {
    slug: "oleo-de-massagem", legacyKey: "Oleo-de-massagem", title: "Óleo de Massagem",
    summary: "Fitoterápico trifásico de semente de uva, alecrim e canela.",
    details: ["Unidade de 200 ml"], price: 21, image: "produtos/oleo-de-massagem",
  },
  {
    slug: "sais-de-banho", legacyKey: "Sais-de-Banho", title: "Sais de Banho",
    summary: "Elaborados com cristais minerais terapêuticos, proporcionando um banho perfumado e relaxante.",
    details: ["Embalagens decorativas"], price: 59.9, image: "produtos/sais-de-banho",
  },
];

export const CURSOS: Curso[] = [
  {
    youtubeId: "uEcmKfuDvAM", title: "Arte educação e terapia na ZethA Vital",
    description: "Encontros de arte educação e terapia realizados no Espaço Vital ZethA.",
  },
  {
    youtubeId: "eFXBsbvDSzk", title: "TV Relacionamento: Deise Zamboni — psicanalista e homeopata",
    description: "Entrevista com Deise Zamboni sobre psicanálise e homeopatia.",
  },
];

export const findProfissional = (slug: string) => PROFISSIONAIS.find((p) => p.slug === slug);
export const servicosDe = (profSlug: string) => SERVICOS.filter((s) => s.profissionais.includes(profSlug));
export const artigosDe = (profSlug: string) => ARTIGOS.filter((a) => a.authorSlug === profSlug);
