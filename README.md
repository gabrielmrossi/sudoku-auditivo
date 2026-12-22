# Sudoku Auditivo

Aplicativo de **Sudoku acessível e 100% offline** para Android, desenvolvido com foco em pessoas com baixa visão: alto contraste estrito em preto e branco (`#000000` / `#FFFFFF`), fontes gigantes em negrito, confirmação por voz em todas as ações e feedback sonoro na vitória.

---

## Download do APK (Android)

Baixe a versão mais recente do aplicativo diretamente pela aba de **Releases** do GitHub:

**[Baixar APK — Sudoku Auditivo (GitHub Releases)](https://github.com/gabrielmrossi/sudoku-auditivo/releases/latest)**

### Passo a passo para baixar e instalar no celular Android

1. Abra o link acima no navegador do celular Android.
2. Role até a seção **Assets** da versão mais recente e toque no arquivo `.apk` para iniciar o download.
3. Quando o download terminar, toque no arquivo `.apk` baixado (pela notificação ou na pasta **Downloads**).
4. Se o Android exibir um aviso sobre **instalar aplicativos de fontes desconhecidas**, toque em **Configurações** e ative a permissão para o navegador usado.
5. Volte e toque em **Instalar**.
6. Depois de instalado, abra o app **Sudoku Auditivo** normalmente — ele funciona 100% offline.

---

## Principais recursos

- **Alto contraste máximo:** apenas preto e branco, sem cinzas ou transparências.
- **Narração em português do Brasil (`pt-BR`):** cada toque fala imediatamente (cancelando a fala anterior para não acumular fila) em velocidade reduzida (`0.85`).
- **Confirmação segura (SIM / NÃO):** nenhum número é inserido sem confirmação em tela cheia.
- **Ouvir linha e coluna:** botão fixo que lê em voz alta todos os números preenchidos na linha e na coluna selecionadas.
- **Salvamento automático:** fecha e retoma o jogo exatamente de onde parou.
- **Tela sempre ativa:** evita que o celular apague enquanto o jogador pensa na jogada.

---

## Ferramentas e tecnologias usadas

- **[Expo](https://expo.dev/) (SDK 58)** e **[React Native](https://reactnative.dev/)** com **TypeScript**
- **[Expo Router](https://docs.expo.dev/router/introduction/):** navegação baseada em arquivos (`src/app/`)
- **[expo-speech](https://docs.expo.dev/versions/latest/sdk/speech/):** síntese de voz (TTS) em `pt-BR`
- **[expo-audio](https://docs.expo.dev/versions/latest/sdk/audio/):** reprodução do áudio de palmas na vitória
- **[@react-native-async-storage/async-storage](https://react-native-async-storage.github.io/async-storage/):** persistência local do jogo salvo
- **[expo-keep-awake](https://docs.expo.dev/versions/latest/sdk/keep-awake/):** mantém a tela acesa durante a partida
- **[EAS Build](https://docs.expo.dev/build/introduction/):** compilação do APK Android na nuvem

---

## Rodando localmente

```bash
npm install
npx expo start
```

Para gerar um novo APK via EAS:

```bash
npx eas-cli@latest build -p android --profile preview
```
