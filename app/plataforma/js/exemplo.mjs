// FlipKin · dados de exemplo do protótipo da plataforma (Issue #56).
// Cada roteiro traz o pacote do console no formato de `estado_app` (pet, painel, livros, leituras, citacao, cartucho),
// como a função `estado` devolve hoje para um roteiro. Em volta: a pessoa, o cartucho de cada roteiro (semente,
// espécie, número, estado), as notas e as citações, e um catálogo pequeno para montar roteiros.
// Proposta para o código: `estado` passa a devolver { pessoa, roteiros: [{ id, nome, cartucho, estado_app }], notas,
// citacoes }, e o console mostra o estado_app do roteiro que está no console.

const livro = (id, titulo, autor, paginas, pais, extra = {}) => ({
  livro_id: id, edicao_id: `${id}-ed`, titulo, autor, paginas, paginas_contadas: paginas, pais, pais_autor: pais,
  cidade: null, continente: null, secao: null, formato: 'digital', lingua_original: null, nota: null,
  status: 'a_ler', progresso: 0, pagina_atual: 0, inicio: null, ultima: null, fim: null, previsao: null, do_roteiro: true, ...extra,
});

export const PESSOA = { nome: 'Rodrigo', lingua: 'pt', fuso: 'America/Sao_Paulo', meta_minutos_dia: 30, lembrete_hora: '21:00', telegram: true };
export const HOJE = '2026-12-05';

export const CATALOGO = [
  ['noites', 'Noites Brancas', 'Fiódor Dostoiévski', 96, 'RU'], ['crime', 'Crime e Castigo', 'Fiódor Dostoiévski', 592, 'RU'],
  ['idiota', 'O Idiota', 'Fiódor Dostoiévski', 688, 'RU'], ['ivan', 'A Morte de Ivan Ilitch', 'Liev Tolstói', 112, 'RU'],
  ['capote', 'O Capote', 'Nikolai Gógol', 80, 'RU'], ['casmurro', 'Dom Casmurro', 'Machado de Assis', 256, 'BR'],
  ['bras', 'Memórias Póstumas de Brás Cubas', 'Machado de Assis', 240, 'BR'], ['alienista', 'O Alienista', 'Machado de Assis', 96, 'BR'],
  ['quincas', 'Quincas Borba', 'Machado de Assis', 304, 'BR'], ['orgulho', 'Orgulho e Preconceito', 'Jane Austen', 424, 'GB'],
  ['pequeno', 'O Pequeno Príncipe', 'Antoine de Saint-Exupéry', 96, 'FR'], ['metamorfose', 'A Metamorfose', 'Franz Kafka', 104, 'CZ'],
  ['quixote', 'Dom Quixote', 'Miguel de Cervantes', 1248, 'ES'], ['moby', 'Moby Dick', 'Herman Melville', 656, 'US'],
  ['solidao', 'Cem Anos de Solidão', 'Gabriel García Márquez', 448, 'CO'], ['vidas', 'Vidas Secas', 'Graciliano Ramos', 176, 'BR'],
].map(([id, titulo, autor, paginas, pais]) => ({ id, titulo, autor, paginas, pais }));

const russos = [
  livro('noites', 'Noites Brancas', 'Fiódor Dostoiévski', 96, 'RU', { secao: 'Contos e novelas', status: 'lendo', progresso: 0.6875, pagina_atual: 66, inicio: '2026-11-28', ultima: '2026-12-04', previsao: '2026-12-12' }),
  livro('capote', 'O Capote', 'Nikolai Gógol', 80, 'RU', { secao: 'Contos e novelas', status: 'lido', progresso: 1, pagina_atual: 80, inicio: '2026-11-20', ultima: '2026-11-27', fim: '2026-11-27', nota: 5 }),
  livro('ivan', 'A Morte de Ivan Ilitch', 'Liev Tolstói', 112, 'RU', { secao: 'Contos e novelas' }),
  livro('crime', 'Crime e Castigo', 'Fiódor Dostoiévski', 592, 'RU', { secao: 'Romances' }),
  livro('idiota', 'O Idiota', 'Fiódor Dostoiévski', 688, 'RU', { secao: 'Romances' }),
].map((l, i) => ({ ...l, posicao: i + 1 }));

const ferias = [
  livro('alienista', 'O Alienista', 'Machado de Assis', 96, 'BR', { status: 'lido', progresso: 1, pagina_atual: 96, fim: '2026-07-06', nota: 5 }),
  livro('casmurro', 'Dom Casmurro', 'Machado de Assis', 256, 'BR', { status: 'lido', progresso: 1, pagina_atual: 256, fim: '2026-07-18', nota: 5 }),
  livro('bras', 'Memórias Póstumas de Brás Cubas', 'Machado de Assis', 240, 'BR', { status: 'lido', progresso: 1, pagina_atual: 240, fim: '2026-07-29', nota: 4 }),
].map((l, i) => ({ ...l, posicao: i + 1 }));

