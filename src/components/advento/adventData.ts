import type { AdventWeekData, AdventWeekId } from "./types";

/**
 * Rota futura para a página de Símbolos do Advento.
 * Enquanto permanecer `null`, o card de chamada para a página de símbolos fica oculto.
 */
export const ADVENT_SYMBOLS_HREF: string | null = null;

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
 * Seleciona automaticamente a semana vigente com base na data atual (America/Sao_Paulo).
 * Entre dois domingos, mantém selecionada a semana cujo domingo já ocorreu.
 */
export function getInitialAdventWeekId(now = new Date()): AdventWeekId {
  const today = getSaoPauloDateIso(now);

  if (today >= "2026-12-20") return 4;
  if (today >= "2026-12-13") return 3;
  if (today >= "2026-12-06") return 2;
  return 1;
}

export const ADVENT_WEEKS: AdventWeekData[] = [
  {
    id: 1,
    numberLabel: "01",
    sundayDateIso: "2026-11-29",
    displayDate: "29 de novembro",
    fullDateLabel: "29 DE NOVEMBRO DE 2026",
    eyebrow: "1º DOMINGO DO ADVENTO · 29 DE NOVEMBRO DE 2026",
    theme: "Esperança",
    sidebarSubtitle: "Primeiro domingo do Advento.",
    candleName: "Primeira vela — Esperança",
    candleColor: "purple",
    isPublished: true,
    title: "A esperança que nos mantém vigilantes",
    subtitle: "Primeira vela — Esperança",
    introParagraphs: [
      "No dia 29 de novembro de 2026, a Igreja Católica celebra o primeiro domingo do Advento, dando início a um novo Ano Litúrgico, o Ano B.",
      "A palavra Advento vem do latim Adventus, que significa chegada ou vinda. É um tempo de preparação espiritual para celebrarmos o nascimento de Jesus Cristo e renovarmos a esperança em sua segunda vinda.",
      "Durante esse período, somos convidados à oração, à conversão, à vigilância e à prática da caridade.",
    ],
    candleSection: {
      title: "Acendemos a primeira vela: a Esperança",
      paragraphs: [
        "Neste primeiro domingo, acendemos a primeira vela roxa da Coroa do Advento, conhecida como a vela da esperança. Em uma tradição devocional, também é chamada de vela dos profetas.",
        "Ela recorda as promessas de Deus e o anúncio da chegada do Salvador.",
        "Ao acendermos essa primeira vela, iniciamos nossa caminhada de preparação espiritual, renovando nossa confiança nas promessas de Deus.",
        "É um convite para despertar a fé, permanecer vigilantes e preparar nosso coração para acolher Jesus.",
      ],
      image: {
        src: "/destaques/advento/primeira-vela-esperanca.png",
        alt: "Primeira vela roxa acesa na Coroa do Advento, símbolo da esperança",
      },
    },
    gospelSection: {
      title: "O Evangelho deste domingo",
      reference: "Marcos 13,33-37",
      quote:
        "Vigiai! Ficai atentos, porque não sabeis quando chegará o momento.",
      reflectionParagraphs: [
        "O Evangelho nos convida a permanecer vigilantes e preparados para a vinda do Senhor.",
        "A vigilância cristã não significa viver com medo, mas manter o coração atento à presença de Deus, cultivando a fé e colocando o Evangelho em prática em nossas atitudes.",
      ],
    },
    symbolsSection: {
      title: "A Coroa do Advento e seus significados",
      intro:
        "A Coroa do Advento é um dos principais símbolos deste tempo litúrgico. Seus elementos nos ajudam a compreender a caminhada de preparação para o Natal.",
      items: [
        {
          label: "Formato circular",
          description:
            "representa a eternidade e o amor de Deus, que não têm princípio nem fim.",
        },
        {
          label: "Ramos verdes",
          description: "simbolizam a esperança e a vida.",
        },
        {
          label: "Quatro velas",
          description: "representam os quatro domingos do Advento.",
        },
        {
          label: "Velas roxas",
          description:
            "simbolizam a oração, a conversão e a preparação espiritual.",
        },
        {
          label: "Vela rosa",
          description:
            "representa a alegria pela proximidade do nascimento de Jesus.",
        },
        {
          label: "Luz das velas",
          description: "representa Jesus Cristo, a luz do mundo.",
        },
      ],
      closing:
        "A cada domingo, acendemos uma nova vela, mantendo acesas as anteriores. Assim, a luz cresce progressivamente, simbolizando a proximidade da chegada de Cristo.",
      callout: {
        title: "Conheça os símbolos do Advento",
        description:
          "Entenda o significado da Coroa, das velas, das cores e dos demais elementos que acompanham nossa caminhada.",
        imageSrc: "/destaques/advento/coroa-do-advento.png",
        imageAlt:
          "Coroa do Advento com três velas roxas e uma vela rosa acesas",
      },
    },
    familySection: {
      title: "Como viver esta primeira semana do Advento?",
      intro:
        "A preparação para o Natal começa dentro de nós. Neste primeiro domingo, somos convidados a cultivar a esperança e reservar momentos para Deus e para nossa família.",
      suggestions: [
        { icon: "prayer", text: "Reservar momentos de oração em família." },
        { icon: "church", text: "Participar das Santas Missas." },
        { icon: "book", text: "Meditar a Palavra de Deus." },
        { icon: "heart", text: "Realizar gestos concretos de solidariedade." },
        { icon: "home", text: "Preparar o presépio em casa." },
        { icon: "users", text: "Cultivar o perdão e a união familiar." },
      ],
    },
    reflectionSection: {
      title: "Para refletir nesta semana",
      questions: [
        "Tenho vivido com esperança e confiança nas promessas de Deus?",
        "Tenho reservado momentos para oração e preparação espiritual?",
        "Como posso levar esperança às pessoas que estão ao meu redor?",
      ],
      prayer:
        "Senhor, fortalecei nossa esperança e preparai nosso coração para a vossa chegada.",
    },
    nextWeek: {
      targetWeekId: 2,
      title: "Nossa caminhada continua: a Paz",
      description:
        "Na próxima semana, acenderemos a segunda vela da Coroa do Advento. Seremos convidados a preparar os caminhos do Senhor por meio da conversão, da reconciliação e da paz.",
      buttonLabel: "Conheça a segunda semana",
    },
  },
  {
    id: 2,
    numberLabel: "02",
    sundayDateIso: "2026-12-06",
    displayDate: "06 de dezembro",
    fullDateLabel: "06 DE DEZEMBRO DE 2026",
    eyebrow: "2º DOMINGO DO ADVENTO · 06 DE DEZEMBRO DE 2026",
    theme: "Paz",
    sidebarSubtitle: "Segundo domingo do Advento.",
    candleName: "Segunda vela — Paz",
    candleColor: "purple",
    isPublished: true,
    title: "Preparar os caminhos do Senhor",
    subtitle: "Segunda vela — Paz",
    introParagraphs: [
      "No dia 06 de dezembro de 2026, a Igreja celebra o segundo domingo do Advento. A liturgia deste dia ecoa o consolo do profeta Isaías — «Consolai, consolai o meu povo» (Is 40,1) — e nos apresenta São João Batista como o precursor imediato enviado para preparar o caminho do Senhor (cf. CIC 523).",
      "Ao celebrar a liturgia do Advento, a Igreja atualiza a espera do Messias e une nosso coração ao desejo de João Batista: «É preciso que Ele cresça e que eu diminua» (Jo 3,30; cf. CIC 524).",
      "Esta segunda semana é um chamado concreto à conversão, à reconciliação e à verdadeira paz, para que nenhuma agitação terrena nos impeça de correr ao encontro de Cristo.",
    ],
    candleSection: {
      title: "Acendemos a segunda vela: a Paz",
      paragraphs: [
        "Neste segundo domingo, mantendo acesa a primeira vela da esperança, acendemos a segunda vela da Coroa do Advento, símbolo da paz. Em uma antiga tradição devocional, ela também é chamada de vela de Belém, recordando a humilde cidade onde nasceu o Príncipe da Paz.",
        "Segundo o Diretório sobre a Piedade Popular e a Liturgia (n. 98), o acender progressivo das quatro velas, domingo após domingo, recorda as etapas da história da salvação e simboliza a luz profética que cresce pouco a pouco até o nascimento de Cristo, o Sol de justiça.",
        "Como ensina o Catecismo da Igreja Católica, a paz não é apenas a ausência de conflitos, mas «tranquilidade da ordem», «obra da justiça» (Is 32,17) e «efeito da caridade» (CIC 2304).",
        "Ao acendermos esta segunda chama, abrimos espaço no coração e em nossa família para acolher a paz que vem de Cristo reconciliador.",
      ],
      image: {
        src: "/destaques/advento/segunda-vela-paz.png",
        alt: "Duas velas roxas acesas na Coroa do Advento, símbolo da esperança e da paz",
      },
    },
    gospelSection: {
      title: "O Evangelho deste domingo",
      reference: "Marcos 1,1-8",
      quote: "Preparai o caminho do Senhor, endireitai suas estradas!",
      reflectionParagraphs: [
        "O Evangelho de São Marcos começa proclamando a Boa Notícia de Jesus Cristo, Filho de Deus, e nos conduz ao deserto, onde São João Batista prega um batismo de conversão para o perdão dos pecados.",
        "O deserto é o lugar do silêncio e da verdade, onde deixamos de lado o ruído cotidiano para rever a direção da nossa vida. Segundo o Catecismo, a conversão interior é uma reorientação radical de toda a vida, um regresso a Deus de todo o coração, movido pela graça e pela confiança em sua misericórdia (cf. CIC 1428; 1431).",
        "Com humildade, João Batista aponta para Aquele que é mais forte e que vem nos batizar com o Espírito Santo. Endireitar as estradas do Senhor significa abandonar o orgulho, perdoar e acolher a presença transformadora de Jesus.",
      ],
    },
    symbolsSection: {
      title: "Os sinais da conversão e da paz segundo a Igreja",
      intro:
        "A liturgia do segundo domingo do Advento (Is 40,1-5.9-11; Sl 84; 2Pd 3,8-14; Mc 1,1-8), o Catecismo da Igreja Católica (CIC) e o Código de Direito Canônico (CDC) nos oferecem pilares concretos para preparar o coração para o Natal:",
      items: [
        {
          label: "O chamado do Precursor (Mc 1,3; CIC 523-524)",
          description:
            "São João Batista inaugura o Evangelho e prepara os caminhos do Senhor, convidando a Igreja a acolher Cristo com humildade: «É preciso que Ele cresça e que eu diminua» (Jo 3,30).",
        },
        {
          label: "Conversão contínua do coração (CIC 1428; 1431)",
          description:
            "a penitência interior é uma reorientação radical de toda a vida para Deus, nascida da graça e sustentada pela confiança em sua misericórdia.",
        },
        {
          label: "Sacramento da Reconciliação (CDC cân. 959)",
          description:
            "pela confissão sincera dos pecados ao sacerdote e pela absolvição sacramental, o fiel alcança de Deus o perdão e reconcilia-se com a Igreja.",
        },
        {
          label: "Vida de penitência e caridade (CDC cân. 1249; CIC 1435)",
          description:
            "todos os fiéis são chamados a viver a conversão no cotidiano por meio da oração, da abnegação, do cumprimento fiel dos próprios deveres e de obras concretas de caridade e reconciliação.",
        },
        {
          label: "A paz como obra da justiça e da caridade (CIC 2304)",
          description:
            "a verdadeira paz não se reduz à ausência de conflitos, mas é «tranquilidade da ordem», construída no respeito à dignidade humana e na prática assídua da fraternidade.",
        },
      ],
      closing:
        "Sustentados pela graça de Deus e pelo testemunho de São João Batista, aguardamos «novos céus e uma nova terra, onde habita a justiça» (2Pd 3,13).",
    },
    familySection: {
      title: "Como viver esta segunda semana do Advento?",
      intro:
        "Preparar os caminhos do Senhor começa nos pequenos gestos diários. Nesta semana da paz, somos convidados à reconciliação, ao silêncio e à caridade em família.",
      suggestions: [
        {
          icon: "church",
          text: "Buscar o Sacramento da Reconciliação (Confissão) para preparar o coração para o Natal.",
        },
        {
          icon: "users",
          text: "Dar o primeiro passo para o perdão e a reconciliação em família ou na comunidade.",
        },
        {
          icon: "prayer",
          text: "Reservar momentos de silêncio e oração, deixando a pressa de lado para escutar Deus.",
        },
        {
          icon: "book",
          text: "Meditar em casa as leituras deste domingo (Is 40,1-5.9-11; Sl 84; 2Pd 3,8-14; Mc 1,1-8).",
        },
        {
          icon: "heart",
          text: "Praticar a paciência e a mansidão, sendo instrumento de paz nos ambientes onde vivemos.",
        },
        {
          icon: "home",
          text: "Acender as duas primeiras velas da Coroa do Advento em família e rezar pela paz no mundo.",
        },
      ],
    },
    reflectionSection: {
      title: "Para refletir nesta semana",
      questions: [
        "Quais «estradas» em minha vida precisam ser endireitadas para acolher melhor o Senhor?",
        "Há alguém com quem preciso buscar reconciliação ou oferecer perdão antes do Natal?",
        "Tenho buscado o silêncio interior e os sacramentos para que a paz de Cristo habite meu coração?",
      ],
      prayer:
        "Ó Deus todo-poderoso e cheio de misericórdia, que nenhuma atividade terrena nos impeça de correr ao encontro do vosso Filho; endireitai os nossos caminhos e concedei-nos a vossa paz.",
    },
    nextWeek: {
      targetWeekId: 3,
      title: "Nossa caminhada continua: a Alegria",
      description:
        "No terceiro domingo do Advento, celebraremos o Domingo Gaudete, acendendo a vela rosa da alegria pela proximidade do Natal.",
      buttonLabel: "Conheça a terceira semana",
    },
  },
  {
    id: 3,
    numberLabel: "03",
    sundayDateIso: "2026-12-13",
    displayDate: "13 de dezembro",
    fullDateLabel: "13 DE DEZEMBRO DE 2026",
    eyebrow: "3º DOMINGO DO ADVENTO · 13 DE DEZEMBRO DE 2026",
    theme: "Alegria",
    sidebarSubtitle: "Terceiro domingo do Advento.",
    candleName: "Terceira vela — Alegria",
    candleColor: "rose",
    isPublished: true,
    title: "Domingo Gaudete: alegrai-vos no Senhor",
    subtitle: "Terceira vela — Alegria",
    introParagraphs: [
      "O terceiro domingo do Advento é chamado Domingo Gaudete, palavra latina que significa «alegrai-vos». A liturgia pode usar a cor rosa, sinal de que o Natal está próximo.",
      "A alegria cristã não depende de tudo estar bem: nasce da certeza de que o Senhor está perto. São Paulo nos exorta: «Estai sempre alegres. Rezai sem cessar. Dai graças em todas as circunstâncias» (1Ts 5,16-18).",
    ],
    candleSection: {
      title: "Acendemos a terceira vela: a Alegria",
      paragraphs: [
        "Mantendo acesas as velas da esperança e da paz, acendemos a vela rosa. Em uma tradição devocional, ela também é chamada de vela dos pastores, que receberam o anúncio de uma grande alegria (cf. Lc 2,10).",
        "O Catecismo ensina que a alegria é fruto da caridade e do Espírito Santo (cf. CIC 1829; 1832). Por isso, ela cresce quando rezamos e amamos o próximo.",
      ],
      image: {
        src: "/destaques/advento/terceira-vela-alegria.png",
        alt: "Coroa do Advento com duas velas roxas e uma vela rosa acesas, símbolo da alegria no Domingo Gaudete",
      },
    },
    gospelSection: {
      title: "O Evangelho deste domingo",
      reference: "João 1,6-8.19-28",
      quote:
        "Eu sou a voz que grita no deserto: «Aplainai o caminho do Senhor».",
      reflectionParagraphs: [
        "João Batista não era a luz, mas veio para dar testemunho da luz. Ele não atrai a atenção para si: aponta para Cristo.",
        "Como João, somos chamados a testemunhar o Senhor com humildade, para que as pessoas o encontrem por meio de nossas palavras e atitudes (cf. CIC 719).",
      ],
    },
    symbolsSection: {
      title: "Os sinais da alegria",
      intro:
        "As leituras deste domingo (Is 61,1-2a.10-11; Cântico de Maria, Lc 1,46-54; 1Ts 5,16-24; Jo 1,6-8.19-28) mostram de onde vem a alegria do cristão:",
      items: [
        {
          label: "Boa nova aos pobres (Is 61,1)",
          description:
            "a alegria do Evangelho se torna consolo para quem sofre.",
        },
        {
          label: "O cântico de Maria (Lc 1,46-54)",
          description:
            "quem reconhece o que Deus faz em sua vida aprende a louvar e agradecer.",
        },
        {
          label: "Coleta para a Evangelização",
          description:
            "no Brasil, o terceiro domingo do Advento é dia de oferta para sustentar a missão evangelizadora da Igreja.",
        },
      ],
      closing: "«Aquele que vos chama é fiel» (1Ts 5,24).",
    },
    familySection: {
      title: "Como viver esta terceira semana do Advento?",
      intro:
        "A partir de 17 de dezembro, a Igreja intensifica a preparação imediata para o Natal. É um bom momento para rezar em família e levar alegria a quem precisa.",
      suggestions: [
        {
          icon: "church",
          text: "Participar da Santa Missa e, se ainda não o fez, buscar a Confissão.",
        },
        {
          icon: "prayer",
          text: "Participar da Novena de Natal, em família ou na comunidade.",
        },
        {
          icon: "home",
          text: "Montar ou completar o presépio, deixando a manjedoura vazia até a noite de Natal.",
        },
        {
          icon: "heart",
          text: "Partilhar alimentos, tempo ou atenção com quem passa necessidade.",
        },
        {
          icon: "users",
          text: "Visitar ou telefonar para um doente, um idoso ou alguém que vive só.",
        },
        {
          icon: "book",
          text: "Rezar o Cântico de Maria, o Magnificat (Lc 1,46-55).",
        },
      ],
    },
    reflectionSection: {
      title: "Para refletir nesta semana",
      questions: [
        "Onde tenho buscado minha alegria?",
        "Minhas palavras e atitudes apontam para Cristo ou para mim?",
        "Quem precisa receber de mim um sinal de alegria nestes dias?",
      ],
      prayer:
        "Senhor, dai-nos a alegria de quem sabe que estais perto, e fazei de nós testemunhas da vossa luz. Amém.",
    },
    nextWeek: {
      targetWeekId: 4,
      title: "Nossa caminhada continua: o Amor",
      description:
        "Na quarta semana do Advento, contemplaremos o amor de Deus pela humanidade e o «sim» humilde da Virgem Maria.",
      buttonLabel: "Conheça a quarta semana",
    },
  },
  {
    id: 4,
    numberLabel: "04",
    sundayDateIso: "2026-12-20",
    displayDate: "20 de dezembro",
    fullDateLabel: "20 DE DEZEMBRO DE 2026",
    eyebrow: "4º DOMINGO DO ADVENTO · 20 DE DEZEMBRO DE 2026",
    theme: "Amor",
    sidebarSubtitle: "Quarto domingo do Advento.",
    candleName: "Quarta vela — Amor",
    candleColor: "purple",
    isPublished: true,
    title: "O amor de Deus revelado no «sim» de Maria",
    subtitle: "Quarta vela — Amor",
    introParagraphs: [
      "No quarto domingo do Advento, a Igreja volta o olhar para a Virgem Maria e o anúncio do anjo Gabriel. O Natal está às portas.",
      "Deus cumpre a promessa feita a Davi (2Sm 7) e, por amor, vem morar entre nós. Maria acolhe esse amor com fé e total disponibilidade.",
    ],
    candleSection: {
      title: "Acendemos a quarta vela: o Amor",
      paragraphs: [
        "Acendemos a quarta vela, e a Coroa do Advento brilha por inteiro. Em uma tradição devocional, ela também é chamada de vela dos anjos, que anunciam a chegada do Salvador.",
        "A luz que cresceu a cada domingo anuncia Cristo, a luz do mundo (cf. Jo 8,12), que se aproxima.",
      ],
      image: {
        src: "/destaques/advento/quarta-vela-amor.png",
        alt: "Coroa do Advento com todas as quatro velas acesas, símbolo do amor na quarta semana do Advento",
      },
    },
    gospelSection: {
      title: "O Evangelho deste domingo",
      reference: "Lucas 1,26-38",
      quote:
        "Eis aqui a serva do Senhor; faça-se em mim segundo a tua palavra!",
      reflectionParagraphs: [
        "Ao responder ao anjo, Maria se entrega inteiramente à vontade de Deus e coopera, pela fé e obediência, com o mistério da salvação (cf. CIC 494).",
        "O amor verdadeiro confia e se coloca a serviço. Logo depois da Anunciação, Maria parte apressadamente para ajudar sua prima Isabel (cf. Lc 1,39).",
      ],
    },
    symbolsSection: {
      title: "Com Maria, à espera do Senhor",
      intro:
        "As leituras deste domingo (2Sm 7,1-5.8b-12.14a.16; Sl 88; Rm 16,25-27; Lc 1,26-38) e a tradição da Igreja nos ajudam a viver os últimos dias do Advento:",
      items: [
        {
          label: "Maria, cheia de graça (CIC 722)",
          description:
            "o Espírito Santo a preparou para ser a Mãe do Salvador.",
        },
        {
          label: "Antífonas do Ó (17 a 23 de dezembro)",
          description:
            "a Liturgia das Horas invoca o Messias com títulos bíblicos e suplica: vinde!",
        },
        {
          label: "O presépio",
          description:
            "difundido a partir de São Francisco de Assis, em Greccio (1223), ajuda a contemplar a humildade do Filho de Deus.",
        },
      ],
      closing:
        "O Natal se celebra em um clima de sobriedade, simplicidade alegre e solidariedade com os pobres (cf. Diretório sobre a Piedade Popular e a Liturgia, n. 105).",
    },
    familySection: {
      title: "Como viver esta quarta semana do Advento?",
      intro:
        "São poucos dias até o Natal. Mais do que correr com os preparativos, é tempo de preparar o coração, como Maria.",
      suggestions: [
        {
          icon: "prayer",
          text: "Rezar o Ângelus, recordando o anúncio do anjo e o «sim» de Maria.",
        },
        {
          icon: "users",
          text: "Concluir a Novena de Natal em família ou na comunidade.",
        },
        {
          icon: "church",
          text: "Participar da Missa do Natal do Senhor, solenidade de preceito.",
        },
        {
          icon: "heart",
          text: "Acolher na ceia ou ajudar alguém que passaria o Natal sozinho ou em necessidade.",
        },
        {
          icon: "book",
          text: "Ler o relato do nascimento de Jesus (Lc 2,1-20) antes da ceia.",
        },
        {
          icon: "home",
          text: "Na noite de Natal, colocar o Menino Jesus no presépio com uma oração em família.",
        },
      ],
    },
    reflectionSection: {
      title: "Para refletir nesta semana",
      questions: [
        "Qual «sim» Deus está me pedindo hoje?",
        "Meus preparativos deixam espaço para Jesus?",
        "Como posso, como Maria, colocar-me a serviço de quem precisa?",
      ],
      prayer:
        "Senhor, como Maria, queremos acolher a vossa Palavra. Fazei do nosso coração e do nosso lar uma morada para o vosso Filho. Amém.",
    },
  },
];
