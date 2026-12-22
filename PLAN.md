# PLANO DE IMPLEMENTAÇÃO — Sudoku Acessível (baixa visão, 100% offline)

Projeto: Expo SDK 58 (`expo ~58.1.4`), Expo Router, TypeScript, RN 0.88, React Compiler ativo.
Público: senhor de 96 anos, quase cego. Prioridade: contraste máximo, fonte gigante, voz em tudo.

> [!WARNING]
> **`expo-av` foi removido do Expo nas SDKs recentes (substituído por `expo-audio`).** Este plano usa **`expo-audio`**. Antes de codar, o agente deve ler `https://docs.expo.dev/versions/v58.0.0/sdk/audio/` e `.../sdk/speech/` e confirmar a API (não confiar na memória). Se `expo-audio` não existir na SDK 58, usar o pacote de áudio indicado na doc.

---

## 1. Dependências e Configuração

```bash
npx expo install expo-speech expo-audio @react-native-async-storage/async-storage expo-keep-awake
npx expo lint
npx tsc --noEmit
```

(`expo-keep-awake` é opcional: evita a tela apagar durante o jogo.)

Não usar `npm install` direto. Não criar `ios/` nem `android/` (CNG).

### Ajustes em `app.json` (dentro de `expo`)
- `"orientation": "portrait"` (já está; manter).
- `"userInterfaceStyle": "light"` (trocar de `automatic`; o app é sempre preto/branco próprio).
- `"android"`: adicionar `"package": "br.com.sudokuvo"`; remover `backgroundColor` azul do `adaptiveIcon` → `"#FFFFFF"`.
- `"plugins"`: splash com `"backgroundColor": "#FFFFFF"`.
- `"web"`: não relevante (só Android). Não mexer.
- **Permissões:** nenhuma. Não adicionar `INTERNET`-específico nem microfone. Se `expo-audio` adicionar `RECORD_AUDIO` por padrão, configurar o plugin `expo-audio` com `"microphonePermission": false`.
- Manter `experiments.typedRoutes` e `reactCompiler`.

### Build do APK
`eas.json` com perfil `preview`: `{ "build": { "preview": { "distribution": "internal", "android": { "buildType": "apk" } } } }`
Comando: `npx eas-cli@latest build -p android --profile preview`.

### Asset obrigatório
`assets/sounds/palmas.mp3` deve existir (o usuário fornece). Se faltar, o app não pode quebrar: tocar a fala mesmo assim (ver seção 4).

---

## 2. Estrutura de Pastas e Arquivos

```
assets/sounds/palmas.mp3            # fornecido pelo usuário
src/
├─ app/                              # SÓ telas e layouts
│  ├─ _layout.tsx                    # Stack sem header, fundo branco, StatusBar dark
│  ├─ index.tsx                      # Tela inicial: escolha de dificuldade (+ "Continuar jogo" se houver save)
│  └─ jogo.tsx                       # Tela de jogo (param: `dificuldade`, ou `continuar=1`)
├─ components/
│  ├─ BotaoGrande.tsx                # Botão preto/branco, min 72dp altura, borda 4, texto bold gigante, accessibilityRole="button"
│  ├─ Celula.tsx                     # Uma célula (estado: normal/selecionada/fixa/conflito)
│  ├─ Tabuleiro.tsx                  # Grade 9x9 com bordas grossas 3x3
│  ├─ TecladoNumerico.tsx            # Botões 1–9 (grade 3x3, grandes)
│  ├─ BarraAcoes.tsx                 # APAGAR, OUVIR LINHA E COLUNA, (OUVIR TABULEIRO opcional)
│  ├─ ModalConfirmacao.tsx           # Modal SIM / NÃO gigantes
│  └─ TelaVitoria.tsx                # Overlay de vitória + "JOGAR NOVAMENTE"
├─ logic/
│  ├─ tipos.ts                       # Tipos (Grade, Dificuldade, EstadoJogo...)
│  ├─ gerador.ts                     # Gera solução completa + remove células
│  ├─ solver.ts                      # Backtracking que conta soluções (limite 2)
│  ├─ validacao.ts                   # conflitos, vitória, números na linha/coluna
│  └─ jogoReducer.ts                 # Reducer da máquina de estados (seção 3)
├─ services/
│  ├─ fala.ts                        # Wrapper de expo-speech (sempre stop() antes de speak())
│  ├─ som.ts                         # Palmas (expo-audio)
│  └─ armazenamento.ts               # AsyncStorage: salvar/carregar/limpar jogo
├─ hooks/
│  └─ useJogo.ts                     # Liga reducer + fala + salvamento automático
├─ constants/
│  ├─ tema.ts                        # Cores, tamanhos, fontes
│  └─ falas.ts                       # TODAS as frases (funções puras que retornam string)
```

