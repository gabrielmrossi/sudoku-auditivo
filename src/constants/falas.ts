import type { Dificuldade } from '@/logic/tipos';

const NOME_DIFICULDADE: Record<Dificuldade, string> = {
  facil: 'fácil',
  medio: 'médio',
  dificil: 'difícil',
};

function formatarListaNumeros(numeros: number[]): string {
  if (numeros.length === 0) return 'nenhum número';
  return numeros.join(', ');
}

function juntarComE(itens: string[]): string {
  if (itens.length === 0) return '';
  if (itens.length === 1) return itens[0];
  if (itens.length === 2) return `${itens[0]} e ${itens[1]}`;
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;
}

export const FALAS = {
  BEM_VINDO: 'Sudoku. Escolha a dificuldade: Fácil, Médio ou Difícil.',
  BOTAO_FACIL: 'Fácil',
  BOTAO_MEDIO: 'Médio',
  BOTAO_DIFICIL: 'Difícil',
  CONTINUAR: 'Continuar jogo anterior',
  PREPARANDO: 'Preparando o jogo. Aguarde.',
  JOGO_PRONTO: (dificuldade: Dificuldade): string =>
    `Jogo ${NOME_DIFICULDADE[dificuldade]} pronto. Toque em uma casa para começar.`,

  CELULA_VAZIA: (linha1: number, coluna1: number): string =>
    `Linha ${linha1}, coluna ${coluna1}, vazia`,
  CELULA_FIXA: (linha1: number, coluna1: number, numero: number): string =>
    `Linha ${linha1}, coluna ${coluna1}, número ${numero}, fixo`,
  CELULA_USUARIO: (linha1: number, coluna1: number, numero: number): string =>
    `Linha ${linha1}, coluna ${coluna1}, número ${numero}`,

  NUMERO_SELECIONADO: (numero: number): string => `${numero}`,
  PERGUNTA_CONFIRMAR: (
    numero: number,
    linha1: number,
    coluna1: number
  ): string =>
    `Colocar o número ${numero} na linha ${linha1}, coluna ${coluna1}? Toque em Sim ou Não.`,

  NUMERO_COLOCADO: (numero: number): string => `Número ${numero} colocado`,
  CONFLITO_LINHA: (numero: number): string =>
    `Número ${numero} colocado. Atenção: já existe um ${numero} nesta linha.`,
  CONFLITO_COLUNA: (numero: number): string =>
    `Número ${numero} colocado. Atenção: já existe um ${numero} nesta coluna.`,
  CONFLITO_BLOCO: (numero: number): string =>
    `Número ${numero} colocado. Atenção: já existe um ${numero} neste quadrado.`,
  CONFLITO_MULTIPLO: (
    numero: number,
    opcoes: { linha: boolean; coluna: boolean; bloco: boolean }
  ): string => {
    const locais: string[] = [];
    if (opcoes.linha) locais.push('linha');
    if (opcoes.coluna) locais.push('coluna');
    if (opcoes.bloco) locais.push('quadrado');

    if (locais.length === 1) {
      if (opcoes.linha) return FALAS.CONFLITO_LINHA(numero);
      if (opcoes.coluna) return FALAS.CONFLITO_COLUNA(numero);
      return FALAS.CONFLITO_BLOCO(numero);
    }

    return `Número ${numero} colocado. Atenção: já existe um ${numero} na mesma ${juntarComE(locais)}.`;
  },

  CANCELADO: 'Cancelado',
  SEM_CELULA: 'Primeiro toque em uma casa do tabuleiro.',
  CELULA_FIXA_AVISO: 'Esta casa é fixa e não pode ser mudada.',
  JA_VAZIA: 'Esta casa já está vazia.',
  APAGADO: (linha1: number, coluna1: number): string =>
    `Número apagado da linha ${linha1}, coluna ${coluna1}`,

  LINHA_COLUNA: (
    linha1: number,
    coluna1: number,
    numerosLinha: number[],
    numerosColuna: number[]
  ): string =>
    `Linha ${linha1}: ${formatarListaNumeros(numerosLinha)}. Coluna ${coluna1}: ${formatarListaNumeros(numerosColuna)}.`,

  VITORIA: 'Parabéns! Você completou o jogo!',
  BOTAO_JOGAR_NOVAMENTE: 'Jogar novamente',
  NOVO_JOGO: 'Escolha a dificuldade.',
  VOLTAR: 'Voltando ao início',
} as const;
