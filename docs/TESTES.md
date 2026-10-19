# Testes da v3

Execução local em 19/10/2026, Windows, Node.js 24.19.0 e Chromium do Playwright. Os testes Google usam mocks, sem credenciais reais. Capturas revisadas visualmente após a execução; as quatro referências originais foram abertas e usadas como base da reconstrução CSS/SVG.

## Reproduzir

```powershell
npm ci
npm run check
npm test
npx playwright install chromium
npm run test:visual
```

Portas de teste: 3137 (integração) e 3138 (Playwright). Dados temporários são isolados da pasta `data/` do usuário. O teste visual produz `docs/capturas/*.png` e usa `test-results/visual-data/`; não precisa encerrar o servidor normal na porta 3030. As capturas do painel podem refletir a configuração deixada pela execução anterior do próprio teste visual.

## Matriz efetivamente executada

| Comando / cobertura | Resultado |
|---|---|
| `npm run check` — servidor, módulos e quatro scripts de navegador | Passou |
| `npm test` — 9 testes Node | Passou |
| Migração de settings v2, backup, perfil antigo, criação/aplicação/exclusão de perfil, limite de 30 perfis e Default preservando conteúdo | Passou |
| Upload válido e inválido; QR simples e rejeição de URL file | Passou |
| REST YouTube mockado: ID/URL, videos.list, paginação, intervalo, sequência, duplicação | Passou |
| Quota, 403/404, encerramento e live sem chat; queda/reconexão com backoff | Passou |
| Remoção por messageDeletedEvent/userBannedEvent, limpeza no disconnect | Passou |
| Demo de cinco mensagens; destaque exato, manual e timer com agendador falso | Passou |
| OAuth mockado: PKCE S256, state inválido, callback, replay bloqueado, seleção de live, token privado, desconexão | Passou |
| 24 QRs PNG decodificados: 3 URLs × 2 paletas × 2 tamanhos (235/335 px), todos com logo central | Passou |
| Quiet zone branca, matriz dinâmica H e conteúdo original recuperado por jsQR após rasterização sharp | Passou |
| Host/Origin HTTP, Origin WebSocket, callback cross-site com state inválido, segredo fora de API/WS/settings | Passou |
| `npm run test:visual` — 3 testes Chromium | Passou |
| Overlays em 1920×1080 e 1280×720: cinco cartões por inteiro em até 25% × 30%, canto direito, texto HTML inerte | Passou |
| Fake clock: 10s de silêncio + fade remove todos os cartões e deixa a região sem bloco; destaque manual permanece | Passou |
| Capturas: painel, chat, destaque, simples, faixa ilustrada, foto/aviso, QR simples/colorido | Passou |
| Fallback sem foto; aviso não cobre o QR nas composições capturadas; nenhum erro JavaScript de página | Passou |
| Ações reais por clique no painel: Demo, Destacar, remover, aplicar chat e ocultar todos | Passou |
| Instalação npm e auditoria informada pelo instalador | 0 vulnerabilidades reportadas |

Veja [COMPARACAO.html](COMPARACAO.html) para abrir referências e capturas lado a lado. A foto/logotipo nas capturas de upload é um círculo/bloco de cor gerado para teste, sem fingir foto de palestrante ou marca oficial. Não foi usado o pseudo-QR da referência como matriz real. A fidelidade foi avaliada visualmente, sem afirmar igualdade pixel a pixel.

## Limites da validação

- Nenhuma chamada autenticada real ao YouTube, quota de projeto ou transmissão real foi validada.
- Consentimento, client ID, publicação/verificação e uso por outra conta dependem do proprietário. O teste OAuth substitui somente o serviço remoto por mock e não comprova aprovação Google.
- O adaptador usa REST list respeitando intervalos. streamList/gRPC não foi implementado; o motivo e a alternativa estão documentados em CONFIGURAR_YOUTUBE.md.
- OBS Studio não foi operado nesta execução. O overlay foi validado em Chromium nas duas resoluções; ainda conferir no OBS a composição da cena e leitura do QR por celular na saída final.
- O compositor prioriza elementos v2 e reposiciona os novos cartões. Em uma cena sem espaço livre, chat/destaque ficam temporariamente invisíveis em vez de cobrir os demais.
- No 720p, a fonte do chat é reduzida proporcionalmente para conter cinco cartões. Para legibilidade na saída comprimida, considere três mensagens ou maior canvas.
- Primeiro ensaio da integração encontrou uma restrição de rede loopback do sandbox; a execução autorizada local foi usada. Um teste de Host foi corrigido para usar HTTP nativo, porque fetch não transmitia a sobrescrita de Host. As falhas foram corrigidas antes da matriz final acima.

## Arquivos principais

- `server.js`: migração incremental, estado/perfis v2, validação local de origem, APIs de chat/QR.
- `lib/chat.js`, `lib/oauth.js`, `lib/qr.js`: adaptador, fluxo real OAuth e QR dinâmico.
- `public/live-panel.js`, `public/live-overlay.js`: novos controles e renderização segura.
- `public/overlay.*`, `public/panel.*`, `public/index.html`, `public/skyline.svg`: integração e referências reconstruídas.
- `tests/*.test.js`, `tests/visual/overlay.spec.js`, `playwright.config.js`: testes reproduzíveis.

Git local: commit de baseline original v2, branch `feature/v3`. Nenhum remote, push, recurso Cloud ou serviço pago foi criado.

