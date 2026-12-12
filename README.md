# Vale da Colheita — Raízes do Rio Claro

Jogo de fazenda e vida social em 2D, jogável no navegador, no iPhone
(PWA), no tablet e no desktop.

**Jogue agora:** https://willendary.github.io/Vale-da-Colheita/

No iPhone: abra o link no Safari → Compartilhar → **Adicionar à Tela de
Início**. O jogo instala como app, funciona offline e atualiza sozinho a
cada nova versão publicada.

## A história

Você herda a **Fazenda Sol Nascente**, no **Vale do Rio Claro**, com uma
condição registrada pela cooperativa da vila: em 3 anos, a fazenda precisa
voltar a produzir e a vila a ter vida — senão a terra é vendida para a
**AgroVale**, empresa de monocultura que já comprou as fazendas vizinhas.

Recupere as 12 páginas do **caderno de campo do avô**, reabra a banca da
cooperativa, traga de volta o **banco de sementes crioulas**, faça amizade
com os 10 moradores e celebre as **12 festas do calendário do vale** —
incluindo a Festa Junina no inverno. No **ano 2**, enfrente a seca e
decida a partilha da água com a cooperativa; no **ano 3**, lance a marca
do vale, responda à oferta final da AgroVale e encare a **assembleia**
que avalia os 3 anos — com **3 finais possíveis** e jogo livre depois.

## O que tem no jogo

- 4 estações de 30 dias, clima, relógio e ritmo configurável
- Lavoura com 13 culturas, pomar, estufa, colmeias e oficina artesanal
- Galinha, vaca, ovelha, cavalo montável e cachorro — afeto com ração, carinho e conversa rende produto Normal, Boa ★ ou Ouro ★★; adultos bem cuidados podem ter filhotes que crescem e passam a produzir
- Mina de 30 andares com elevador de marcos, tesouros, fonte termal subterrânea e lago subterrâneo; pesca com minigame e 5 peixes lendários por estação/clima/hora; 26 receitas com qualidade de prato (Boa ★ / Obra-prima ★★), incluindo 2 aprendidas com moradores/TV
- 10 moradores com rotina diária (trabalho, praça, lago, folga semanal), amizade, presentes, aniversários e casamento
- Interiores caminháveis: entre na casa, lojas, clínica, pousada e barraca da praia e fale com quem estiver dentro
- Relacionamentos completos: eventos de coração em 5 níveis, namoro com Buquê do Vale, casamento com a Aliança do Vale, cônjuge que ajuda na fazenda e filha que cresce em estágios
- Lojas com horário de funcionamento e folga semanal (armazém, forja, carpintaria, biblioteca)
- Visual 2D pintado com luz dinâmica: sombras por hora do dia, amanhecer/entardecer dourados, noite com lampiões, chuva com poças, neblina da manhã e colinas em parallax
- Ferramentas separadas (enxada, picareta, regador, foice, machado, vara) até Titânio Antigo, com área de efeito em faixa larga
- Economia da cooperativa com preço do dia/estação e quadro de demanda
- 12 festivais por ano com concurso julgado (pódio e prêmio), 36 missões, 36 conquistas, museu (20 peças) e 18 segredos
- História completa em 3 anos: seca do ano 2 com partilha de água, escola rural, marca da cooperativa, oferta final da AgroVale, avaliação da assembleia com 3 finais e jogo livre no ano 4+
- Toque-para-andar no celular/tablet, D-pad virtual e controle físico
- Objetivo da história sempre visível no HUD e acessibilidade em Pausa → Opções (texto maior, menos partículas, contraste reforçado, noite clara)
- Save em 3 slots, com exportar/importar para jogar em mais de um aparelho

## Como jogar

- **Celular/tablet (toque)**: toque onde quer ir e o personagem anda até
  lá; toque no alvo para agir. O D-pad virtual pode ficar sempre visível
  em Pausa → Opções.
- **Controle físico**: conecte e ele assume o movimento (analógico/D-pad
  anda, botão A age, Start pausa) no celular, tablet e desktop.
- **Teclado**: WASD/setas movem, Espaço age, 1–7 trocam de ferramenta,
  8 usa o item equipado, P/Esc pausa, H cavalga.
- **Capturas**: a tela inicial mostra a fazenda ao amanhecer; dentro do
  jogo, a luz muda com a hora, a chuva forma poças, a neblina cobre o
  lago de manhã e os festivais enchem a praça — o modo foto das opções
  esconde a interface para registrar o vale.

## Desenvolvimento

```bash
npm install
npm run dev     # desenvolvimento
npm test        # testes
npm run lint    # typecheck
npm run build   # build web (use VITE_BASE_PATH=/Vale-da-Colheita/ para o Pages)
npm run build:android
```

O deploy do GitHub Pages é automático a cada push na `main`
(`.github/workflows/deploy-pages.yml`), e o APK Android é compilado pelo
workflow `Build Android APK`.
