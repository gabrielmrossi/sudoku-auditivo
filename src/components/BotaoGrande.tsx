import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { BORDAS, CORES, FONTES, TAMANHOS } from '@/constants/tema';

export interface BotaoGrandeProps {
  titulo: string;
  onPress: () => void;
  variante?: 'preto' | 'branco';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
}

export function BotaoGrande({
  titulo,
  onPress,
  variante = 'preto',
  accessibilityLabel,
  style,
  textStyle,
  disabled = false,
}: BotaoGrandeProps) {
  const ehPreto = variante === 'preto';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titulo}
      style={[
        styles.base,
        ehPreto ? styles.preto : styles.branco,
        style,
      ]}
    >
      <Text
        maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
        style={[
          styles.texto,
          ehPreto ? styles.textoBranco : styles.textoPreto,
          textStyle,
        ]}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TAMANHOS.BOTAO_ALTURA_MINIMA,
    minWidth: TAMANHOS.ALVO_TOQUE_MINIMO,
    borderWidth: BORDAS.BOTAO,
    borderColor: CORES.PRETO,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  preto: {
    backgroundColor: CORES.PRETO,
  },
  branco: {
    backgroundColor: CORES.BRANCO,
  },
  texto: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_BOTAO,
    textAlign: 'center',
  },
  textoPreto: {
    color: CORES.PRETO,
  },
  textoBranco: {
    color: CORES.BRANCO,
  },
});
