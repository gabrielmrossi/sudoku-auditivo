export function ehValido(
  grade: number[][],
  linha: number,
  coluna: number,
  numero: number
): boolean {
  for (let i = 0; i < 9; i++) {
    if (grade[linha][i] === numero) return false;
    if (grade[i][coluna] === numero) return false;
  }

  const inicioLinha = Math.floor(linha / 3) * 3;
  const inicioColuna = Math.floor(coluna / 3) * 3;
  for (let l = inicioLinha; l < inicioLinha + 3; l++) {
    for (let c = inicioColuna; c < inicioColuna + 3; c++) {
      if (grade[l][c] === numero) return false;
    }
  }

  return true;
}

function encontrarProximaVazia(grade: number[][]): [number, number] | null {
  for (let l = 0; l < 9; l++) {
    for (let c = 0; c < 9; c++) {
      if (grade[l][c] === 0) return [l, c];
    }
  }
  return null;
}

/**
 * Conta o número de soluções válidas de uma grade 9x9 (0 = vazia),
 * parando assim que atingir `limite` (padrão 2, suficiente para testar unicidade).
 */
export function contarSolucoes(gradeOriginal: number[][], limite = 2): number {
  const grade = gradeOriginal.map((linha) => [...linha]);
  let solucoes = 0;

  function resolver(): void {
    if (solucoes >= limite) return;

    const vazia = encontrarProximaVazia(grade);
    if (!vazia) {
      solucoes++;
      return;
    }

    const [linha, coluna] = vazia;
    for (let numero = 1; numero <= 9; numero++) {
      if (ehValido(grade, linha, coluna, numero)) {
        grade[linha][coluna] = numero;
        resolver();
        grade[linha][coluna] = 0;
        if (solucoes >= limite) return;
      }
    }
  }

  resolver();
  return solucoes;
}