const mundo = ['orgulho', 'quixote', 'moby', 'solidao'].map((id, i) => {
  const c = CATALOGO.find((x) => x.id === id);
  return { ...livro(c.id, c.titulo, c.autor, c.paginas, c.pais), posicao: i + 1 };
});

const painel = (livros, extra) => {
  const total = livros.reduce((s, l) => s + l.paginas, 0), lidas = livros.reduce((s, l) => s + l.pagina_atual, 0);
  return {
    hoje: HOJE, pct: total ? lidas / total : 0, lidas, paginasRoteiro: total, livrosTotal: livros.length,
    livrosLidos: livros.filter((l) => l.status === 'lido').length, lendo: livros.filter((l) => l.status === 'lendo').length,
    mes: 0, media: 0, sequencia: 0, maiorSequencia: 0, diasLeitura: 0, saldoFolgas: 0, situacao: null, previsao: null, ...extra,
  };
};

export const ROTEIROS = [
  {
    id: 'r-russos', nome: 'Clássicos russos',
    cartucho: { semente: 'rodrigo-1', especie: 'mariposa', numero: 1, estado: 'andamento', no_console: true },
    estado_app: {
      fuso: PESSOA.fuso, hoje: HOJE, agora: `${HOJE}T09:00:00-03:00`,
      pet: { fase: 'lagarta', faixa: 'lagarta', nFase: 2, estado: 'fome', fome: 1, humor: 3, energia: 1, sabedoria: 0, listras: 0, progresso: 0.33, sequencia: 4, diasSemLeitura: 1, ultimaLeitura: '2026-12-04T21:10:00-03:00', ligado: true, casa: 'Rússia' },
      painel: painel(russos, { mes: 96, media: 12, sequencia: 4, maiorSequencia: 9, diasLeitura: 11, saldoFolgas: 1, situacao: 'No ritmo', previsao: '2027-03-18', meta: '2027-03-31', necessarias: 13, hojePaginas: 0, semana: [14, 12, 14, 0, 9, 12, 0] }),
      livros: russos,
      leituras: [
        { dia: '2026-12-02', pagina: 40, sessao: 14, livro_id: 'noites', do_roteiro: true, avulso: false, momento: '2026-12-02T21:00:00-03:00' },
        { dia: '2026-12-03', pagina: 52, sessao: 12, livro_id: 'noites', do_roteiro: true, avulso: false, momento: '2026-12-03T22:00:00-03:00' },
        { dia: '2026-12-04', pagina: 66, sessao: 14, livro_id: 'noites', do_roteiro: true, avulso: false, momento: '2026-12-04T21:10:00-03:00' },
      ],
      citacao: null,
      cartucho: { ligado: true, desligou_em: null }, medicoes: [],
    },
  },
  {
    id: 'r-mundo', nome: 'Volta ao mundo',
    cartucho: { semente: 'rodrigo-2', especie: 'tritao', numero: 2, estado: 'vazio' },
    estado_app: {
      fuso: PESSOA.fuso, hoje: HOJE, agora: `${HOJE}T09:00:00-03:00`,
      pet: { fase: 'ovo', faixa: 'ovo', nFase: 0, estado: 'dormindo', fome: 0, humor: 2, energia: 4, sabedoria: 0, listras: 0, progresso: 0, sequencia: 0, diasSemLeitura: 0, ligado: true },
      painel: painel(mundo), livros: mundo, leituras: [], citacao: null, cartucho: { ligado: true, desligou_em: null }, medicoes: [],
    },
  },
  {
    id: 'r-ferias', nome: 'Férias de julho',
    cartucho: { semente: 'rodrigo-3', especie: 'joaninha', numero: 3, estado: 'concluido', data: '29/07/2026' },
    estado_app: {
      fuso: PESSOA.fuso, hoje: HOJE, agora: `${HOJE}T09:00:00-03:00`,
      pet: { fase: 'joaninha', faixa: 'joaninha', nFase: 4, estado: 'feliz', fome: 4, humor: 4, energia: 4, sabedoria: 4, listras: 3, progresso: 1, sequencia: 0, diasSemLeitura: 129, ligado: true },
      painel: painel(ferias, { situacao: 'Concluído', diasLeitura: 24, maiorSequencia: 15 }),
      livros: ferias, leituras: [],
      citacao: { texto: 'Olhos de cigana oblíqua e dissimulada.', livro: 'Dom Casmurro', autor: 'Machado de Assis' },
      cartucho: { ligado: true, desligou_em: null }, medicoes: [],
    },
  },
];

