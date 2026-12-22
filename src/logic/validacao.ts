import type { Grade } from './tipos';

export interface ResultadoConflito {
  linha: boolean;
  coluna: boolean;
  bloco: boolean;
  algum: boolean;
}

export function conflitos(
  grade: Grade,
  linha: number,
  coluna: number,
  numero: number
): ResultadoConflito {
  if (numero < 1 || numero > 9) {
    return { linha: false, coluna: false, bloco: false, algum: false };
  }

  let conflitoLinha = false;
  let conflitoColuna = false;
  let conflitoBloco = false;

  for (let i = 0; i < 9; i++) {
    if (i !== coluna && grade[linha][i].valor === numero) {
      conflitoLinha = true;
    }
    if (i !== linha && grade[i][coluna].valor === numero) {
      conflitoColuna = true;
    }
  }

  const inicioLinha = Math.floor(linha / 3) * 3;
  const inicioColuna = Math.floor(coluna / 3) * 3;
  for (let l = inicioLinha; l < inicioLinha + 3; l++) {
    for (let c = inicioColuna; c < inicioColuna + 3; c++) {
      if ((l !== linha || c !== coluna) && grade[l][c].valor === numero) {
        conflitoBloco = true;
      }
    }
  }

  return {
    linha: conflitoLinha,
    coluna: conflitoColuna,
    bloco: conflitoBloco,
    algum: conflitoLinha || conflitoColuna || conflitoBloco,
  };
}

export function numerosNaLinha(grade: Grade, linha: number): number[] {
  return grade[linha]
    .map((celula) => celula.valor)
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
}

export function numerosNaColuna(grade: Grade, coluna: number): number[] {
  const numeros: number[] = [];
  for (let l = 0; l < 9; l++) {
    const valor = grade[l][coluna].valor;
    if (valor > 0) numeros.push(valor);
  }
  return numeros.sort((a, b) => a - b);
}

export function estaCompleta(grade: Grade): boolean {
  for (let l = 0; l < 9; l++) {
    for (let c = 0; c < 9; c++) {
      const v = grade[l][c].valor;
      if (v < 1 || v > 9) return false;
    }
  }
  return true;
}

export function venceu(grade: Grade): boolean {
  if (!estaCompleta(grade)) return false;

  for (let l = 0; l < 9; l++) {
    for (let c = 0; c < 9; c++) {
      if (conflitos(grade, l, c, grade[l][c].valor).algum) {
        return false;
      }
    }
  }

  return true;
}
