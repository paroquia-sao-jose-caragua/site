import type { NatalMilestoneData, NatalMilestoneId } from "./types";

function getSaoPauloDateIso(now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);

    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;

    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // fallback
  }
  return now.toISOString().slice(0, 10);
}

/**
 * Seleciona automaticamente o marco litúrgico do Tempo do Natal (America/Sao_Paulo):
 * - 24 a 25/12: Natal do Senhor
 * - 26 a 30/12: Oitava do Natal & Sagrada Família (27/12/2026)
 * - 31/12 a 02/01: Santa Maria, Mãe de Deus (01/01)
 * - 03/01 em diante: Epifania do Senhor
 */
export function getInitialNatalMilestoneId(now = new Date()): NatalMilestoneId {
  const today = getSaoPauloDateIso(now);

  if (today >= "2027-01-03") return 4;
  if (today >= "2026-12-31") return 3;
  if (today >= "2026-12-26") return 2;
  return 1;
}

export const NATAL_MILESTONES: NatalMilestoneData[] = [
  {
    id: 1,
    numberLabel: "01",
    sundayDateIso: "2026-12-25",
    displayDate: "25 de dezembro",
    fullDateLabel: "25 DE DEZEMBRO DE 2026",
    eyebrow: "SOLENIDADE DO NATAL DO SENHOR · 25 DE DEZEMBRO",
    theme: "Natal do Senhor",
    sidebarSubtitle: "O Verbo se fez carne.",
    candleName: "Natal do Senhor",
    candleColor: "purple",
    isPublished: true,
    title: "Hoje nos nasceu o Salvador",
    subtitle: "Solenidade do Natal do Senhor",
    introParagraphs: [
      "Na noite santa de Belém, cumpriu-se a promessa esperada pelos séculos: «O Verbo se fez carne e habitou entre nós» (Jo 1,14). Deus não permaneceu distante; entrou na história humana na fragilidade de uma criança.",
      "O Catecismo da Igreja Católica nos recorda que o Filho de Deus assumiu nossa natureza humana para nos tornar participantes da sua vida divina (cf. CIC 456–460). Na manjedoura, contemplamos a grandeza do amor de Deus.",
    ],
    candleSection: {
      title: "A luz brilhou nas trevas",
      paragraphs: [
        "O profeta Isaías anunciava: «O povo que andava nas trevas viu uma grande luz» (Is 9,1). Em Cristo, a luz verdadeira vem iluminar todo ser humano, dissipando o medo e a solidão.",
        "Diante do presépio, somos convidados a adorar com simplicidade como os pastores, reconhecendo que a verdadeira alegria do Natal nasce do encontro pessoal com Jesus.",
      ],
    },
    gospelSection: {
      title: "O Evangelho do Natal",
      reference: "João 1,1-18",
      quote: "E o Verbo se fez carne e habitou entre nós.",
      reflectionParagraphs: [
        "São João nos conduz ao mistério profundo da Encarnação: Aquele por quem tudo foi feito escolheu nascer pobre, acolhido por Maria e José.",
        "A todos os que o recebem, Ele dá o poder de se tornarem filhos de Deus (Jo 1,12). Acolher Jesus neste Natal é abrir as portas da casa e do coração para a sua graça.",
      ],
    },
    familySection: {
      title: "Como viver o Dia de Natal em família?",
      intro:
        "Que o centro da nossa celebração seja sempre Jesus, presente no meio de nós.",
      suggestions: [
        {
          icon: "home",
          text: "Colocar a imagem do Menino Jesus na manjedoura do presépio e rezar em família.",
        },
        {
          icon: "church",
          text: "Participar com alegria da Santa Missa de Natal.",
        },
        {
          icon: "heart",
          text: "Partilhar um gesto concreto de caridade com quem está sozinho ou necessitado.",
        },
        {
          icon: "users",
          text: "Cultivar a paz, o perdão e a gratidão à mesa em família.",
        },
      ],
    },
    reflectionSection: {
      title: "Para refletir neste Natal",
      questions: [
        "Tenho reservado um espaço silencioso no coração para adorar o Menino Jesus?",
        "De que forma posso levar a luz e a ternura de Cristo à minha família hoje?",
      ],
      prayer:
        "Senhor Jesus, que nascestes em Belém para a nossa salvação, fazei do nosso coração uma manjedoura acolhedora para o vosso amor.",
    },
    nextWeek: {
      targetWeekId: 2,
      title: "A Oitava do Natal & Sagrada Família",
      description:
        "Prolongamos a alegria do Natal por oito dias consecutivos, contemplando a Sagrada Família de Nazaré.",
      buttonLabel: "Ver Oitava & Sagrada Família",
    },
  },
  {
    id: 2,
    numberLabel: "02",
    sundayDateIso: "2026-12-27",
    displayDate: "26 a 30 de dez",
    fullDateLabel: "OITAVA DO NATAL · SAGRADA FAMÍLIA (27/12)",
    eyebrow: "OITAVA DO NATAL · FESTA DA SAGRADA FAMÍLIA",
    theme: "Sagrada Família",
    sidebarSubtitle: "Oitava do Natal (26 a 30/12).",
    candleName: "Sagrada Família",
    candleColor: "purple",
    isPublished: true,
    title: "A santidade na vida cotidiana de Nazaré",
    subtitle: "Oitava do Natal e Festa da Sagrada Família",
    introParagraphs: [
      "A Igreja celebra a Oitava do Natal durante oito dias seguidos como um único grande dia de festa, contemplando o mistério da Encarnação.",
      "No domingo dentro da Oitava (27 de dezembro de 2026), celebramos a Sagrada Família de Jesus, Maria e José — modelo de amor, escuta, paciência e fidelidade a Deus no lar (cf. CIC 533; 1655).",
    ],
    candleSection: {
      title: "Nazaré, escola do Evangelho",
      paragraphs: [
        "Em Nazaré, Jesus crescia em sabedoria, estatura e graça diante de Deus e dos homens (Lc 2,52). A vida oculta da Sagrada Família nos ensina que Deus santifica o trabalho, o cuidado mútuo e os gestos simples de cada dia.",
        "Nossas famílias são chamadas a ser «igrejas domésticas», lugares onde se aprende a rezar, perdoar e servir.",
      ],
    },
    gospelSection: {
      title: "O Evangelho da Sagrada Família",
      reference: "Mateus 2,13-15.19-23",
      quote:
        "Levanta-te, pega o menino e sua mãe e foge para o Egito.",
      reflectionParagraphs: [
        "São José protege com coragem e obediência a vida do Menino Jesus e de Maria diante das dificuldades.",
        "Mesmo nas provações e incertezas, a família que confia na Providência encontra força para caminhar unida.",
      ],
    },
    familySection: {
      title: "Vivendo a Oitava do Natal em casa",
      intro:
        "Aproveite os dias entre o Natal e o Ano Novo para fortalecer os vínculos familiares na fé.",
      suggestions: [
        {
          icon: "prayer",
          text: "Rezar juntos pelo bem-estar, saúde e fé de cada membro da família.",
        },
        {
          icon: "users",
          text: "Visitar ou telefonar para pais, avós e familiares mais idosos.",
        },
        {
          icon: "book",
          text: "Ler em família a passagem de Colossenses 3,12-21 sobre a caridade no lar.",
        },
        {
          icon: "heart",
          text: "Praticar a paciência e o perdão nas pequenas coisas do dia a dia.",
        },
      ],
    },
    reflectionSection: {
      title: "Para refletir na Oitava",
      questions: [
        "Como tenho contribuído para que meu lar seja um ambiente de paz e oração?",
        "Que exemplo de São José e de Maria posso imitar hoje na minha família?",
      ],
      prayer:
        "Sagrada Família de Nazaré, tornai nossas famílias lugares de comunhão, fé e perdão.",
    },
    nextWeek: {
      targetWeekId: 3,
      title: "Santa Maria, Mãe de Deus (1º de Janeiro)",
      description:
        "No oitavo dia do Natal, contemplamos Maria, Mãe de Deus, e rezamos pela paz no mundo.",
      buttonLabel: "Ver 1º de Janeiro",
    },
  },
  {
    id: 3,
    numberLabel: "03",
    sundayDateIso: "2027-01-01",
    displayDate: "1º de janeiro",
    fullDateLabel: "1º DE JANEIRO DE 2027",
    eyebrow: "SOLENIDADE DE SANTA MARIA, MÃE DE DEUS · 1º DE JANEIRO",
    theme: "Mãe de Deus",
    sidebarSubtitle: "Oitava do Natal e Dia da Paz.",
    candleName: "Santa Maria, Mãe de Deus",
    candleColor: "purple",
    isPublished: true,
    title: "Sob o olhar materno de Maria, iniciamos o novo ano",
    subtitle: "Solenidade de Santa Maria, Mãe de Deus",
    introParagraphs: [
      "No oitavo dia após o Natal, a Igreja celebra a Solenidade de Santa Maria, Mãe de Deus — o mais antigo título mariano proclamado solenemente pela Igreja (Concílio de Éfeso; cf. CIC 495).",
      "Neste mesmo dia, celebramos o Dia Mundial da Paz, confiando o ano que começa às mãos de Deus e à intercessão da Rainha da Paz.",
    ],
    candleSection: {
      title: "Maria guardava tudo no coração",
      paragraphs: [
        "Diante da visita dos pastores e dos acontecimentos do nascimento de Jesus, o Evangelho nos diz que Maria «guardava todos estes fatos e meditava sobre eles em seu coração» (Lc 2,19).",
        "Começar o ano com Maria significa aprender a olhar a própria história com fé, gratidão e serenidade, mesmo diante do que ainda não compreendemos.",
      ],
    },
    gospelSection: {
      title: "O Evangelho deste dia",
      reference: "Lucas 2,16-21",
      quote:
        "Maria, porém, guardava todos estes fatos e meditava sobre eles em seu coração.",
      reflectionParagraphs: [
        "No oitavo dia, o Menino recebe o nome de Jesus, que significa «Deus salva». Toda a nossa esperança para o novo ano está nesse Nome.",
        "Recebemos também a bênção sacerdotal do livro dos Números: «O Senhor te abençoe e te guarde... e te dê a paz» (Nm 6,24-26).",
      ],
    },
    familySection: {
      title: "Consagrando o novo ano a Deus",
      intro:
        "Inicie 2027 colocando seus planos, sua família e nossa comunidade sob a bênção do Senhor.",
      suggestions: [
        {
          icon: "church",
          text: "Participar da Santa Missa de Ano Novo na Solenidade de Maria, Mãe de Deus.",
        },
        {
          icon: "prayer",
          text: "Rezar o Terço ou uma Ave-Maria em família pedindo a paz.",
        },
        {
          icon: "heart",
          text: "Assumir um propósito concreto de caridade e perdão para o novo ano.",
        },
        {
          icon: "book",
          text: "Agradecer a Deus pelas graças vividas no ano que passou.",
        },
      ],
    },
    reflectionSection: {
      title: "Para refletir no início do ano",
      questions: [
        "Que graças do ano que passou merecem minha gratidão sincera a Deus?",
        "Como posso ser instrumento da paz de Cristo neste novo ano?",
      ],
      prayer:
        "Santa Maria, Mãe de Deus, rogai por nós e alcançai para o mundo o dom da verdadeira paz.",
    },
    nextWeek: {
      targetWeekId: 4,
      title: "Epifania do Senhor",
      description:
        "Os Magos do Oriente seguem a estrela e adoram o Menino Jesus, revelando Cristo a todas as nações.",
      buttonLabel: "Ver Epifania do Senhor",
    },
  },
  {
    id: 4,
    numberLabel: "04",
    sundayDateIso: "2027-01-03",
    displayDate: "Epifania",
    fullDateLabel: "SOLENIDADE DA EPIFANIA DO SENHOR",
    eyebrow: "SOLENIDADE DA EPIFANIA DO SENHOR",
    theme: "Epifania",
    sidebarSubtitle: "A manifestação às nações.",
    candleName: "Epifania do Senhor",
    candleColor: "purple",
    isPublished: true,
    title: "Vimos a sua estrela e viemos adorá-lo",
    subtitle: "Solenidade da Epifania do Senhor",
    introParagraphs: [
      "Na Epifania, celebramos a manifestação de Jesus como Salvador de todos os povos. Guiados pela estrela, os Magos do Oriente chegam a Belém e se prostram diante do Menino (cf. CIC 528).",
      "Os presentes oferecidos pelos Magos revelam quem é aquele Menino: ouro (para o Rei), incenso (para Deus) e mirra (para Aquele que dará a vida por nós).",
    ],
    candleSection: {
      title: "Seguir a estrela que conduz a Cristo",
      paragraphs: [
        "Os Magos não ficaram acomodados: colocaram-se a caminho, perguntaram e buscaram com perseverança até encontrar o Senhor.",
        "Hoje, a Igreja é chamada a ser essa luz que aponta para Cristo, acolhendo todas as pessoas com misericórdia e alegria.",
      ],
    },
    gospelSection: {
      title: "O Evangelho da Epifania",
      reference: "Mateus 2,1-12",
      quote:
        "Entrando na casa, viram o menino com Maria, sua mãe. Ajoelharam-se diante dele e o adoraram.",
      reflectionParagraphs: [
        "Depois de adorar o Menino, os Magos voltaram para sua terra «por outro caminho» (Mt 2,12). Quem encontra verdadeiramente Jesus não volta a viver da mesma forma.",
        "O encontro com Cristo transforma nossas escolhas e nos envia como testemunhas da sua luz.",
      ],
    },
    familySection: {
      title: "O que oferecemos a Jesus?",
      intro:
        "Como os Magos, somos convidados a oferecer ao Senhor o melhor da nossa vida.",
      suggestions: [
        {
          icon: "prayer",
          text: "Oferecer a Jesus o «incenso» da nossa oração diária.",
        },
        {
          icon: "heart",
          text: "Oferecer o «ouro» da nossa generosidade e serviço aos irmãos.",
        },
        {
          icon: "church",
          text: "Participar da Santa Missa da Epifania em comunidade.",
        },
        {
          icon: "users",
          text: "Levar a alegria do Evangelho a quem ainda não conhece o amor de Deus.",
        },
      ],
    },
    reflectionSection: {
      title: "Para refletir na Epifania",
      questions: [
        "O que tenho oferecido de mais precioso ao Senhor neste Tempo do Natal?",
        "Por qual «outro caminho» Jesus me convida a caminhar a partir deste encontro?",
      ],
      prayer:
        "Senhor Jesus, luz das nações, guiai nossos passos para que vos encontremos e vos adoremos com toda a nossa vida.",
    },
  },
];
