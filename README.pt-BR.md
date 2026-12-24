# SouJava OBS Control

[English](README.md)

Opere os elementos visuais de um meetup do SouJava Brasília em um painel local. Apresente o palestrante, divulgue o próximo encontro com um QR Code e destaque uma pergunta do público sem trocar de cena no OBS.

![Painel de controle](docs/capturas/painel-1920.png)

## O que você pode exibir

- **Palestrante** — Mostre nome e foto e oculte o cartão quando a palestra começar.
- **QR Code** — Compartilhe um link sem cobrir toda a apresentação.
- **Avisos** — Escolha uma mensagem fixa ou uma faixa de texto rolante.
- **YouTube Live** — Exiba até cinco mensagens ou destaque um comentário mesmo com o chat oculto.

Reutilize cores e layouts entre eventos com até 30 perfis de aparência.

![Comentário em destaque](docs/capturas/destaque-1920.png)

## Início rápido

Instale o Node.js 20 ou superior e o OBS Studio com suporte à fonte Navegador. Na pasta que contém `package.json`, execute:

``` sh
npm ci
npm start
```

1.  Abra o [painel](http://localhost:3030) no navegador.
2.  No OBS, adicione uma fonte **Navegador** acima da câmera e dos slides. Use a URL `http://localhost:3030/overlay.html`.
3.  Use a resolução da cena: 1920 × 1080 ou 1280 × 720 a 30 FPS.
4.  Em **YouTube Live**, envie uma mensagem Demo. Em **Chat compacto e destaque**, marque **Exibir chat** e clique em **Aplicar alterações no OBS**. Confira a mensagem na prévia do OBS. O modo Demo dispensa conta Google.

> “OBS conectado” confirma a conexão do painel com o servidor local. Não confirma que o OBS está aberto.

Mantenha o terminal aberto durante o evento. Encerre o servidor com `Ctrl+C`. Não exponha a porta 3030 à rede.

## Como funciona

```mermaid
flowchart LR
    P["Painel"] <--> S["Node.js + Express"]
    Y["YouTube Live"] --> S
    S -->|WebSocket| O["OBS Browser Source"]
    S -->|WebSocket| V["Prévia do painel"]
```

O servidor centraliza a leitura do chat e distribui as atualizações para a prévia e o OBS. Abrir outro overlay não inicia outra leitura do YouTube.

## Documentação

- [Manual do operador](COMO_USAR.md)
- [Configurar o YouTube Live](docs/CONFIGURAR_YOUTUBE.md)
- [Testes com Node.js e Playwright](docs/TESTES.md)
