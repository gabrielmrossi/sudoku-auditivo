import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BORDAS, CORES, FONTES, TAMANHOS } from '@/constants/tema';

export interface ModalConfirmacaoProps {
  visivel: boolean;
  numero: number | null;
  linha1: number;
  coluna1: number;
  onSim: () => void;
  onNao: () => void;
  onRepetir: () => void;
}

export function ModalConfirmacao({
  visivel,
  numero,
  linha1,
  coluna1,
  onSim,
  onNao,
  onRepetir,
}: ModalConfirmacaoProps) {
  const pergunta =
    numero !== null
      ? `Colocar o número ${numero} na linha ${linha1}, coluna ${coluna1}?`
      : '';

  return (
    <Modal
      visible={visivel}
      transparent={false}
      animationType="none"
      onRequestClose={onNao}
    >
      <SafeAreaView style={styles.container}>
        <Pressable
          onPress={onRepetir}
          accessibilityRole="button"
          accessibilityLabel={`${pergunta} Toque para repetir a pergunta.`}
          style={styles.areaPergunta}
        >
          <Text
            maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
            style={styles.pergunta}
          >
            {pergunta}
          </Text>
          <Text
            maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
            style={styles.dicaRepetir}
          >
            (TOQUE AQUI PARA OUVIR DE NOVO)
          </Text>
        </Pressable>

        <View style={styles.botoes}>
          <Pressable
            onPress={onSim}
            accessibilityRole="button"
            accessibilityLabel="Sim"
            style={[styles.botao, styles.botaoSim]}
          >
            <Text
              maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
              style={[styles.textoBotao, styles.textoBranco]}
            >
              SIM
            </Text>
          </Pressable>

          <Pressable
            onPress={onNao}
            accessibilityRole="button"
            accessibilityLabel="Não"
            style={[styles.botao, styles.botaoNao]}
          >
            <Text
              maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
              style={[styles.textoBotao, styles.textoPreto]}
            >
              NÃO
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.BRANCO,
    justifyContent: 'space-between',
    padding: 20,
  },
  areaPergunta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  pergunta: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_PERGUNTA,
    color: CORES.PRETO,
    textAlign: 'center',
    marginBottom: 16,
  },
  dicaRepetir: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: 20,
    color: CORES.PRETO,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  botoes: {
    flexDirection: 'row',
    gap: 16,
    paddingBottom: 12,
  },
  botao: {
    flex: 1,
    minHeight: TAMANHOS.BOTAO_MODAL_ALTURA,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: BORDAS.BOTAO_MODAL,
    borderColor: CORES.PRETO,
  },
  botaoSim: {
    backgroundColor: CORES.PRETO,
  },
  botaoNao: {
    backgroundColor: CORES.BRANCO,
  },
  textoBotao: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_TITULO,
  },
  textoBranco: {
    color: CORES.BRANCO,
  },
  textoPreto: {
    color: CORES.PRETO,
  },
});
