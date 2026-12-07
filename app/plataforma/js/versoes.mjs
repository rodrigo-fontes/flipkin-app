// Versões do FlipKin: cada peça tem a sua, no formato maior.menor.correção (Issue #452). Aqui ficam o bot, o app e o pet
// (console, app/plataforma/console/console.js, que repete o número em VERSAO_PET; o teste confere que são iguais).
// Quem muda uma peça sobe o número dela: correção (1.0.0 → 1.0.1), novidade (1.0.0 → 1.1.0), mudança que quebra (→ 2.0.0).
// O bot antigo terminou em 4.49.0; o bot novo começa em 5.0.0. O nome do cache antigo do console (traca-vNN) deixou de existir:
// o aviso de versão nova do console agora compara a VERSAO_PET.
export const VERSAO_BOT = '5.0.1';
export const VERSAO_APP = '1.13.0';
export const VERSAO_PET = '1.2.1';
