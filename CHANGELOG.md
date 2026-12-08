# Changelog — Vale da Colheita

## [0.1.1] - 2026-12-07

### Corrigido
- **Movimento no tablet (APK):** o D-pad virtual sumia em telas a partir de
  768px (`grid md:hidden`) no modo automático, e o tablet em paisagem
  (800–1280px) ficava sem nenhum controle de movimento — sem teclado e sem
  controle físico. Agora o D-pad aparece em qualquer dispositivo de toque,
  em qualquer largura de tela, detectado por `pointer: coarse`,
  `ontouchstart` e `navigator.maxTouchPoints` (`src/hooks/useIsTouchDevice.ts`).
  O modo `Esconder` continua escondendo, `Sempre` continua mostrando, e com
  um controle físico conectado o D-pad segue oculto no modo automático.
  O comportamento no desktop com teclado não muda.
- **Toque para andar (movimento principal no mobile/tablet):** tocar num
  ponto distante do mapa faz o personagem andar até lá; tocar perto de
  algo interagível age como antes. O personagem para ao chegar, ao ficar
  bloqueado (cerca, água) por mais de 0,5s, ao tocar de novo no mesmo
  destino ou perto de si, ao tocar em outro lugar (que cancela o destino
  anterior e mira no novo), ao usar qualquer ação, ou ao abrir um
  modal/cutscene/pausa. Com um controle conectado — no mobile ou no
  desktop — o toque não move o personagem: o movimento é só pelo
  analógico/D-pad do controle, como já era. O D-pad virtual continua
  corrigido e disponível como alternativa em Pausa → Opções → Botões
  Direcionais (Auto/Sempre/Esconder), e o teclado (WASD/setas) continua
  no desktop.
- **Ícone do jogo:** o ícone antigo era um nabo branco pixelado copiado
  cheio como ícone do Android, e o sistema cortava/mascarava até virar uma
  mancha branca. Novo ícone em pixel art — fazendeiro de chapéu de palha,
  trigo, abóbora e sol sobre o campo — gerado de forma reproduzível por
  `scripts/generate-icon.py` em `icon.svg`, `pwa-512x512.png`,
  `pwa-192x192.png`, `pwa-maskable-512x512.png` e `apple-touch-icon.png`,
  com o fazendeiro dentro da área segura dos ícones adaptáveis/mascaráveis.
  O `scripts/setup-android.mjs` agora usa camadas próprias do adaptive
  icon: `icon-foreground-512x512.png` (arte com padding, 66%, sobre
  transparência) e `icon-background-512x512.png` (céu/campo). Na build do
  GitHub Actions os ícones são regenerados por `scripts/generate-icon.py`
  (acionado por `scripts/setup-android.mjs`), então o APK sempre usa o
  ícone atual.

### Notas
- O save dos jogadores não foi alterado.
- Atualização automática do APK continua pendente (planejada para a v0.2.0):
  ainda é preciso baixar e instalar o APK novo manualmente a cada versão.
