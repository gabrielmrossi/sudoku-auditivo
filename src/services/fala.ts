import * as Speech from 'expo-speech';

const OPCOES_BASE: Speech.SpeechOptions = {
  language: 'pt-BR',
  rate: 0.85,
  pitch: 1.0,
};

let vozPtCache: Speech.Voice | null = null;
let vozesCarregadasComSucesso = false;
let sequenciaFala = 0;

function normalizarIdioma(idioma: string): string {
  return idioma.toLowerCase().replace('_', '-');
}

async function obterVozPortugues(): Promise<Speech.Voice | null> {
  if (vozesCarregadasComSucesso) {
    return vozPtCache;
  }

  try {
    const vozes = await Speech.getAvailableVoicesAsync();
    if (!vozes || vozes.length === 0) {
      return null;
    }

    const vozesPt = vozes.filter((v) =>
      normalizarIdioma(v.language).startsWith('pt')
    );
    const vozBr = vozesPt.find(
      (v) => normalizarIdioma(v.language) === 'pt-br'
    );
    const selecionada = vozBr ?? vozesPt[0] ?? null;

    vozPtCache = selecionada;
    vozesCarregadasComSucesso = true;
    return selecionada;
  } catch (erro) {
    console.warn('[fala] Falha ao listar vozes disponíveis:', erro);
    return null;
  }
}

/**
 * Fala o texto em pt-BR (velocidade 0.85), sempre interrompendo
 * qualquer fala anterior para nunca acumular fila.
 */
export function falar(texto: string): void {
  if (!texto) return;

  const idAtual = ++sequenciaFala;

  try {
    Speech.stop();
  } catch (erro) {
    console.warn('Falha ao parar fala:', erro);
  }

  void (async () => {
    try {
      const voz = await obterVozPortugues();
      // Se outra fala foi disparada ou pararFala() foi chamado enquanto aguardava, ignora esta
      if (idAtual !== sequenciaFala) return;

      Speech.stop();
      const opcoes: Speech.SpeechOptions = voz
        ? {
            ...OPCOES_BASE,
            language: voz.language,
            voice: voz.identifier,
          }
        : OPCOES_BASE;

      Speech.speak(texto, opcoes);
    } catch (erro) {
      console.warn('Falha ao falar:', erro);
    }
  })();
}

export function pararFala(): void {
  sequenciaFala++;
  try {
    Speech.stop();
  } catch (erro) {
    console.warn('Falha ao parar fala:', erro);
  }
}
