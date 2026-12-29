/** Conteúdos do museu de demonstração. As fontes das imagens estão em docs/fontes-imagens.md. */
const commons = (author: string, license: string) =>
  `${author}, ${license}, via Wikimedia Commons (redimensionada)`;
const ownArt = 'Ilustração criada para este trabalho';

export const museum = {
  name: 'Museu de Arte e História',
  description:
    'Museu fictício, criado para demonstrar esta aplicação. Reúne seis peças do património português, da Idade do Ferro ao século XIX.\n\nAs peças existem, mas estão noutros museus e locais; a descrição de cada uma diz o que é.',
  email: 'geral@example.com',
  phone: '+351 220 000 000',
  openingHours: 'Terça a domingo, das 10h às 18h',
  image: {
    file: 'museu.jpg',
    credit: `Palácio dos Carrancas, Porto. ${commons('Joseolgon', 'CC BY-SA 4.0')}`,
  },
};

export const rooms = [
  {
    name: 'Sala da Pintura',
    description: 'Pintura portuguesa, do retrato coletivo do século XV ao naturalismo.',
  },
  {
    name: 'Sala da Escultura',
    description: 'A pedra trabalhada, da cultura castreja ao mármore do século XIX.',
  },
  {
    name: 'Sala das Artes Decorativas',
    description: 'Ourivesaria e azulejo: duas artes em que Portugal se distinguiu.',
  },
];

interface DemoPoint {
  code: string;
  title: string;
  room: string;
  category: 'PAINTING' | 'SCULPTURE' | 'HISTORY' | 'ARCHAEOLOGY' | 'CERAMICS';
  layout: 'HERO' | 'SIDE_BY_SIDE';
  description: string;
  image: { file: string; credit: string };
}

export const points: DemoPoint[] = [
  {
    code: 'PAN234',
    title: 'Painéis de São Vicente',
    room: 'Sala da Pintura',
    category: 'PAINTING',
    layout: 'HERO',
    description:
      'Conjunto de seis painéis atribuído a Nuno Gonçalves e pintado por volta de 1470. Junta dezenas de figuras da sociedade portuguesa da época em redor de São Vicente.\n\nO original está no Museu Nacional de Arte Antiga, em Lisboa.',
    image: {
      file: 'paineis-sao-vicente.jpg',
      credit: commons('Nuno Gonçalves', 'domínio público'),
    },
  },
  {
    code: 'MAH234',
    title: 'Gozando os rendimentos',
    room: 'Sala da Pintura',
    category: 'PAINTING',
    layout: 'SIDE_BY_SIDE',
    description:
      'Pintura de José Malhoa (1855-1933), de 1893. Um homem descansa num banco de jardim, apoiado na bengala, com o casario ao fundo.\n\nMalhoa foi um dos nomes maiores do naturalismo português, atento à luz e às cenas do quotidiano.',
    image: {
      file: 'gozando-os-rendimentos.jpg',
      credit: commons('José Malhoa', 'domínio público'),
    },
  },
  {
    code: 'DES234',
    title: 'O Desterrado',
    room: 'Sala da Escultura',
    category: 'SCULPTURE',
    layout: 'SIDE_BY_SIDE',
    description:
      'Escultura em mármore de António Soares dos Reis, feita em Roma em 1872. O jovem sentado, de olhar baixo, representa a saudade de quem está longe da sua terra.\n\nO original está no Museu Nacional Soares dos Reis, no Porto.',
    image: { file: 'o-desterrado.jpg', credit: commons('Joseolgon', 'CC BY-SA 4.0') },
  },
  {
    code: 'GUE234',
    title: 'Guerreiro de Capeludos',
    room: 'Sala da Escultura',
    category: 'ARCHAEOLOGY',
    layout: 'HERO',
    description:
      'Estátua de guerreiro ligada à cultura castreja, os povoados fortificados da Idade do Ferro no Noroeste da Península Ibérica. Repare no escudo redondo, ao centro do corpo.\n\nA fotografia foi tirada em Vila Pouca de Aguiar.',
    image: { file: 'guerreiro-capeludos.jpg', credit: commons('Joseolgon', 'CC BY-SA 4.0') },
  },
  {
    code: 'CUS234',
    title: 'Custódia de Belém',
    room: 'Sala das Artes Decorativas',
    category: 'HISTORY',
    layout: 'SIDE_BY_SIDE',
    description:
      'Peça de ourivesaria em ouro e esmalte, de 1506, atribuída a Gil Vicente. Foi encomendada por D. Manuel I e feita com ouro trazido de Quíloa por Vasco da Gama.\n\nO original está no Museu Nacional de Arte Antiga, em Lisboa.',
    image: { file: 'custodia-belem.jpg', credit: 'Domínio público, via Wikimedia Commons' },
  },
  {
    code: 'AZU234',
    title: 'Grande Panorama de Lisboa',
    room: 'Sala das Artes Decorativas',
    category: 'CERAMICS',
    layout: 'HERO',
    description:
      'Pormenor do Castelo de São Jorge num painel de azulejos de cerca de 1700. O painel completo tem mais de 20 metros e mostra Lisboa antes do terramoto de 1755.\n\nO original está no Museu Nacional do Azulejo, em Lisboa.',
    image: { file: 'panorama-lisboa.jpg', credit: commons('RickMorais', 'CC BY-SA 4.0') },
  },
];

