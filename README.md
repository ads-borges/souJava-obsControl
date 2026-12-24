# SouJava OBS Control

[Português (Brasil)](README.pt-BR.md)

Run a SouJava Brasília meetup from one local control panel. Introduce a speaker, share a QR code for the next event, and put a viewer’s question on screen without switching OBS scenes.

![Control panel](docs/capturas/painel-1920.png)

## What you can put on screen

- **Speaker** — Show a name and photo, then hide the card when the talk starts.
- **QR Code** — Share a link while the presentation stays visible.
- **Announcements** — Choose a static message or a scrolling ticker.
- **YouTube Live** — Show up to five chat messages or highlight one comment independently, even with the chat hidden.

Reuse colors and layouts across events with up to 30 appearance profiles.

![Highlighted comment](docs/capturas/destaque-1920.png)

## Quick start

Install Node.js 20 or later and OBS Studio with Browser Source support. From the directory containing `package.json`, run:

``` sh
npm ci
npm start
```

1.  Open the [control panel](http://localhost:3030) in your browser.
2.  In OBS, add a **Browser Source** above the camera and slides. Set its URL to `http://localhost:3030/overlay.html`.
3.  Match the canvas: 1920 × 1080 or 1280 × 720 at 30 FPS.
4.  In **YouTube Live**, send a Demo message. Under **Chat compacto e destaque**, enable **Exibir chat** and click **Aplicar alterações no OBS**. Check that the message appears in the OBS preview. No Google account is needed for Demo mode.

> “OBS conectado” confirms the panel can reach the local server. It does not verify that OBS is running.

Keep the terminal open during the event. Press `Ctrl+C` to stop the server. Do not expose port 3030 to the network.

## How it works

```mermaid
flowchart LR
    P["Control panel"] <--> S["Node.js + Express"]
    Y["YouTube Live"] --> S
    S -->|WebSocket| O["OBS Browser Source"]
    S -->|WebSocket| V["Panel preview"]
```

The server reads live chat once and distributes updates to the preview and OBS. Opening another overlay does not start another YouTube reader.

## Guides in Portuguese

- [Operator guide](COMO_USAR.md)
- [Connect YouTube Live](docs/CONFIGURAR_YOUTUBE.md)
- [Testing with Node.js and Playwright](docs/TESTES.md)