// Notas: escritas para o exemplo. Citações: trechos de Machado de Assis (domínio público).
export const NOTAS = [
  { id: 'n1', roteiro_id: 'r-russos', livro_id: 'noites', pagina: 41, dia: '2026-12-02', texto: 'O narrador fala com a cidade como se fosse uma pessoa. As casas cumprimentam ele.' },
  { id: 'n2', roteiro_id: 'r-russos', livro_id: 'noites', pagina: 60, dia: '2026-12-04', texto: 'Quatro noites e uma manhã: a estrutura toda cabe numa semana.' },
  { id: 'n3', roteiro_id: 'r-russos', livro_id: 'capote', pagina: 80, dia: '2026-11-27', texto: 'O final fantástico muda o tom do conto inteiro.' },
  { id: 'n4', roteiro_id: 'r-ferias', livro_id: 'casmurro', pagina: 230, dia: '2026-07-17', texto: 'Capitu traiu ou não? O livro não responde, e é de propósito.' },
];
export const CITACOES = [
  { id: 'c1', roteiro_id: 'r-ferias', livro_id: 'casmurro', pagina: 64, dia: '2026-07-10', cor: 'amarelo', favorita: true, texto: 'Olhos de cigana oblíqua e dissimulada.' },
  { id: 'c2', roteiro_id: 'r-ferias', livro_id: 'bras', pagina: 5, dia: '2026-07-19', cor: 'verde', texto: 'Ao verme que primeiro roeu as frias carnes do meu cadáver dedico como saudosa lembrança estas memórias póstumas.' },
];
// A página que o marca-texto do app mostra (texto escrito para o exemplo).
export const PAGINA_FOTO = [
  'Naquela noite a cidade parecia mais larga, e as pontes',
  'se estendiam sobre a água como se esperassem alguém.',
  'Caminhei devagar, contando as janelas acesas,',
  'e pensei que cada uma guardava uma história inteira.',
  'Nenhuma delas era minha, e mesmo assim eu as conhecia.',
  'Há coisas que só se entendem à noite, quando ninguém',
  'está olhando, e a gente pode ser um pouco mais leve.',
];

// Livros da estante que não estão em roteiro (avulsos), e a Lista de Desejos.
export const AVULSOS = [
  { livro_id: 'pequeno', titulo: 'O Pequeno Príncipe', autor: 'Antoine de Saint-Exupéry', paginas: 96, pais: 'FR', status: 'lido', progresso: 1, pagina_atual: 96, fim: '2026-10-02' },
  { livro_id: 'metamorfose', titulo: 'A Metamorfose', autor: 'Franz Kafka', paginas: 104, pais: 'CZ', status: 'abandonado', progresso: 0.3, pagina_atual: 31 },
  { livro_id: 'vidas', titulo: 'Vidas Secas', autor: 'Graciliano Ramos', paginas: 176, pais: 'BR', status: 'a_ler', progresso: 0, pagina_atual: 0 },
];
export const DESEJOS = [
  { livro_id: 'quincas', titulo: 'Quincas Borba', autor: 'Machado de Assis', paginas: 304, pais: 'BR' },
  { livro_id: 'solidao', titulo: 'Cem Anos de Solidão', autor: 'Gabriel García Márquez', paginas: 448, pais: 'CO' },
];
// Conquistas de exemplo (as regras de verdade ficam na aba Banco de dados do plano).
export const CONQUISTAS = [
  { nome: 'Primeira página', data: '02/09', cor: '#4fae32', marca: '1', ganha: true },
  { nome: 'Uma semana sem falhar', data: '15/09', cor: '#ffd23f', marca: '7', ganha: true },
  { nome: 'Mil páginas', data: '30/10', cor: '#3aa6e8', marca: '1K', ganha: true },
  { nome: 'Volta ao mundo', progresso: '6 de 20 países', cor: '#8f82ff', marca: '◍', ganha: false },
  { nome: 'Maratona', progresso: '190 de 300 págs.', cor: '#e85a3c', marca: '▲', ganha: false },
  { nome: 'Prato limpo', data: '05/09', cor: '#3aa6e8', marca: '✓', ganha: true },
  { nome: 'Biblioteca de cinco', data: '20/10', cor: '#ffd23f', marca: '5', ganha: true },
  { nome: '???', progresso: 'conquista secreta', cor: 'transparent', marca: '?', ganha: false },
  { nome: 'Fim de semana literário', data: '12/10', cor: '#4fae32', marca: 'S', ganha: true },
];
