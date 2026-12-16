/**
 * Portuguese (pt-PT) content for the History page. Spec 041, T-26.
 *
 * A translation of `en.ts` under docs/10-product/cultural-heritage-verification.md:
 * no claim is added, and names, dates, figures and citations stay as in the
 * English source. Term choices follow plan/arkhe/specs/041-portuguese-support/
 * glossary.md (pt-PT, Acordo Ortográfico de 1990, Kriolu terms untranslated).
 *
 * Citations, images, icons and colours are taken from `en.ts` so they can't drift;
 * only the text is translated here.
 */

import type { HistoryPageData } from "./types";
import { historyData as en } from "./en";

export const historyData: HistoryPageData = {
  metadata: {
    ...en.metadata,
    title: "História e património: Ilha Brava",
    description:
      "Descobre a rica tapeçaria cultural e a fascinante história da ilha Brava, das suas origens vulcânicas às suas vibrantes tradições musicais.",
    language: "pt",
    keywords:
      "história da ilha Brava, património cultural de Cabo Verde, Eugénio Tavares poeta, origens da morna, significado de sodade, migração do Fogo de 1680, baleação americana, diáspora cabo-verdiana, ligações a New Bedford, literatura em crioulo da Brava, Ilha das Flores, estratovulcão, comunidade transnacional, Vila Nova Sintra, era das “packet ships”, património marítimo da Brava, ilha habitada mais pequena de Cabo Verde, encerramento do aeródromo em 2004, recolha de água do nevoeiro, preservação contemporânea",
    openGraph: {
      title: "Ilha Brava: história cultural — Ilha Brava, Alma Terna",
      description:
        "A história notável da Brava: a formação vulcânica, a grande migração de 1680, Eugénio Tavares e a morna, a era transnacional da baleação, a inovação contemporânea com a recolha de água do nevoeiro e o legado vivo da sodade, vistos de Vila Nova Sintra.",
      images: en.metadata.openGraph?.images,
    },
  },

  hero: {
    imageSrc: en.hero.imageSrc,
    title: "A nossa ilha, a nossa história: o passado da Brava",
    subtitle:
      "Das alturas de Vila Nova Sintra, descobre a rica tapeçaria da ilha Brava",
  },

  prose: {
    page: {
      title: "A nossa ilha, a nossa história",
      subtitle:
        "Povoada por refugiados de uma erupção vulcânica, imortalizada pela pena de um poeta e levada através dos oceanos por baleeiros e sonhadores — a história da Brava começa aqui.",
      heroImageAlt:
        "Cronologia histórica da ilha Brava, da descoberta aos dias de hoje",
      toolbarTitle: "História e património",
    },

    introduction: [
      "A ilha Brava ocupa um lugar único na história de Cabo Verde — um lugar onde a geografia e as circunstâncias se juntaram para criar algo extraordinário. Chamada “Brava” pelo seu terreno vulcânico imponente, ganhou o título mais suave de <em>Ilha das Flores</em> pela relativa abundância dos seus vales alimentados pelo nevoeiro, comparados com as ilhas vizinhas, mais áridas.",
      "Com apenas 62,5 quilómetros quadrados, a Brava é a ilha habitada mais pequena do arquipélago de Cabo Verde, mas teve uma influência cultural e política desproporcionada ao seu tamanho. Este fenómeno nasce de um momento decisivo, em 1680, quando uma erupção catastrófica do Pico do Fogo obrigou milhares de refugiados da ilha vizinha a procurar abrigo nas costas da Brava. Ao contrário da maioria das povoações coloniais, fundadas pela conquista, a sociedade da Brava formou-se pela compaixão coletiva e pela sobrevivência.",
      "É a partir de Vila Nova Sintra, a capital de montanha fundada por volta de 1700 como proteção contra os ataques de piratas na costa, que se desenrola toda a história da ilha. A baleação americana dos séculos XVIII e XIX transformou a Brava de uma colónia portuguesa isolada numa comunidade transnacional: navios levavam homens bravenses para os portos da Nova Inglaterra e acabaram por criar o “Brava Packet Trade”, que haveria de unir famílias dos dois lados do Atlântico durante gerações. Desta ligação marítima nasceu o profundo sentimento cultural da <em>sodade</em> — a saudade agridoce que define a experiência cabo-verdiana da separação e da memória.",
    ],

    origins: {
      title:
        "Uma terra nascida do fogo: do nascimento submarino à ilha de refúgio",
      lead: "A paisagem dramática que hoje se vê de Vila Nova Sintra conta uma história antiga de fogo, mar e resiliência humana.",
      columns: [
        {
          title: "Génese geológica",
          paragraphs: [
            "A história da Brava começa nas profundezas do oceano, há 2 a 3 milhões de anos, quando se formou como vulcão submarino, com uma base de lavas em almofada e hialoclastitos — as marcas inconfundíveis das erupções subaquáticas, em que a rocha fundida encontra a água fria do mar.",
            "Há cerca de 250 000 anos começou uma nova fase, violenta, de vulcanismo muito explosivo acima do nível do mar, que criou os depósitos piroclásticos e o relevo escarpado que caracterizam a ilha hoje. Embora não haja registo de erupções históricas, a atividade sísmica persistente e as formas vulcânicas jovens impedem que a Brava seja considerada extinta.",
            "Esta inquietação geológica cria uma paisagem de beleza precária — o próprio chão debaixo dos pés não é de confiança, o que talvez tenha contribuído para o fenómeno cultural da <em>sodade</em>, essa melancolia profunda e esse desejo de estabilidade.",
          ],
        },
        {
          title: "A grande migração de 1680",
          paragraphs: [
            "O explorador português Diogo Afonso descobriu a Brava, então desabitada, em 1462. O primeiro povoamento organizado começou em 1573, sob o comando de Martinho Pereira, e uma vaga mais significativa de povoadores da Madeira e dos Açores chegou por volta de 1620. O destino da ilha mudou para sempre em 1680, quando a erupção catastrófica do Pico do Fogo cobriu a ilha vizinha de cinza, destruiu os campos de cultivo e forçou um êxodo em massa desesperado.",
            "A Brava, com os seus vales férteis e a sua água doce, tornou-se o principal refúgio. Esta chegada súbita criou laços demográficos profundos — ainda hoje, a maior parte das famílias bravenses consegue traçar as suas origens até ao Fogo, quer descendam de ricos proprietários europeus, quer das pessoas escravizadas que estes trouxeram consigo.",
            "Os frequentes ataques de piratas na costa depressa levaram os refugiados a procurar segurança no interior, o que conduziu à fundação da capital, Vila Nova Sintra, por volta de 1700, bem abrigada a mais de 500 metros de altitude.",
          ],
        },
      ],
      callout: {
        title: "Uma comunidade forjada pela compaixão",
        body: "Ao contrário de tantas povoações coloniais construídas pela conquista, a sociedade da Brava formou-se num ato de compaixão coletiva e de sobrevivência. Esta origem de refúgio criou um ADN cultural único, de resiliência, solidariedade comunitária e aceitação do outro, que continua a definir o caráter da ilha.",
      },
    },

    chaptersTitle: "Capítulos da história da Brava",

    whaling: {
      title: "A ligação ianque: baleação e património marítimo",
      feature: {
        title: "Um motor de globalização",
        paragraphs: [
          "A partir do final do século XVIII, os baleeiros americanos de New Bedford e de outros portos da Nova Inglaterra começaram a frequentar as águas de Cabo Verde nas suas rotas transatlânticas para as zonas de caça do Pacífico. Os portos abrigados da Brava, em Fajã d'Água e na Furna, tornaram-se paragens essenciais de abastecimento, onde os navios podiam renovar a água doce, os mantimentos e — sobretudo — a tripulação.",
          "Este tráfego marítimo criou, sem querer, um motor de globalização que quebrou para sempre o isolamento da Brava. Os capitães ianques, que reconheciam nos homens da terra uma perícia marítima excecional, começaram a recrutá-los de forma sistemática. Para os bravenses, que enfrentavam ciclos repetidos de seca, fome e pobreza, um lugar a bordo de um baleeiro significava um salário e a oportunidade de uma vida nova.",
          "Este recrutamento transformou a Brava de uma colónia portuguesa isolada numa comunidade transnacional, vista como mais “europeia” e menos “africana” do que as ilhas vizinhas por causa destas ligações profundas à América.",
        ],
        imageAlt:
          "Baleeiro histórico, símbolo da ligação marítima entre a Brava e a Nova Inglaterra",
      },
      packetTrade: {
        title: "O “Brava Packet Trade”",
        body: "Com o declínio da baleação, os velhos baleeiros foram convertidos em “packet ships”, que formalizaram os padrões de emigração com uma ligação regular entre a Brava e a Nova Inglaterra. Estes navios envelhecidos, mas estimados, tornaram-se o elo vital de uma comunidade transnacional, transportando passageiros, correio, carga e os laços afetivos que uniam as famílias dos dois lados do Atlântico.",
        ships: [
          {
            name: "Nellie May",
            text: "Fez em 1893 uma travessia angustiante de 90 dias",
          },
          {
            name: "Valkyria",
            text: "Conhecido como a “Rainha dos packets de Cabo Verde”",
          },
          {
            name: "Ernestina",
            text: "Famosa escuna dos Grand Banks transformada em packet ship",
          },
          {
            name: "Rotas regulares",
            text: "Serviço sazonal entre a Brava e New Bedford e Boston",
          },
        ],
      },
      lifeline: {
        title: "Um elo vital transnacional",
        body: "Durante mais de um século, a baleação e o packet trade foram a principal atividade económica da Brava, criando ritmos sazonais que ainda hoje persistem. Os navios chegavam na primavera para levar trabalhadores para as plantações de arando e as fábricas têxteis americanas, e regressavam no outono com produtos americanos, cartas da família e remessas essenciais, que se tornaram um pilar da economia local.",
        note: "Não era apenas comércio — era o sistema circulatório vital de uma comunidade que existia, ao mesmo tempo, nos dois lados do Atlântico. O fluxo de pessoas, dinheiro, bens e trocas culturais criou uma identidade que não era nem inteiramente cabo-verdiana nem americana, mas genuinamente bravense.",
      },
      callout: {
        title: "Um legado vivo",
        body: "Este património marítimo continua vivo no uso generalizado do inglês na ilha, na abundância de produtos americanos, na influência arquitetónica visível nas casas bem cuidadas de Vila Nova Sintra (pagas com as remessas da diáspora) e nos laços familiares duradouros que ligam a Brava às comunidades do Massachusetts. A era da baleação criou não só laços económicos, mas uma ponte cultural que continua a atravessar o Atlântico.",
      },
    },

    traditionsTitle: "Tradições vivas: o ADN cultural da Brava",

    figuresSection: {
      title: "Os arquitetos culturais da Brava",
      subtitle:
        "Conhece as figuras notáveis cujos contributos extraordinários vão muito além da pequena dimensão da ilha e deixaram um legado que define a identidade cultural cabo-verdiana",
      linkText: "Ver todas as personalidades",
    },

    timelineTitle: "Principais períodos históricos",

    contemporary: {
      title: "A Brava contemporânea: património e inovação",
      cards: [
        {
          title: "A diáspora continua a liderar",
          body: "A tendência da Brava para formar líderes com uma influência desproporcionada continua nos dias de hoje. Do senador estadual do Massachusetts Vinny deMacedo ao procurador distrital do condado de Albany, David Soares, os descendentes de bravenses alcançam posições de destaque na vida cívica americana, mantendo laços profundos com a terra natal através das remessas, da preservação cultural e das visitas de regresso.",
          note: "Artistas contemporâneos como Gardenia Benrós e Vuca Pinheiro fazem a ponte entre a expressão tradicional e a moderna, com obras recentes que homenageiam explicitamente Eugénio Tavares e recuperam a música tradicional de bandolim para um público global.",
        },
        {
          title: "Inovação a partir do isolamento",
          body: "Os desafios contemporâneos da Brava refletem os seus padrões históricos: isolamento geográfico (aeródromo encerrado desde 2004), dificuldades económicas e vulnerabilidade climática. Ainda assim, a ilha é pioneira em soluções inovadoras, como projetos de recolha de água do nevoeiro que aproveitam o seu microclima único para enfrentar a escassez de água.",
          note: "Os esforços de preservação atuais centram-se no registo do conhecimento ecológico tradicional, na conservação do património arquitetónico (Vila Nova Sintra está na lista indicativa da UNESCO) e no desenvolvimento de um turismo sustentável que preserve a atmosfera autêntica que torna a Brava única.",
        },
      ],
      callout: {
        title: "O paradoxo continua",
        body: "Hoje, a Brava continua fiel à sua natureza paradoxal: uma ilha “brava” conhecida pelas flores, uma comunidade pequena com influência global, um lugar isolado que criou uma identidade transnacional. O seu maior desafio — o isolamento geográfico — é também o seu maior trunfo, porque preserva uma atmosfera autêntica num mundo cada vez mais uniforme. O futuro está em abraçar esta singularidade e fazer do isolamento um convite irresistível para quem procura uma ligação cultural genuína.",
      },
    },

    explore: {
      title: "Continua a tua viagem pela Brava",
      body: "Explora as pessoas, os lugares e as tradições vivas que tornam hoje palpável a história desta ilha notável.",
      landmarksLink: "Lugares históricos",
      mapLink: "Explorar o mapa",
    },
  },

  sections: [
    {
      ...en.sections[0],
      title: "Fundações vulcânicas",
      description: "O nascimento geológico de um antigo estratovulcão",
      content:
        "A Brava é, no fundo, uma criação geológica do fogo e do mar — um antigo estratovulcão que se ergue do fundo do oceano. Embora pareça uma terra separada, continua fisicamente ligada, debaixo da superfície, ao colossal vulcão da vizinha ilha do Fogo, sendo geologicamente parte da mesma imensa estrutura. Esta formação submarina começou há 2 a 3 milhões de anos, com um vulcanismo subaéreo explosivo há cerca de 250 000 anos, que criou a paisagem dramática de falésias escarpadas e vales férteis que define a ilha hoje.",
    },
    {
      ...en.sections[1],
      title: "Florescimento cultural",
      description: "O berço da morna e da literatura em crioulo",
      content:
        "A Brava passou de lugar de refúgio a coração cultural de Cabo Verde. Foi aqui que Eugénio Tavares revolucionou a morna, levando-a do satírico ao sentimental, e criou o modelo emocional da música do país. O seu uso pioneiro do crioulo da Brava como língua literária elevou o vernáculo a grande arte e deu voz à experiência cabo-verdiana universal da *sodade* — a saudade profunda que define a experiência da diáspora. O contributo cultural da ilha vai muito além da sua pequena dimensão.",
    },
    {
      ...en.sections[2],
      title: "Comunidade transnacional",
      description: "A baleação e as pontes que criou sobre o Atlântico",
      content:
        "A baleação americana transformou a Brava de uma colónia portuguesa isolada numa comunidade transnacional. Os capitães baleeiros ianques, impressionados com a perícia marítima dos bravenses, recrutaram homens da terra para viagens às zonas de caça do Pacífico. Desta ligação nasceu o “Brava Packet Trade” — um serviço regular de navios entre a ilha e os portos da Nova Inglaterra, que transportava passageiros, correio, carga e remessas essenciais. Durante mais de um século, a baleação foi a principal atividade económica da Brava e criou laços permanentes com as comunidades do Massachusetts que continuam até hoje.",
      imageCourtesy: "New Bedford Whaling Museum",
    },
  ],

  figures: [
    {
      ...en.figures[0],
      role: "Patriarca cultural e revolucionário",
      description:
        "A figura cultural de referência de Cabo Verde, que transformou a morna “do riso ao pranto” e foi pioneiro do crioulo como língua literária. O exílio em New Bedford (1900-1910) intensificou a sua ligação à *sodade* e criou o modelo emocional da identidade cabo-verdiana. Fundou jornais na América e em Cabo Verde, usando o jornalismo como resistência cultural e política.",
    },
    {
      ...en.figures[1],
      role: "Empreendedor religioso e construtor de instituições",
      description:
        "Nascido Marcelino Manuel da Graça na Brava, tornou-se “Sweet Daddy” Grace, fundador da United House of Prayer for All People. A partir de uma tenda de 39 dólares no Massachusetts, construiu uma das maiores confissões religiosas afro-americanas, com mais de 3 milhões de fiéis e um império de 25 milhões de dólares. É um exemplo da escala espetacular da influência e da liderança institucional da diáspora da Brava.",
    },
    {
      ...en.figures[2],
      name: "O legado da família Pires",
      role: "Mestres luthiers ao longo de gerações",
      years: "1942 até hoje",
      description:
        "De Ivo Pires, o mestre autodidata que levou a arte bravense de fazer instrumentos tradicionais para Boston em 1967, ao filho Roosevelt, que continua o ofício na South End String Instrument e faz instrumentos para músicos de renome mundial, incluindo Yo-Yo Ma. Representam a transmissão viva do património cultural através do artesanato.",
    },
  ],

  timeline: [
    {
      date: "1462",
      title: "Descoberta",
      description:
        "A ilha Brava é descoberta por navegadores portugueses durante a época dos Descobrimentos.",
    },
    {
      date: "1680",
      title: "A grande migração",
      description:
        "A erupção catastrófica do Pico do Fogo força um êxodo em massa da ilha vizinha. A Brava, com os seus vales férteis e a sua água doce, torna-se o principal refúgio dos deslocados e lança a base demográfica da sua sociedade através de um ato de compaixão coletiva, e não de conquista.",
    },
    {
      date: "1774",
      title: "A grande fome",
      description:
        "Uma seca e uma fome catastróficas devastam a Brava e o Fogo, causando mortes generalizadas e desespero. Esta crise marca o início da emigração sistemática para a América como estratégia de sobrevivência e cria padrões que iriam definir a relação da Brava com o mundo durante os séculos seguintes.",
    },
    {
      date: "Final do século XVIII",
      title: "A ligação baleeira",
      description:
        "Os baleeiros americanos da Nova Inglaterra começam a usar os portos abrigados da Brava, em Fajã d'Água e na Furna, como paragens de abastecimento nas rotas transatlânticas para as zonas de caça do Pacífico. Impressionados com a perícia marítima dos bravenses, os capitães ianques começam a recrutá-los de forma sistemática, lançando as bases de mais de um século de comunidade transnacional.",
    },
    {
      date: "Século XIX",
      title: "A era do packet trade",
      description:
        "O “Brava Packet Trade” formaliza os padrões de emigração, com navios que transportam passageiros, correio e mercadorias entre a Brava e os portos da Nova Inglaterra, criando um elo vital transnacional.",
    },
    {
      date: "1867",
      title: "Nascimento de Eugénio Tavares",
      description:
        "Nasce o mais célebre poeta e compositor de Cabo Verde, que haveria de transformar a morna e defender o crioulo como língua literária.",
    },
    {
      date: "1900-1910",
      title: "Tavares no exílio político",
      description:
        "Perseguido pelo seu jornalismo, que denunciava as injustiças coloniais portuguesas, Eugénio Tavares é forçado ao exílio em New Bedford. Em vez de o silenciar, o exílio internacionaliza a sua voz. Funda “A Alvorada”, o primeiro jornal em língua portuguesa dos Estados Unidos, e escreve as suas mornas mais comoventes sobre a *sodade* e a separação.",
    },
    {
      date: "1932",
      title: "Imortalidade literária",
      description:
        "Publicação de “Mornas: Cantigas Crioulas”, a coletânea póstuma de Tavares que se torna o texto fundador da literatura cabo-verdiana. O seu poema “Morna de Aguada” aparece mais tarde na nota de 2000 escudos, ao lado do seu retrato, consagrando-o como patriarca cultural do país.",
    },
    {
      date: "1975",
      title: "Independência e continuidade cultural",
      description:
        "Cabo Verde torna-se independente de Portugal, e os contributos culturais da Brava — a morna, a literatura em crioulo e o conceito de *sodade* — são reconhecidos como pilares da identidade nacional. A ilha continua a ser um farol cultural, sem perder o seu caráter transnacional único.",
    },
    {
      date: "2004 até hoje",
      title: "Desafios modernos e inovação",
      description:
        "O aeródromo da Brava encerra definitivamente por causa dos perigosos ventos cruzados, deixando a ilha totalmente dependente do barco e reforçando o seu isolamento. Ainda assim, este desafio estimula a inovação: projetos de recolha de água do nevoeiro aproveitam o microclima único da ilha, artistas contemporâneos como Vuca Pinheiro homenageiam explicitamente Eugénio Tavares, e a diáspora continua a formar líderes como o procurador distrital David Soares.",
    },
  ],

  iconGridItems: [
    {
      ...en.iconGridItems[0],
      title: "A morna da Brava",
      description:
        "A Brava foi pioneira do estilo definitivo da morna — andamento lento (cerca de 60 batidas por minuto), temas românticos e um lirismo acentuado, enraizado no romantismo do século XIX. Eugénio Tavares transformou-a “do riso ao pranto” e fez da sodade o núcleo emocional da identidade cabo-verdiana. Esta forma musical tornou-se a exportação cultural mais poderosa do país.",
    },
    {
      ...en.iconGridItems[1],
      title: "Literatura em crioulo",
      description:
        "A Brava foi o berço da literatura cabo-verdiana em língua vernácula. Tavares foi pioneiro da escrita em crioulo da Brava e elevou a língua do povo a grande arte e a prestígio literário. Este gesto radical validou a identidade cultural cabo-verdiana e inspirou gerações de escritores a celebrar a sua herança linguística própria.",
    },
    {
      ...en.iconGridItems[2],
      title: "Identidade transnacional",
      description:
        "A identidade única da Brava ultrapassa a geografia — existe ao mesmo tempo em Cabo Verde e na Nova Inglaterra. Esta identidade dupla, forjada pela baleação e mantida pelos laços familiares, pelas remessas e pelas trocas culturais, cria comunidades que não são nem inteiramente cabo-verdianas nem americanas, mas genuinamente bravenses.",
    },
  ],

  statisticsData: [
    {
      ...en.statisticsData[0],
      value: "~6000",
      label: "Habitantes da ilha",
      description: "A ilha habitada mais pequena",
    },
    {
      ...en.statisticsData[1],
      label: "Anos de diáspora",
      description: "Desde a grande fome de 1774",
    },
    {
      ...en.statisticsData[2],
      label: "Nasce Tavares",
      description: "Ano da fundação cultural",
    },
    {
      ...en.statisticsData[3],
      label: "Impacto cultural",
      description: "Muito além da dimensão da ilha",
    },
  ],

  // Titles of published works: left as published, not translated.
  citations: en.citations,
};