Regra: nada de lógica em `src/app/`; as telas só compõem componentes + `useJogo`.
Remover/ignorar os arquivos de template não usados (não é preciso apagar nada fora de `src/app/index.tsx` e `_layout.tsx`, que serão reescritos).

### `constants/tema.ts`
- Cores: **somente** `PRETO = '#000000'`, `BRANCO = '#FFFFFF'`. Proibido cinza, `opacity`, `rgba`.
- Célula fixa (do tabuleiro inicial): texto preto **bold** com fundo branco; célula preenchida pelo usuário: texto preto bold **com sublinhado** (ou moldura interna dupla) — diferenciar sem cinza. Escolha adotada: **fixas = fonte 40 `900`; do usuário = fonte 40 `900` + `textDecorationLine: 'underline'`**.
- Célula selecionada: fundo `PRETO`, texto `BRANCO`, borda externa 6px preta + `outline` interno branco 3px (via View aninhada).
- Célula com conflito (só com Ajuda ativa): borda tracejada grossa (`borderStyle: 'dashed'`, 5px) — sem cor.
- Bordas: células 1px preta... **mínimo 2px**; divisórias 3x3 de **6px**; borda externa 8px.
- Fontes: números do tabuleiro ≥ 40sp, botões ≥ 32sp, títulos ≥ 48sp, `fontWeight: '900'`, `fontFamily` do sistema sans-serif (sem serifa). Desativar escala excessiva quebrando layout: usar `maxFontSizeMultiplier={1.3}`.
- Tabuleiro: largura = `Dimensions.width - 16`, células quadradas.
- Alvo de toque mínimo 64dp em todos os botões.

---

## 3. Máquina de Estados e Fluxo de Interação

### 3.1 Estado (`EstadoJogo`, em `jogoReducer.ts`)
```ts
type Dificuldade = 'facil' | 'medio' | 'dificil';
type Celula = { valor: number; fixa: boolean };   // valor 0 = vazia
interface EstadoJogo {
  dificuldade: Dificuldade;
  grade: Celula[][];              // 9x9 estado atual
  solucao: number[][];            // 9x9 solução (para checar vitória)
  selecionada: { linha: number; coluna: number } | null;  // 0-indexado
  numeroPendente: number | null;  // número aguardando SIM/NÃO
  fase: 'jogando' | 'confirmando' | 'vitoria';
  ajudaAtiva: boolean;            // padrão true: avisa conflitos
}
```
Fase `confirmando` ⇔ `numeroPendente !== null` ⇔ modal visível.