/** A primeira opção é a certa; o script muda-lhes a ordem ao gravar. */
export const challenges = [
  {
    point: 'PAN234',
    title: 'Quantos painéis?',
    question: 'Quantos painéis formam o conjunto?',
    options: ['Seis', 'Três', 'Dez'],
    explanation: 'São seis painéis, dois deles maiores do que os outros.',
    score: 10,
  },
  {
    point: 'DES234',
    title: 'Onde nasceu a obra?',
    question: 'Em que cidade foi feita a escultura?',
    options: ['Roma', 'Paris', 'Porto'],
    explanation: 'Soares dos Reis fez a obra em Roma, em 1872, quando lá estudava.',
    score: 15,
  },
  {
    point: 'CUS234',
    title: 'O ouro da custódia',
    question: 'Que navegador trouxe o ouro usado nesta peça?',
    options: ['Vasco da Gama', 'Pedro Álvares Cabral', 'Bartolomeu Dias'],
    explanation: 'O ouro veio de Quíloa, na costa oriental de África, com Vasco da Gama.',
    score: 10,
  },
  {
    point: 'AZU234',
    title: 'Antes do terramoto',
    question: 'Porque é este painel um documento histórico?',
    options: [
      'Mostra Lisboa antes do terramoto de 1755',
      'É o azulejo mais antigo do mundo',
      'Foi pintado pelo rei',
    ],
    explanation: 'Muitos dos edifícios representados desapareceram em 1755.',
    score: 20,
  },
];

export const trails = [
  {
    name: 'Destaques do museu',
    description: 'As quatro peças a não perder numa primeira visita.',
    durationMinutes: 45,
    points: ['PAN234', 'DES234', 'CUS234', 'AZU234'],
  },
  {
    name: 'Rostos e figuras',
    description: 'Um guerreiro, um exilado e um homem ao sol: três maneiras de mostrar as pessoas.',
    durationMinutes: 25,
    points: ['GUE234', 'DES234', 'MAH234'],
  },
];

export const products = [
  {
    name: 'Catálogo do museu',
    description: 'As seis peças do museu, com textos e fotografias. 96 páginas.',
    category: 'BOOKS',
    price: 18,
    stock: 20,
    image: { file: 'loja-livro.png', credit: ownArt },
  },
  {
    name: 'Caderno de capa dura',
    description: 'Caderno pautado com elástico, para levar na visita. 120 páginas.',
    category: 'STATIONERY',
    price: 9.9,
    stock: 35,
    image: { file: 'loja-caderno.png', credit: ownArt },
  },
  {
    name: 'Conjunto de azulejos',
    description: 'Quatro azulejos decorativos em azul e amarelo, prontos a pendurar.',
    category: 'DECORATION',
    price: 24.5,
    // Para se ver o aviso de stock no carrinho
    stock: 3,
    image: { file: 'loja-azulejo.png', credit: ownArt },
  },
  {
    name: 'Saco de pano',
    description: 'Saco de algodão com o símbolo do museu.',
    category: 'OTHER',
    price: 7.5,
    // Para se ver um produto esgotado
    stock: 0,
    image: { file: 'loja-saco.png', credit: ownArt },
  },
] as const;

export const customers = ['Ana Silva', 'Rui Costa', 'Marta Sousa', 'João Pinto', 'Inês Rocha'];

export const comments = [
  'Gostei muito dos desafios.',
  'Boa visita, mas gostava de ter mais peças.',
  'A informação é clara e rápida de ler.',
  'O percurso dos destaques é perfeito para quem tem pouco tempo.',
];
