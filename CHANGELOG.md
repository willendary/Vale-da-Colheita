# Changelog — Vale da Colheita

## [0.2.0] - 2026-12-12

### Identidade brasileira própria
- O jogo agora se passa no **Vale do Rio Claro**, com a **Vila do Rio Claro**
  e a **Praia do Rio Claro**, e o subtítulo vira **Raízes do Rio Claro**.
- Moradores renomeados: Flora, Helena, Camila, Jorge, Nestor, Firmino,
  Caio, Ana Clara, Otávio, Marina e o Prefeito Heitor.
- A Pena Azul vira **Aliança do Vale** e as Frutas do Poder viram
  **Frutos da Terra**. Os IDs internos não mudaram: **seu save continua
  funcionando** (amizades, cônjuge e inventário preservados).

### História do ano 1
- Novo conflito central: a **AgroVale**, empresa de monocultura que comprou
  as fazendas vizinhas, quer comprar a Fazenda Sol Nascente. A condição
  registrada pela cooperativa dá 3 anos para a fazenda voltar a produzir.
- **Caderno de campo do avô com 12 páginas** desbloqueáveis (diário da casa),
  contando a fundação da cooperativa, o banco de sementes crioulas e a
  grande seca — com pistas das páginas futuras.
- Novas cenas: a proposta da AgroVale, a reabertura da banca da cooperativa
  e o banco de sementes crioulas. Objetivo atual da história visível na
  aba História do diário, com progresso do caderno e dos festivais.
- Cartas novas: proposta da AgroVale, reabertura da cooperativa e aviso
  das páginas recuperadas.

### Calendário de festivais de verdade
- **12 festas por ano, 3 por estação**, cada uma com atividade, anfitrião,
  oferenda valorizada e recompensa próprios: Festa da Semente Crioula,
  Festival das Flores, Feira da Cooperativa, Festa do Rio Claro, Noite das
  Lanternas, Feira de Verão, Festa da Colheita, Concurso de Sopas, Dia da
  Gratidão, **Festa Junina do Vale** (inverno, Dia 9), Festival da Geada e
  Noite das Histórias.
- Carta de anúncio na véspera de cada festa, calendário completo na aba
  Calendário e oferendas preferidas marcadas com ★ no modal da festa.

### Notas
- Save compatível com a v0.1.2: campos novos da história são criados na
  migração sem apagar progresso. Toque-para-andar, D-pad e controle físico
  seguem como antes.

## [0.1.2] - 2026-12-12

### Adicionado
- **Jogar pelo navegador (GitHub Pages):** novo workflow
  `.github/workflows/deploy-pages.yml` publica o jogo em
  https://willendary.github.io/Vale-da-Colheita/ a cada push na `main`,
  igual ao Stranger Things. No iPhone, abrir o link no Safari e usar
  Compartilhar → Adicionar à Tela de Início instala o PWA com ícone,
  tela cheia e suporte offline; exportar/importar save (já existente nas
  opções) permite levar o progresso entre iPhone e tablet.

### Corrigido
- **Build do APK (Gradle):** a `MainActivity` gerada por
  `scripts/setup-android.mjs` declarava `protected void onStart()`, mas a
  `BridgeActivity` do Capacitor declara `onStart()` como `public`, e o
  Java não aceita reduzir a visibilidade ao sobrescrever. Agora é
  `public void onStart()` e a compilação do APK passa.
- **Caminhos de assets fora da raiz:** o build web agora aceita
  `VITE_BASE_PATH` (o deploy usa `/Vale-da-Colheita/`), o manifest do PWA
  usa `id`/`start_url`/`scope` relativos (`.`) e ícones relativos, e o
  `index.html` referencia os ícones sem barra inicial. Assim o jogo
  funciona no subcaminho do GitHub Pages, na raiz local e no Capacitor
  (que continua com base `/`).

### Notas
- O save dos jogadores não foi alterado.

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