### 3.2 Ações e transições
| Ação | Fase origem | Condição | Efeito | Fala |
|---|---|---|---|---|
| `SELECIONAR_CELULA(l,c)` | jogando | — | `selecionada = {l,c}` | `falaCelula` |
| `ESCOLHER_NUMERO(n)` | jogando | sem célula selecionada | nada | `SEM_CELULA` |
| `ESCOLHER_NUMERO(n)` | jogando | célula fixa | nada | `CELULA_FIXA` |
| `ESCOLHER_NUMERO(n)` | jogando | célula vazia ou do usuário | `numeroPendente = n`, fase `confirmando` | `NUMERO_SELECIONADO` + `PERGUNTA_CONFIRMAR` |
| `CONFIRMAR_SIM` | confirmando | — | grade[l][c].valor = n; `numeroPendente = null`; fase `jogando`; se grade completa e igual à solução → fase `vitoria` | `NUMERO_COLOCADO` (+ `CONFLITO_*` se ajuda ativa); vitória → seção 4 |
| `CONFIRMAR_NAO` | confirmando | — | `numeroPendente = null`; fase `jogando`; célula continua selecionada | `CANCELADO` |
| `APAGAR` | jogando | sem seleção | nada | `SEM_CELULA` |
| `APAGAR` | jogando | célula fixa | nada | `NAO_PODE_APAGAR_FIXA` |
| `APAGAR` | jogando | célula do usuário vazia | nada | `JA_VAZIA` |
| `APAGAR` | jogando | célula do usuário preenchida | valor = 0 | `APAGADO` |
| `OUVIR_LINHA_COLUNA` | jogando | sem seleção | nada | `SEM_CELULA` |
| `OUVIR_LINHA_COLUNA` | jogando | com seleção | nada | `falaLinhaColuna` |
| `JOGAR_NOVAMENTE` | vitoria | — | limpa save, volta para `/` (tela inicial) | `NOVO_JOGO` |

Regras:
- **Qualquer** evento de fala chama `Speech.stop()` antes de `Speech.speak()` (centralizado em `services/fala.ts`; proibido chamar `Speech.speak` fora dele).
- Na fase `confirmando`, toques no tabuleiro/teclado/ações são **ignorados** (modal bloqueia); o modal pode repetir a pergunta ao tocar no texto da pergunta ("Repetir").
- Botão voltar do Android na fase `confirmando` = `CONFIRMAR_NAO`; na fase `jogando` = voltar à tela inicial (o jogo já está salvo).
- Vitória: `grade` totalmente preenchida **e** cada célula == `solucao` (ou validação por regras: linhas, colunas, blocos sem repetição — aceitar qualquer solução válida; a unicidade é garantida pelo gerador).
- Conflito (ajuda ativa) = o número colocado já existe na mesma linha, coluna ou bloco 3x3 (outra célula). O número **é colocado mesmo assim** (a decisão é do usuário), mas a fala avisa.
- Ajuda ativa por padrão; sem botão extra na UI (evitar menus). Constante `AJUDA_PADRAO = true`.

### 3.3 Salvamento automático
- `useJogo` salva (`armazenamento.salvar`) após **cada** mudança de `grade` (efeito com debounce 0; é pequeno). Chave: `@sudokuvo/jogo_v1`, JSON de `EstadoJogo` (exceto `numeroPendente`/fase `confirmando`, que volta para `jogando`).
- Ao vencer ou ao iniciar novo jogo: `limpar()`.
- Tela inicial: se há save, mostrar botão **CONTINUAR JOGO** no topo (fala: `CONTINUAR`), depois FÁCIL, MÉDIO, DIFÍCIL.
- Leitura com `try/catch`; se o JSON for inválido, descartar e seguir sem save.

### 3.4 Gerador (`gerador.ts`)
1. Gerar grade completa por backtracking com ordem aleatória dos dígitos (Fisher-Yates).
2. Embaralhar posições e remover células uma a uma; após cada remoção, `solver.contarSolucoes(grade, limite=2)`; se ≠ 1, restaurar.
3. Alvo de células **vazias**: Fácil 36, Médio 46, Difícil 52 (parar ao atingir o alvo ou esgotar posições).
4. Executar de forma síncrona na abertura da tela; mostrar texto "Preparando jogo…" (e falar) enquanto gera (`setTimeout 0` para renderizar antes).
5. Inicial padrão: botão FÁCIL é o primeiro e tem foco de acessibilidade inicial.

