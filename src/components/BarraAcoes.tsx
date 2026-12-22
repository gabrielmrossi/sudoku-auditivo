import { StyleSheet, View } from 'react-native';

import { TAMANHOS } from '@/constants/tema';

import { BotaoGrande } from './BotaoGrande';

export interface BarraAcoesProps {
  onApagar: () => void;
  onOuvirLinhaColuna: () => void;
}

export function BarraAcoes({
  onApagar,
  onOuvirLinhaColuna,
}: BarraAcoesProps) {
  return (
    <View style={styles.container}>
      <BotaoGrande
        titulo="APAGAR"
        variante="branco"
        onPress={onApagar}
        accessibilityLabel="Apagar número da casa selecionada"
        style={styles.botaoApagar}
        textStyle={styles.textoBotao}
      />
      <BotaoGrande
        titulo="OUVIR LINHA E COLUNA"
        variante="preto"
        onPress={onOuvirLinhaColuna}
        accessibilityLabel="Ouvir linha e coluna"
        style={styles.botaoOuvir}
        textStyle={styles.textoBotao}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
  },
  botaoApagar: {
    flex: 1,
    minHeight: TAMANHOS.BOTAO_ALTURA_MINIMA,
    paddingHorizontal: 8,
  },
  botaoOuvir: {
    flex: 1.6,
    minHeight: TAMANHOS.BOTAO_ALTURA_MINIMA,
    paddingHorizontal: 8,
  },
  textoBotao: {
    fontSize: 24,
  },
});
