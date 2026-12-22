export type Dificuldade = 'facil' | 'medio' | 'dificil';

export interface Celula {
  valor: number; // 0 = vazia, 1..9 = preenchida
  fixa: boolean;
}

export type Grade = Celula[][]; // 9x9

export interface Posicao {
  linha: number; // 0..8
  coluna: number; // 0..8
}

export type FaseJogo = 'jogando' | 'confirmando' | 'vitoria';

export interface EstadoJogo {
  dificuldade: Dificuldade;
  grade: Grade;
  solucao: number[][]; // 9x9
  selecionada: Posicao | null;
  numeroPendente: number | null;
  fase: FaseJogo;
  ajudaAtiva: boolean;
}

export const AJUDA_PADRAO = true;