### 3.5 Tela de jogo (layout vertical, de cima para baixo)
1. Cabeçalho: botão **VOLTAR** (grande) + texto da dificuldade.
2. `Tabuleiro` (quadrado, ocupa largura).
3. Faixa de status grande: "Linha 3, coluna 4" (texto 28sp bold) da célula selecionada.
4. `TecladoNumerico` 1–9 (3x3).
5. `BarraAcoes`: **APAGAR** | **OUVIR LINHA E COLUNA** (fixos, sempre visíveis, nunca em scroll escondido).
6. Sem `ScrollView` se couber; senão `ScrollView` com tabuleiro + status fixos no topo. Preferir dimensionar por `useWindowDimensions`.

`ModalConfirmacao` (React Native `Modal`, `transparent={false}`, fundo branco — **sem overlay translúcido**): texto da pergunta 36sp bold + linha com **SIM** (fundo preto, texto branco) e **NÃO** (fundo branco, texto preto, borda 6px), cada um ≥ 120dp de altura, `flex: 1`. Ao abrir, fala a pergunta. `onRequestClose` = NÃO.

### 3.6 Acessibilidade nativa (TalkBack)
- Todos os botões: `accessibilityRole="button"` e `accessibilityLabel` igual à fala curta.
- Células: `accessibilityLabel` = mesma frase de `falaCelula`.
- Como o app fala por conta própria, **não** duplicar áudio: usuários de TalkBack são secundários; não disparar `Speech` quando TalkBack estiver ativo é desnecessário — manter simples, sempre falar.

---

## 4. Dicionário de Falas (TTS) e Áudio

Tudo em `src/constants/falas.ts`. Posições são **1-indexadas** na fala. Idioma `pt-BR`.

### 4.1 `services/fala.ts`
```ts
falar(texto: string): void  // Speech.stop(); Speech.speak(texto, { language: 'pt-BR', rate: 0.85, pitch: 1.0 })
parar(): void               // Speech.stop()
```
- `rate` 0.85 (mais devagar), `language: 'pt-BR'`.
- Chamar `parar()` ao desmontar a tela e ao tocar palmas? (não — as palmas tocam **junto** com a fala; ver 4.3).
- Se não houver voz pt-BR instalada, `Speech` usa a padrão; opcionalmente checar `Speech.getAvailableVoicesAsync()` e escolher voz `pt-BR`.

### 4.2 Frases

