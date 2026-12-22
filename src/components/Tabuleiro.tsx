import { StyleSheet, View } from 'react-native';

import { BORDAS, CORES } from '@/constants/tema';
import { falaCelula } from '@/logic/jogoReducer';
import type { Grade, Posicao } from '@/logic/tipos';
import { conflitos } from '@/logic/validacao';

import { Celula } from './Celula';

export interface TabuleiroProps {
  grade: Grade;
  selecionada: Posicao | null;
  ajudaAtiva: boolean;
  larguraTotal: number;
  onSelecionar: (linha: number, coluna: number) => void;
}

export function Tabuleiro({
  grade,
  selecionada,
  ajudaAtiva,
  larguraTotal,
  onSelecionar,
}: TabuleiroProps) {
  // Desconta borda externa (2*8), 2 divisórias 3x3 (2*6) e 6 divisórias simples (6*2)
  const totalBordas =
    BORDAS.EXTERNA_TABULEIRO * 2 +
    BORDAS.BLOCO_3X3 * 2 +
    BORDAS.CELULA * 6;
  const tamanhoCelula = Math.floor((larguraTotal - totalBordas) / 9);

  return (
    <View style={styles.tabuleiro}>
      {grade.map((linha, l) => (
        <View
          key={l}
          style={[
            styles.linha,
            l > 0 &&
              (l % 3 === 0 ? styles.divisoriaBlocoTopo : styles.divisoriaCelulaTopo),
          ]}
        >
          {linha.map((celula, c) => {
            const estaSelecionada =
              selecionada?.linha === l && selecionada?.coluna === c;
            const emConflito =
              ajudaAtiva &&
              celula.valor > 0 &&
              conflitos(grade, l, c, celula.valor).algum;

            return (
              <View
                key={c}
                style={
                  c > 0
                    ? c % 3 === 0
                      ? styles.divisoriaBlocoEsquerda
                      : styles.divisoriaCelulaEsquerda
                    : undefined
                }
              >
                <Celula
                  valor={celula.valor}
                  fixa={celula.fixa}
                  selecionada={estaSelecionada}
                  emConflito={emConflito}
                  tamanho={tamanhoCelula}
                  accessibilityLabel={falaCelula(grade, l, c)}
                  onPress={() => onSelecionar(l, c)}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tabuleiro: {
    borderWidth: BORDAS.EXTERNA_TABULEIRO,
    borderColor: CORES.PRETO,
    backgroundColor: CORES.BRANCO,
    alignSelf: 'center',
  },
  linha: {
    flexDirection: 'row',
  },
  divisoriaCelulaTopo: {
    borderTopWidth: BORDAS.CELULA,
    borderTopColor: CORES.PRETO,
  },
  divisoriaBlocoTopo: {
    borderTopWidth: BORDAS.BLOCO_3X3,
    borderTopColor: CORES.PRETO,
  },
  divisoriaCelulaEsquerda: {
    borderLeftWidth: BORDAS.CELULA,
    borderLeftColor: CORES.PRETO,
  },
  divisoriaBlocoEsquerda: {
    borderLeftWidth: BORDAS.BLOCO_3X3,
    borderLeftColor: CORES.PRETO,
  },
});
