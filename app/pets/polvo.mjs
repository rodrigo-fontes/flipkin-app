// FlipKin · sprite do polvo companheiro (44 × 32, sem metamorfose, #1720).
// Mesmos códigos de especies.mjs: '#' ponto aceso, 'e' olho, 'm' boca, 'a'/'b' tentáculos alternados.
export const POLVO = {
  id: 'polvo',
  nome: { pt: 'Polvo', en: 'Octopus', es: 'Pulpo' },
  fases: [
    {
      id: 'companheiro',
      nome: { pt: 'Companheiro', en: 'Companion', es: 'Compañero' },
      d: [
        '.....######.....',
        '...##......##...',
        '..#..........#..',
        '.#..##....##..#.',
        '.#..ee....ee..#.',
        '.#............#.',
        '..#...mmmm...#..',
        '..#.########.#..',
        '.a.#.#....#.#.b.',
        'a..#..#..#..#..b',
        '.a.#.#....#.#.b.',
        '..b#........#a..',
      ],
    },
  ],
};