| Chave | Quando | Texto |
|---|---|---|
| `BEM_VINDO` | Abrir tela inicial | "Sudoku. Escolha a dificuldade: Fácil, Médio ou Difícil." |
| `BOTAO_FACIL` | Tocar em Fácil (1º toque anuncia; ver nota) | "Fácil" |
| `BOTAO_MEDIO` | idem | "Médio" |
| `BOTAO_DIFICIL` | idem | "Difícil" |
| `CONTINUAR` | Tocar em Continuar | "Continuar jogo anterior" |
| `PREPARANDO` | Gerando tabuleiro | "Preparando o jogo. Aguarde." |
| `JOGO_PRONTO(dif)` | Tabuleiro pronto | "Jogo {fácil/médio/difícil} pronto. Toque em uma casa para começar." |
| `CELULA_VAZIA(l,c)` | Tocar célula vazia | "Linha {l}, coluna {c}, vazia" |
| `CELULA_FIXA(l,c,n)` | Tocar célula fixa | "Linha {l}, coluna {c}, número {n}, fixo" |
| `CELULA_USUARIO(l,c,n)` | Tocar célula preenchida pelo usuário | "Linha {l}, coluna {c}, número {n}" |
| `NUMERO_SELECIONADO(n)` | Tocar no teclado | "{n}" (ex.: "5") |
| `PERGUNTA_CONFIRMAR(n,l,c)` | Abre o modal | "Colocar o número {n} na linha {l}, coluna {c}? Toque em Sim ou Não." |
| `NUMERO_COLOCADO(n)` | SIM sem conflito | "Número {n} colocado" |
| `CONFLITO_LINHA(n)` | SIM + conflito na linha | "Número {n} colocado. Atenção: já existe um {n} nesta linha." |
| `CONFLITO_COLUNA(n)` | SIM + conflito na coluna | "Número {n} colocado. Atenção: já existe um {n} nesta coluna." |
| `CONFLITO_BLOCO(n)` | SIM + conflito no quadrante | "Número {n} colocado. Atenção: já existe um {n} neste quadrado." |
| `CONFLITO_MULTIPLO(n)` | Mais de um conflito | "Número {n} colocado. Atenção: já existe um {n} na mesma linha e coluna." (compor listando: "linha", "coluna", "quadrado" unidos por "," e "e") |
| `CANCELADO` | NÃO | "Cancelado" |
| `SEM_CELULA` | Ação sem seleção | "Primeiro toque em uma casa do tabuleiro." |
| `CELULA_FIXA_AVISO` | Número/apagar em fixa | "Esta casa é fixa e não pode ser mudada." |
| `JA_VAZIA` | Apagar em vazia | "Esta casa já está vazia." |
| `APAGADO(l,c)` | Apagar OK | "Número apagado da linha {l}, coluna {c}" |
| `LINHA_COLUNA(l,c,linha[],coluna[])` | Botão Ouvir | "Linha {l}: {lista}. Coluna {c}: {lista}." Lista = números preenchidos em ordem crescente separados por vírgula; se vazia: "nenhum número". Ex.: "Linha 3: 1, 4, 7, 9. Coluna 4: 2, 5." |
| `VITORIA` | Completar | "Parabéns! Você completou o jogo!" |
| `BOTAO_JOGAR_NOVAMENTE` | Foco/toque | "Jogar novamente" |
| `NOVO_JOGO` | Jogar novamente | "Escolha a dificuldade." |
| `VOLTAR` | Toque em Voltar | "Voltando ao início" |
| `ERRO_SALVAR` | Falha silenciosa | (não falar; só `console.warn`) |

Nota sobre botões da tela inicial: **um toque = ação** (iniciar o jogo). Para evitar toques acidentais não usar duplo toque; a fala do botão é dita ao iniciar ("Jogo fácil…").

### 4.3 Palmas (`services/som.ts`)
- Usar `expo-audio` (`createAudioPlayer` ou `useAudioPlayer`, conforme doc v58) com `require('../../assets/sounds/palmas.mp3')`.
- `tocarPalmas()`: reiniciar (`seekTo(0)`) e `play()`; envolver em `try/catch` (falha de áudio nunca pode travar a vitória).
- Configurar modo de áudio: tocar mesmo no silencioso se a API permitir (`setAudioModeAsync({ playsInSilentMode: true })`).
- Na vitória (efeito único ao entrar na fase `vitoria`): **simultaneamente** `tocarPalmas()` e `falar(VITORIA)`. O `Speech.stop()` do `falar` só cancela falas anteriores, não as palmas. Volume das palmas 0.6 para a voz continuar audível.
- Liberar o player ao desmontar (`player.release()`/`remove()` conforme API) e parar palmas ao tocar "Jogar novamente".
- Pré-carregar o player ao montar a tela de jogo.

### 4.4 `TelaVitoria`
Fundo branco total, texto "PARABÉNS!" 56sp bold, botão gigante **JOGAR NOVAMENTE** (preto, texto branco, altura ≥ 140dp) ocupando boa parte da tela.

---

## 5. Roteiro de Implementação (Passo a Passo)

Executar na ordem; rodar `npx tsc --noEmit` e `npx expo lint` ao fim de cada bloco.

