import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CORES, FONTES } from '@/constants/tema';

export interface CelulaProps {
  valor: number;
  fixa: boolean;
  selecionada: boolean;
  emConflito: boolean;
  tamanho: number;
  accessibilityLabel: string;
  onPress: () => void;
}

export function Celula({
  valor,
  fixa,
  selecionada,
  emConflito,
  tamanho,
  accessibilityLabel,
  onPress,
}: CelulaProps) {
  const tamanhoFonte = Math.min(FONTES.TAMANHO_CELULA, Math.floor(tamanho * 0.72));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: selecionada }}
      style={[
        styles.container,
        { width: tamanho, height: tamanho },
        selecionada ? styles.fundoPreto : styles.fundoBranco,
      ]}
    >
      {emConflito ? (
        <View
          pointerEvents="none"
          style={[
            styles.marcadorConflito,
            selecionada ? styles.marcadorBranco : styles.marcadorPreto,
          ]}
        />
      ) : null}

      {valor > 0 ? (
        <Text
          maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
          style={[
            styles.texto,
            { fontSize: tamanhoFonte },
            selecionada ? styles.textoBranco : styles.textoPreto,
            !fixa && !selecionada && styles.textoUsuario,
          ]}
        >
          {valor}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  fundoBranco: {
    backgroundColor: CORES.BRANCO,
  },
  fundoPreto: {
    backgroundColor: CORES.PRETO,
  },
  marcadorConflito: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 8,
    height: 8,
  },
  marcadorPreto: {
    backgroundColor: CORES.PRETO,
  },
  marcadorBranco: {
    backgroundColor: CORES.BRANCO,
  },
  texto: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    includeFontPadding: false,
    textAlign: 'center',
  },
  textoPreto: {
    color: CORES.PRETO,
  },
  textoBranco: {
    color: CORES.BRANCO,
  },
  textoUsuario: {
    textDecorationLine: 'underline',
  },
});
