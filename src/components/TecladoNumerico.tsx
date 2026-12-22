import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BORDAS, CORES, FONTES, TAMANHOS } from '@/constants/tema';

export interface TecladoNumericoProps {
  onEscolherNumero: (numero: number) => void;
}

const LINHAS = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];

export function TecladoNumerico({ onEscolherNumero }: TecladoNumericoProps) {
  return (
    <View style={styles.container}>
      {LINHAS.map((grupo, idx) => (
        <View key={idx} style={styles.linha}>
          {grupo.map((numero) => (
            <Pressable
              key={numero}
              onPress={() => onEscolherNumero(numero)}
              accessibilityRole="button"
              accessibilityLabel={`Número ${numero}`}
              style={styles.botao}
            >
              <Text
                maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
                style={styles.texto}
              >
                {numero}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 8,
  },
  linha: {
    flexDirection: 'row',
    gap: 8,
  },
  botao: {
    flex: 1,
    minHeight: TAMANHOS.ALVO_TOQUE_MINIMO,
    backgroundColor: CORES.BRANCO,
    borderWidth: BORDAS.BOTAO,
    borderColor: CORES.PRETO,
    justifyContent: 'center',
    alignItems: 'center',
  },
  texto: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_CELULA,
    color: CORES.PRETO,
    includeFontPadding: false,
  },
});
