import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BotaoGrande } from '@/components/BotaoGrande';
import { FALAS } from '@/constants/falas';
import { CORES, FONTES } from '@/constants/tema';
import type { Dificuldade } from '@/logic/tipos';
import { temJogoSalvo } from '@/services/armazenamento';
import { falar, pararFala } from '@/services/fala';

export default function TelaInicial() {
  const [temSave, setTemSave] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function verificarSave() {
        const existe = await temJogoSalvo();
        if (ativo) {
          setTemSave(existe);
        }
      }

      void verificarSave();
      falar(FALAS.BEM_VINDO);

      return () => {
        ativo = false;
        pararFala();
      };
    }, [])
  );

  function iniciarJogo(dificuldade: Dificuldade) {
    router.push({
      pathname: '/jogo',
      params: { dificuldade },
    });
  }

  function continuarJogo() {
    falar(FALAS.CONTINUAR);
    router.push({
      pathname: '/jogo',
      params: { continuar: '1' },
    });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.container}
        bounces={false}
      >
        <Text
          maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
          accessibilityRole="header"
          style={styles.titulo}
        >
          SUDOKU
        </Text>

        <View style={styles.botoes}>
          {temSave ? (
            <BotaoGrande
              titulo="CONTINUAR JOGO"
              variante="preto"
              accessibilityLabel={FALAS.CONTINUAR}
              onPress={continuarJogo}
              style={styles.botao}
            />
          ) : null}

          <BotaoGrande
            titulo="FÁCIL"
            variante={temSave ? 'branco' : 'preto'}
            accessibilityLabel={FALAS.BOTAO_FACIL}
            onPress={() => iniciarJogo('facil')}
            style={styles.botao}
          />

          <BotaoGrande
            titulo="MÉDIO"
            variante="branco"
            accessibilityLabel={FALAS.BOTAO_MEDIO}
            onPress={() => iniciarJogo('medio')}
            style={styles.botao}
          />

          <BotaoGrande
            titulo="DIFÍCIL"
            variante="branco"
            accessibilityLabel={FALAS.BOTAO_DIFICIL}
            onPress={() => iniciarJogo('dificil')}
            style={styles.botao}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CORES.BRANCO,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 32,
  },
  titulo: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_TITULO,
    color: CORES.PRETO,
    textAlign: 'center',
  },
  botoes: {
    width: '100%',
    gap: 18,
  },
  botao: {
    minHeight: 88,
    width: '100%',
  },
});
