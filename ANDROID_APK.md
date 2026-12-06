# Gerando o APK Android pelo GitHub e Jogando com Controle

## Como gerar e baixar o APK no GitHub

Este projeto já está configurado com **Capacitor + GitHub Actions** (`.github/workflows/build-android-apk.yml`) para compilar automaticamente o arquivo **ValeDaColheita.apk** sempre que você enviar alterações para a branch `main`/`master`, ou quando clicar manualmente para gerar.

1. Envie o código para o seu repositório no GitHub.
2. Abra a aba **Actions** do repositório no GitHub.
3. Clique em **Build Android APK** (você também pode clicar em **Run workflow** para gerar sob demanda, e marcar a opção de criar Release se quiser).
4. Ao terminar, role até **Artifacts** e baixe **ValeDaColheita-APK** (contendo `ValeDaColheita.apk`).
5. Transfira o APK para seu celular Android, toque para instalar (permitindo instalação de fontes desconhecidas) e jogue 100% offline.

> Dica: se você criar uma tag como `v1.0.0` (`git tag v1.0.0 && git push origin v1.0.0`), o GitHub também publica o `ValeDaColheita.apk` direto na aba **Releases**.

---

## Como jogar com Controle (Bluetooth / USB / Android)

O jogo detecta automaticamente controles **Xbox, PlayStation (DualShock/DualSense), Nintendo Switch Pro, 8BitDo, Backbone, Razer Kishi** e controles Bluetooth/USB genéricos, tanto no navegador quanto no APK Android.

| Botão | Ação |
| --- | --- |
| **Analógico Esquerdo / D-Pad** | Mover fazendeiro e navegar nos menus |
| **A / ✕** | Agir, plantar, colher, conversar, pescar e confirmar |
| **B / ○** | Fechar menu / voltar ou assobiar na fazenda |
| **LB / RB (L1 / R1)** | Trocar ferramenta da barra rápida ou alternar abas nos menus |
| **X / □** | Abrir Mochila / Inventário |
| **Y / △** | Abrir Missões do Vale |
| **LT / L2** | Montar/desmontar do cavalo (ou abrir Oficina na fazenda) |
| **RT / R2** | Equipar semente/item (Slot 6) |
| **Select / View** | Abrir Mapa do Vale |
| **Start / Options** | Pausar, Opções e Vitrola |
| **Analógico Direito** | Rolar listas nos menus · **R3** alterna o Modo Foto |

Quando um controle é conectado no modo **Auto**, os botões direcionais na tela são ocultados automaticamente para liberar toda a visão da fazenda (você pode ajustar em **Pausa → Opções → Botões Direcionais**).
