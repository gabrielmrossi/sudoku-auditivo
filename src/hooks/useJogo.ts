import { useCallback, useEffect, useRef, useState } from 'react';

import { FALAS } from '@/constants/falas';
import { gerarJogo } from '@/logic/gerador';
import {
  criarEstadoInicial,
  processarAcaoJogo,
  type AcaoJogo,
} from '@/logic/jogoReducer';
import type { Dificuldade, EstadoJogo } from '@/logic/tipos';
import { carregarJogo, limparJogo, salvarJogo } from '@/services/armazenamento';
import { falar, pararFala } from '@/services/fala';
import {
  liberarPalmas,
  pararPalmas,
  precarregarPalmas,
  tocarPalmas,
} from '@/services/som';

export interface OpcoesUseJogo {
  dificuldade: Dificuldade;
  continuar: boolean;
}

export function useJogo({ dificuldade, continuar }: OpcoesUseJogo) {
  const [estado, setEstado] = useState<EstadoJogo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const estadoRef = useRef<EstadoJogo | null>(null);

  useEffect(() => {
    estadoRef.current = estado;
  }, [estado]);

  useEffect(() => {
    let ativo = true;
    void precarregarPalmas();

    async function inicializar() {
      setCarregando(true);
      falar(FALAS.PREPARANDO);

      if (continuar) {
        const salvo = await carregarJogo();
        if (!ativo) return;
        if (salvo) {
          setEstado(salvo);
          setCarregando(false);
          falar(FALAS.JOGO_PRONTO(salvo.dificuldade));
          return;
        }
      }

      // Permite renderizar "Preparando jogo..." antes de gerar de forma síncrona
      setTimeout(() => {
        if (!ativo) return;
        const { grade, solucao } = gerarJogo(dificuldade);
        const inicial = criarEstadoInicial(dificuldade, grade, solucao);
        void limparJogo();
        setEstado(inicial);
        setCarregando(false);
        falar(FALAS.JOGO_PRONTO(dificuldade));
      }, 0);
    }

    void inicializar();

    return () => {
      ativo = false;
      pararFala();
      liberarPalmas();
    };
  }, [dificuldade, continuar]);

  // Salvamento automático após cada mudança de grade
  const gradeAtual = estado?.grade;
  const faseAtual = estado?.fase;
  useEffect(() => {
    const atual = estadoRef.current;
    if (!atual || !gradeAtual) return;
    if (faseAtual === 'vitoria') {
      void limparJogo();
      return;
    }
    void salvarJogo(atual);
  }, [gradeAtual, faseAtual]);

  const despachar = useCallback((acao: AcaoJogo) => {
    const atual = estadoRef.current;
    if (!atual) return;

    const { estado: proximo, fala, venceuAgora } = processarAcaoJogo(
      atual,
      acao
    );

    if (proximo !== atual) {
      estadoRef.current = proximo;
      setEstado(proximo);
    }

    if (venceuAgora) {
      void tocarPalmas();
    }

    if (fala) {
      falar(fala);
    }
  }, []);

  const selecionarCelula = useCallback(
    (linha: number, coluna: number) => {
      despachar({ type: 'SELECIONAR_CELULA', linha, coluna });
    },
    [despachar]
  );

  const escolherNumero = useCallback(
    (numero: number) => {
      despachar({ type: 'ESCOLHER_NUMERO', numero });
    },
    [despachar]
  );

  const confirmarSim = useCallback(() => {
    despachar({ type: 'CONFIRMAR_SIM' });
  }, [despachar]);

  const confirmarNao = useCallback(() => {
    despachar({ type: 'CONFIRMAR_NAO' });
  }, [despachar]);

  const apagar = useCallback(() => {
    despachar({ type: 'APAGAR' });
  }, [despachar]);

  const ouvirLinhaColuna = useCallback(() => {
    despachar({ type: 'OUVIR_LINHA_COLUNA' });
  }, [despachar]);

  const repetirPergunta = useCallback(() => {
    const atual = estadoRef.current;
    if (
      !atual ||
      atual.fase !== 'confirmando' ||
      !atual.selecionada ||
      atual.numeroPendente === null
    ) {
      return;
    }
    falar(
      FALAS.PERGUNTA_CONFIRMAR(
        atual.numeroPendente,
        atual.selecionada.linha + 1,
        atual.selecionada.coluna + 1
      )
    );
  }, []);

  const prepararNovoJogo = useCallback(async () => {
    pararPalmas();
    await limparJogo();
    falar(FALAS.NOVO_JOGO);
  }, []);

  return {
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
  };
}
