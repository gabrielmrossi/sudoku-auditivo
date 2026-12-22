import { FALAS } from '@/constants/falas';
import {
  AJUDA_PADRAO,
  type Dificuldade,
  type EstadoJogo,
  type Grade,
} from './tipos';
import {
  conflitos,
  numerosNaColuna,
  numerosNaLinha,
  venceu,
} from './validacao';

export type AcaoJogo =
  | { type: 'CARREGAR_ESTADO'; estado: EstadoJogo }
  | { type: 'SELECIONAR_CELULA'; linha: number; coluna: number }
  | { type: 'ESCOLHER_NUMERO'; numero: number }
  | { type: 'CONFIRMAR_SIM' }
  | { type: 'CONFIRMAR_NAO' }
  | { type: 'APAGAR' }
  | { type: 'OUVIR_LINHA_COLUNA' };

export interface ResultadoTransicao {
  estado: EstadoJogo;
  fala: string | null;
  venceuAgora: boolean;
}

export function criarEstadoInicial(
  dificuldade: Dificuldade,
  grade: Grade,
  solucao: number[][]
): EstadoJogo {
  return {
    dificuldade,
    grade,
    solucao,
    selecionada: null,
    numeroPendente: null,
    fase: 'jogando',
    ajudaAtiva: AJUDA_PADRAO,
  };
}

export function falaCelula(grade: Grade, linha: number, coluna: number): string {
  const celula = grade[linha][coluna];
  const linha1 = linha + 1;
  const coluna1 = coluna + 1;

  if (celula.valor === 0) {
    return FALAS.CELULA_VAZIA(linha1, coluna1);
  }
  if (celula.fixa) {
    return FALAS.CELULA_FIXA(linha1, coluna1, celula.valor);
  }
  return FALAS.CELULA_USUARIO(linha1, coluna1, celula.valor);
}

export function processarAcaoJogo(
  estado: EstadoJogo,
  acao: AcaoJogo
): ResultadoTransicao {
  if (acao.type === 'CARREGAR_ESTADO') {
    return { estado: acao.estado, fala: null, venceuAgora: false };
  }

  if (acao.type === 'CONFIRMAR_SIM') {
    if (
      estado.fase !== 'confirmando' ||
      !estado.selecionada ||
      estado.numeroPendente === null
    ) {
      return { estado, fala: null, venceuAgora: false };
    }

    const { linha, coluna } = estado.selecionada;
    const numero = estado.numeroPendente;

    const novaGrade: Grade = estado.grade.map((row, l) =>
      l === linha
        ? row.map((cel, c) =>
            c === coluna ? { ...cel, valor: numero } : cel
          )
        : row
    );

    const ganhou = venceu(novaGrade);

    if (ganhou) {
      return {
        estado: {
          ...estado,
          grade: novaGrade,
          numeroPendente: null,
          fase: 'vitoria',
        },
        fala: FALAS.VITORIA,
        venceuAgora: true,
      };
    }

    let fala: string = FALAS.NUMERO_COLOCADO(numero);
    if (estado.ajudaAtiva) {
      const conf = conflitos(novaGrade, linha, coluna, numero);
      if (conf.algum) {
        fala = FALAS.CONFLITO_MULTIPLO(numero, conf);
      }
    }

    return {
      estado: {
        ...estado,
        grade: novaGrade,
        numeroPendente: null,
        fase: 'jogando',
      },
      fala,
      venceuAgora: false,
    };
  }

  if (acao.type === 'CONFIRMAR_NAO') {
    if (estado.fase !== 'confirmando') {
      return { estado, fala: null, venceuAgora: false };
    }

    return {
      estado: {
        ...estado,
        numeroPendente: null,
        fase: 'jogando',
      },
      fala: FALAS.CANCELADO,
      venceuAgora: false,
    };
  }

  // Na fase 'confirmando' ou 'vitoria', demais toques são ignorados
  if (estado.fase !== 'jogando') {
    return { estado, fala: null, venceuAgora: false };
  }

  switch (acao.type) {
    case 'SELECIONAR_CELULA': {
      const { linha, coluna } = acao;
      return {
        estado: {
          ...estado,
          selecionada: { linha, coluna },
        },
        fala: falaCelula(estado.grade, linha, coluna),
        venceuAgora: false,
      };
    }

    case 'ESCOLHER_NUMERO': {
      if (!estado.selecionada) {
        return { estado, fala: FALAS.SEM_CELULA, venceuAgora: false };
      }

      const { linha, coluna } = estado.selecionada;
      const celula = estado.grade[linha][coluna];
      if (celula.fixa) {
        return { estado, fala: FALAS.CELULA_FIXA_AVISO, venceuAgora: false };
      }

      const pergunta = FALAS.PERGUNTA_CONFIRMAR(
        acao.numero,
        linha + 1,
        coluna + 1
      );

      return {
        estado: {
          ...estado,
          numeroPendente: acao.numero,
          fase: 'confirmando',
        },
        fala: `${FALAS.NUMERO_SELECIONADO(acao.numero)}. ${pergunta}`,
        venceuAgora: false,
      };
    }

    case 'APAGAR': {
      if (!estado.selecionada) {
        return { estado, fala: FALAS.SEM_CELULA, venceuAgora: false };
      }

      const { linha, coluna } = estado.selecionada;
      const celula = estado.grade[linha][coluna];

      if (celula.fixa) {
        return { estado, fala: FALAS.CELULA_FIXA_AVISO, venceuAgora: false };
      }

      if (celula.valor === 0) {
        return { estado, fala: FALAS.JA_VAZIA, venceuAgora: false };
      }

      const novaGrade: Grade = estado.grade.map((row, l) =>
        l === linha
          ? row.map((cel, c) => (c === coluna ? { ...cel, valor: 0 } : cel))
          : row
      );

      return {
        estado: {
          ...estado,
          grade: novaGrade,
        },
        fala: FALAS.APAGADO(linha + 1, coluna + 1),
        venceuAgora: false,
      };
    }

    case 'OUVIR_LINHA_COLUNA': {
      if (!estado.selecionada) {
        return { estado, fala: FALAS.SEM_CELULA, venceuAgora: false };
      }

      const { linha, coluna } = estado.selecionada;
      const naLinha = numerosNaLinha(estado.grade, linha);
      const naColuna = numerosNaColuna(estado.grade, coluna);

      return {
        estado,
        fala: FALAS.LINHA_COLUNA(linha + 1, coluna + 1, naLinha, naColuna),
        venceuAgora: false,
      };
    }
  }
}

export function jogoReducer(estado: EstadoJogo, acao: AcaoJogo): EstadoJogo {
  return processarAcaoJogo(estado, acao).estado;
}
