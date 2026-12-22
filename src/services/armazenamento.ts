import AsyncStorage from '@react-native-async-storage/async-storage';

import { AJUDA_PADRAO, type EstadoJogo } from '@/logic/tipos';

const CHAVE_JOGO = '@sudokuvo/jogo_v1';

function ehEstadoValido(dados: unknown): dados is EstadoJogo {
  if (!dados || typeof dados !== 'object') return false;
  const obj = dados as Record<string, unknown>;

  if (
    obj.dificuldade !== 'facil' &&
    obj.dificuldade !== 'medio' &&
    obj.dificuldade !== 'dificil'
  ) {
    return false;
  }

  if (!Array.isArray(obj.grade) || obj.grade.length !== 9) return false;
  if (!Array.isArray(obj.solucao) || obj.solucao.length !== 9) return false;

  for (let l = 0; l < 9; l++) {
    const linhaGrade = obj.grade[l];
    const linhaSolucao = obj.solucao[l];
    if (!Array.isArray(linhaGrade) || linhaGrade.length !== 9) return false;
    if (!Array.isArray(linhaSolucao) || linhaSolucao.length !== 9) return false;

    for (let c = 0; c < 9; c++) {
      const cel = linhaGrade[c];
      if (
        !cel ||
        typeof cel !== 'object' ||
        typeof (cel as { valor?: unknown }).valor !== 'number' ||
        typeof (cel as { fixa?: unknown }).fixa !== 'boolean'
      ) {
        return false;
      }
    }
  }

  return true;
}

export async function salvarJogo(estado: EstadoJogo): Promise<void> {
  try {
    const paraSalvar: EstadoJogo = {
      ...estado,
      numeroPendente: null,
      fase: estado.fase === 'confirmando' ? 'jogando' : estado.fase,
    };
    await AsyncStorage.setItem(CHAVE_JOGO, JSON.stringify(paraSalvar));
  } catch (erro) {
    console.warn('Falha ao salvar jogo:', erro);
  }
}

export async function carregarJogo(): Promise<EstadoJogo | null> {
  try {
    const bruto = await AsyncStorage.getItem(CHAVE_JOGO);
    if (!bruto) return null;

    const analisado: unknown = JSON.parse(bruto);
    if (!ehEstadoValido(analisado)) {
      await limparJogo();
      return null;
    }

    return {
      ...analisado,
      numeroPendente: null,
      fase: 'jogando',
      ajudaAtiva:
        typeof analisado.ajudaAtiva === 'boolean'
          ? analisado.ajudaAtiva
          : AJUDA_PADRAO,
    };
  } catch (erro) {
    console.warn('Falha ao carregar jogo salvo:', erro);
    await limparJogo();
    return null;
  }
}

export async function limparJogo(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CHAVE_JOGO);
  } catch (erro) {
    console.warn('Falha ao limpar jogo salvo:', erro);
  }
}

export async function temJogoSalvo(): Promise<boolean> {
  const salvo = await carregarJogo();
  return salvo !== null;
}
