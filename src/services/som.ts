import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';

const VOLUME_PALMAS = 0.6;

let playerPalmas: AudioPlayer | null = null;
let modoConfigurado = false;

async function configurarModoAudio(): Promise<void> {
  if (modoConfigurado) return;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
    });
    modoConfigurado = true;
  } catch (erro) {
    console.warn('Não foi possível configurar modo de áudio:', erro);
  }
}

function obterOuCriarPlayer(): AudioPlayer | null {
  if (playerPalmas) return playerPalmas;
  try {
    const fonte = require('../../assets/sounds/palmas.mp3');
    const player = createAudioPlayer(fonte);
    player.volume = VOLUME_PALMAS;
    playerPalmas = player;
    return player;
  } catch (erro) {
    console.warn('Não foi possível carregar assets/sounds/palmas.mp3:', erro);
    return null;
  }
}

export async function precarregarPalmas(): Promise<void> {
  await configurarModoAudio();
  obterOuCriarPlayer();
}

export async function tocarPalmas(): Promise<void> {
  try {
    await configurarModoAudio();
    const player = obterOuCriarPlayer();
    if (!player) return;

    player.volume = VOLUME_PALMAS;
    await player.seekTo(0);
    player.play();
  } catch (erro) {
    console.warn('Falha ao tocar palmas:', erro);
  }
}

export function pararPalmas(): void {
  try {
    if (playerPalmas) {
      playerPalmas.pause();
    }
  } catch (erro) {
    console.warn('Falha ao parar palmas:', erro);
  }
}

export function liberarPalmas(): void {
  try {
    if (playerPalmas) {
      playerPalmas.pause();
      playerPalmas.remove();
      playerPalmas = null;
    }
  } catch (erro) {
    console.warn('Falha ao liberar player de palmas:', erro);
    playerPalmas = null;
  }
}
