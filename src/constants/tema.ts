import { Platform } from 'react-native';

export const CORES = {
  PRETO: '#000000',
  BRANCO: '#FFFFFF',
} as const;

export const FONTES = {
  FAMILIA: Platform.select({
    android: 'sans-serif',
    ios: 'System',
    default: 'sans-serif',
  }),
  PESO_NEGRITO: '900' as const,
  TAMANHO_CELULA: 40,
  TAMANHO_STATUS: 28,
  TAMANHO_BOTAO: 32,
  TAMANHO_PERGUNTA: 36,
  TAMANHO_TITULO: 48,
  TAMANHO_VITORIA: 56,
  MAX_FONT_MULTIPLIER: 1.3,
} as const;

export const BORDAS = {
  CELULA: 2,
  BLOCO_3X3: 6,
  EXTERNA_TABULEIRO: 8,
  SELECIONADA_EXTERNA: 3,
  SELECIONADA_INTERNA: 2,
  CONFLITO: 5,
  BOTAO: 4,
  BOTAO_MODAL: 6,
} as const;

export const TAMANHOS = {
  ALVO_TOQUE_MINIMO: 64,
  BOTAO_ALTURA_MINIMA: 72,
  BOTAO_MODAL_ALTURA: 120,
  BOTAO_VITORIA_ALTURA: 140,
  MARGEM_TABULEIRO: 16,
} as const;