- [ ] **1.** Ler `package.json` (Expo SDK 58) e a doc `expo-speech` e `expo-audio` da versão 58.
- [ ] **2.** Rodar `npx expo install expo-speech expo-audio @react-native-async-storage/async-storage expo-keep-awake`.
- [ ] **3.** Ajustar `app.json` (seção 1) e criar `eas.json` com perfil `preview` APK.
- [ ] **4.** Criar `src/constants/tema.ts` (só `#000000`/`#FFFFFF`, tamanhos).
- [ ] **5.** Criar `src/logic/tipos.ts`.
- [ ] **6.** Criar `src/logic/solver.ts` (backtracking, `contarSolucoes` com limite 2).
- [ ] **7.** Criar `src/logic/gerador.ts` (seção 3.4) e testar manualmente que a grade gerada tem solução única e o nº de vazias esperado.
- [ ] **8.** Criar `src/logic/validacao.ts`: `conflitos(grade,l,c,n)`, `numerosNaLinha`, `numerosNaColuna`, `estaCompleta`, `venceu`.
- [ ] **9.** Criar `src/constants/falas.ts` com todas as frases da seção 4.2.
- [ ] **10.** Criar `src/services/fala.ts` (`Speech.stop()` + `Speech.speak` pt-BR, rate 0.85).
- [ ] **11.** Criar `src/services/som.ts` (palmas com `expo-audio`, try/catch).
- [ ] **12.** Criar `src/services/armazenamento.ts` (salvar/carregar/limpar com try/catch).
- [ ] **13.** Criar `src/logic/jogoReducer.ts` com a tabela de transições da seção 3.2.
- [ ] **14.** Criar `src/hooks/useJogo.ts`: reducer + falas disparadas nas transições + salvamento automático + palmas na vitória.
- [ ] **15.** Criar `BotaoGrande.tsx`.
- [ ] **16.** Criar `Celula.tsx` e `Tabuleiro.tsx` (bordas 3x3 grossas, seleção invertida, fixas vs. usuário).
- [ ] **17.** Criar `TecladoNumerico.tsx` e `BarraAcoes.tsx` (APAGAR, OUVIR LINHA E COLUNA).
- [ ] **18.** Criar `ModalConfirmacao.tsx` (SIM/NÃO gigantes, fundo branco opaco, back = NÃO).
- [ ] **19.** Criar `TelaVitoria.tsx` (JOGAR NOVAMENTE).
- [ ] **20.** Reescrever `src/app/_layout.tsx` (Stack sem header, fundo branco, `StatusBar` dark).
- [ ] **21.** Reescrever `src/app/index.tsx` (CONTINUAR se houver save, FÁCIL, MÉDIO, DIFÍCIL; fala de boas-vindas).
- [ ] **22.** Criar `src/app/jogo.tsx` compondo tudo (seção 3.5) com `useJogo`.
- [ ] **23.** Conferir no tema: nenhum cinza, nenhum `opacity`, nenhum `rgba` (`rg "rgba|opacity|#[0-9a-fA-F]{3,6}" src`; só `#000000` e `#FFFFFF`).
- [ ] **24.** Testar em dispositivo Android (dev build ou Expo Go): toque em célula, teclado, SIM/NÃO, APAGAR, OUVIR LINHA E COLUNA, falas sem acúmulo, salvar/continuar, vitória (forçar com grade quase pronta temporária e remover depois).
- [ ] **25.** Rodar `npx expo lint`, `npx tsc --noEmit`, `npx expo-doctor`.
- [ ] **26.** Gerar APK: `npx eas-cli@latest build -p android --profile preview`.

### Critérios de aceite
1. Só preto e branco; célula selecionada visivelmente invertida e com borda grossa.
2. Cada toque fala imediatamente, cancelando a fala anterior.
3. Nenhum número é colocado sem SIM.
4. "Ouvir linha e coluna" sempre visível e correto.
5. Vitória: palmas + "Parabéns! Você completou o jogo!" + botão JOGAR NOVAMENTE.
6. Fechar e reabrir o app retoma o jogo; funciona sem internet.
