import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import {
  BackHandler,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BarraAcoes } from '@/components/BarraAcoes';
import { BotaoGrande } from '@/components/BotaoGrande';
import { ModalConfirmacao } from '@/components/ModalConfirmacao';
import { Tabuleiro } from '@/components/Tabuleiro';
import { TecladoNumerico } from '@/components/TecladoNumerico';
import { TelaVitoria } from '@/components/TelaVitoria';
import { FALAS } from '@/constants/falas';
import { CORES, FONTES, TAMANHOS } from '@/constants/tema';
import { useJogo } from '@/hooks/useJogo';
import type { Dificuldade } from '@/logic/tipos';
import { falar } from '@/services/fala';

const TITULO_DIFICULDADE: Record<Dificuldade, string> = {
  facil: 'FÁCIL',
  medio: 'MÉDIO',
  dificil: 'DIFÍCIL',
};

function parseDificuldade(valor: string | string[] | undefined): Dificuldade {
  if (valor === 'medio' || valor === 'dificil') return valor;
  return 'facil';
}

export default function TelaJogo() {
  useKeepAwake();

  const params = useLocalSearchParams<{
    dificuldade?: string;
    continuar?: string;
  }>();
  const dificuldadeParam = parseDificuldade(params.dificuldade);
  const continuar = params.continuar === '1';

  const { width, height } = useWindowDimensions();
  const larguraTabuleiro = Math.min(
    width - TAMANHOS.MARGEM_TABULEIRO,
    Math.floor(height * 0.46)
  );

  const {
    estado,
    carregando,
    selecionarCelula,
    escolherNumero,
    confirmarSim,
    confirmarNao,
    apagar,
    ouvirLinhaColuna,
    repetirPergunta,
    prepararNovoJogo,
  } = useJogo({ dificuldade: dificuldadeParam, continuar });

  const faseAtual = estado?.fase;

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (faseAtual === 'confirmando') {
          confirmarNao();
          return true;
        }
        if (faseAtual === 'vitoria') {
          void (async () => {
            await prepararNovoJogo();
            router.replace('/');
          })();
          return true;
        }
        falar(FALAS.VOLTAR);
        router.back();
        return true;
      }
    );

    return () => subscription.remove();
  }, [faseAtual, confirmarNao, prepararNovoJogo]);

  function handleVoltar() {
    falar(FALAS.VOLTAR);
    router.back();
  }

  async function handleJogarNovamente() {
    await prepararNovoJogo();
    router.replace('/');
  }

  if (carregando || !estado) {
    return (
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'bottom', 'left', 'right']}
      >
        <View style={styles.carregando}>
          <Text
            maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
            style={styles.textoCarregando}
          >
            Preparando jogo…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const textoStatus = estado.selecionada
    ? `Linha ${estado.selecionada.linha + 1}, coluna ${estado.selecionada.coluna + 1}`
    : 'Toque em uma casa';

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cabecalho}>
          <BotaoGrande
            titulo="VOLTAR"
            variante="branco"
            accessibilityLabel="Voltar para a tela inicial"
            onPress={handleVoltar}
            style={styles.botaoVoltar}
            textStyle={styles.textoVoltar}
          />
          <Text
            maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
            style={styles.textoDificuldade}
          >
            {TITULO_DIFICULDADE[estado.dificuldade]}
          </Text>
        </View>

        <Tabuleiro
          grade={estado.grade}
          selecionada={estado.selecionada}
          ajudaAtiva={estado.ajudaAtiva}
          larguraTotal={larguraTabuleiro}
          onSelecionar={selecionarCelula}
        />

        <Text
          maxFontSizeMultiplier={FONTES.MAX_FONT_MULTIPLIER}
          style={styles.status}
        >
          {textoStatus}
        </Text>

        <View style={styles.controles}>
          <TecladoNumerico onEscolherNumero={escolherNumero} />
          <BarraAcoes
            onApagar={apagar}
            onOuvirLinhaColuna={ouvirLinhaColuna}
          />
        </View>
      </ScrollView>

      <ModalConfirmacao
        visivel={estado.fase === 'confirmando'}
        numero={estado.numeroPendente}
        linha1={(estado.selecionada?.linha ?? 0) + 1}
        coluna1={(estado.selecionada?.coluna ?? 0) + 1}
        onSim={confirmarSim}
        onNao={confirmarNao}
        onRepetir={repetirPergunta}
      />

      <TelaVitoria
        visivel={estado.fase === 'vitoria'}
        onJogarNovamente={handleJogarNovamente}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CORES.BRANCO,
  },
  carregando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  textoCarregando: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_PERGUNTA,
    color: CORES.PRETO,
    textAlign: 'center',
  },
  conteudo: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 8,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  botaoVoltar: {
    minHeight: TAMANHOS.ALVO_TOQUE_MINIMO,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  textoVoltar: {
    fontSize: 26,
  },
  textoDificuldade: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: 30,
    color: CORES.PRETO,
    flex: 1,
    textAlign: 'right',
  },
  status: {
    fontFamily: FONTES.FAMILIA,
    fontWeight: FONTES.PESO_NEGRITO,
    fontSize: FONTES.TAMANHO_STATUS,
    color: CORES.PRETO,
    textAlign: 'center',
  },
  controles: {
    width: '100%',
    gap: 8,
  },
});
