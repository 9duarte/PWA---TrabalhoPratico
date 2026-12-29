/** Título e descrição de cada página, por endereço. O teste confirma que não falta nenhuma. */
interface PageMeta {
  title: string;
  /** Só no guia: o backoffice não aparece nos motores de pesquisa. */
  description?: string;
}

export const SITE_NAME = 'Guia do Museu';
export const DEFAULT_DESCRIPTION =
  'Guia digital do museu: salas, peças, percursos, desafios e loja.';

// As páginas de uma sala, peça, percurso, produto ou desafio trocam isto pelo nome quando ele chega
export const pageMeta: Record<string, PageMeta> = {
  '/': { title: 'Início', description: DEFAULT_DESCRIPTION },
  '/salas': { title: 'Salas', description: 'As salas do museu e as peças de cada uma.' },
  '/salas/:id': { title: 'Sala' },
  '/pontos': {
    title: 'Pontos de interesse',
    description: 'Todas as peças do museu, com pesquisa por nome.',
  },
  '/p/:code': { title: 'Ponto de interesse' },
  '/percursos': {
    title: 'Percursos',
    description: 'Visitas sugeridas ao museu, com duração, desafios e uma distinção no fim.',
  },
  '/percursos/:id': { title: 'Percurso' },
  '/qr': { title: 'Ler QR Code', description: 'Leia o código junto a uma peça para a conhecer.' },
  '/visita': { title: 'A minha visita', description: 'O progresso e as distinções da visita.' },
  '/desafios/:id': { title: 'Desafio' },
  '/mais': { title: 'Mais', description: 'Loja, encomendas, contacto e avaliação da visita.' },
  '/loja': {
    title: 'Loja do museu',
    description: 'Livros, papelaria e decoração, para encomendar e levantar no museu.',
  },
  '/loja/:id': { title: 'Produto' },
  '/carrinho': { title: 'Carrinho', description: 'Os produtos escolhidos na loja do museu.' },
  '/finalizar': { title: 'Finalizar encomenda', description: 'Concluir a encomenda da loja.' },
  '/encomendas': { title: 'As minhas encomendas', description: 'O estado das suas encomendas.' },
  '/chat': { title: 'Falar com o museu', description: 'Tire dúvidas com a equipa do museu.' },
  '/avaliar': { title: 'Avaliar a visita', description: 'Diga-nos o que achou da visita.' },

  '/login': { title: 'Iniciar sessão' },
  '/login/qr': { title: 'Iniciar sessão com QR Code' },
  '/registo': { title: 'Pedir acesso' },
  '/admin': { title: 'Dashboard' },
  '/admin/museu': { title: 'Museu' },
  '/admin/salas': { title: 'Gerir salas' },
  '/admin/pontos': { title: 'Gerir pontos de interesse' },
  '/admin/percursos': { title: 'Gerir percursos' },
  '/admin/desafios': { title: 'Gerir desafios' },
  '/admin/layouts': { title: 'Modelos de apresentação' },
  '/admin/produtos': { title: 'Gerir produtos' },
  '/admin/encomendas': { title: 'Gerir encomendas' },
  '/admin/conversas': { title: 'Conversas' },
  '/admin/satisfacao': { title: 'Satisfação' },
  '/admin/utilizadores': { title: 'Funcionários' },
  '/admin/pedidos': { title: 'Pedidos de acesso' },
  '/admin/perfil': { title: 'O meu perfil' },
};
