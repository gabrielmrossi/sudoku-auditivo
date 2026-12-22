import { contarSolucoes, ehValido } from './solver';
import type { Dificuldade, Grade } from './tipos';

export const VAZIAS_POR_DIFICULDADE: Record<Dificuldade, number> = {
  facil: 36,
  medio: 46,
  dificil: 52,
};

function embaralhar<T>(lista: T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function gerarSolucaoCompleta(): number[][] {
  const grade: number[][] = Array.from({ length: 9 }, () => Array(9).fill(0));
  const digitosBase = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  function preencher(indice: number): boolean {
    if (indice === 81) return true;

    const linha = Math.floor(indice / 9);
    const coluna = indice % 9;
    const digitos = embaralhar(digitosBase);

    for (const numero of digitos) {
      if (ehValido(grade, linha, coluna, numero)) {
        grade[linha][coluna] = numero;
        if (preencher(indice + 1)) return true;
        grade[linha][coluna] = 0;
      }
    }

    return false;
  }

  preencher(0);
  return grade;
}

export interface JogoGerado {
  grade: Grade;
  solucao: number[][];
}

export function gerarJogo(dificuldade: Dificuldade): JogoGerado {
  const solucao = gerarSolucaoCompleta();
  const tabuleiro = solucao.map((linha) => [...linha]);
  const alvoVazias = VAZIAS_POR_DIFICULDADE[dificuldade];

  const posicoes = embaralhar(Array.from({ length: 81 }, (_, i) => i));
  let vazias = 0;

  for (const pos of posicoes) {
    if (vazias >= alvoVazias) break;

    const linha = Math.floor(pos / 9);
    const coluna = pos % 9;
    const backup = tabuleiro[linha][coluna];

    tabuleiro[linha][coluna] = 0;

    if (contarSolucoes(tabuleiro, 2) === 1) {
      vazias++;
    } else {
      tabuleiro[linha][coluna] = backup;
    }
  }

  const grade: Grade = tabuleiro.map((linha) =>
    linha.map((valor) => ({
      valor,
      fixa: valor !== 0,
    }))
  );

  return { grade, solucao };
}
