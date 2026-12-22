import { Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CORES, FONTES, TAMANHOS } from '@/constants/tema';

import { BotaoGrande } from './BotaoGrande';

export interface TelaVitoriaProps {
  visivel: boolean;
  onJogarNovamente: () => void;
}

export function TelaVitoria({ visivel, onJogarNovamente }: TelaVitoriaProps) {
  return (
    <Modal
      visible={visivel}
      transparent={false}
      animationType="none"
      onRequestClose={onJogarNovamente}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.topo}>
          <Text
            maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
            style={styles.titulo}
          >
            PARABÉNS!
          </Text>
          <Text
            maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
            style={styles.subtitulo}
          >
            VOCÊ COMPLETOU O JOGO!
          </Text>
        </View>

        <BotaoGrande
          titulo="JOGAR NOVAMENTE"
          variante="preto"
          onPress={onJogarNovamente}
          accessibilityLabel="Jogar novamente"
          style={styles.botao}
          textStyle={styles.textoBotao}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.BRANCO,
    justifyContent: 'space-between',
    padding: 24,
  },
  topo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  titulo: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_VITORIA,
    color: CORES.PRETO,
    textAlign: 'center',
  },
  subtitulo: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_BOTAO,
    color: CORES.PRETO,
    textAlign: 'center',
  },
  botao: {
    minHeight: TAMANHOS.BOTAO_VITORIA_ALTURA,
    width: '100%',
  },
  textoBotao: {
    fontSize: FONTES.TAMANHO_PERGUNTA,
  },
});
