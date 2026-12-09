# Refinamento visual — referências originais

Entrega local de 19/10/2026. Os modelos foram reconstruídos incrementalmente em HTML, CSS e SVG, preservando os dados dinâmicos e as funções da v3. Nenhuma dependência foi adicionada nesta etapa.

Abra [a revisão visual lado a lado](REVISAO_VISUAL.html). Ela contém recortes das quatro referências e capturas reais de cada componente, separadamente, nas duas resoluções. As comparações PNG também estão em `docs/capturas/refinamento/`.

## Como selecionar

No painel, escolha o visual ilustrado desejado e o acabamento **Referência original • refinado**. Aplique as alterações no OBS.

- **Palestrante / Ilustrado sem foto:** faixa extensa com recortes; nome, handle e cargo permanecem editáveis.
- **Palestrante / Com foto • ilustrado:** foto circular sobreposta, usando seu upload. Sem foto, continua o fallback simples.
- **Mensagem / estática / ilustrado:** novo aviso horizontal. Uma quebra de linha no campo Mensagem separa a chamada forte do texto secundário. Sem imagem enviada, o acabamento refinado usa a marca da referência; envie outra imagem para substituí-la.
- **QR / QR estilizado escaneável:** módulos vermelhos/dourados/pretos e marca central. O upload “Logo / arte de apoio” substitui a marca no próprio símbolo; enviar a imagem preserva a seleção do QR estilizado. As cores dos módulos agora têm controles específicos, persistidos nos perfis. A paleta Clássica usa esses controles; Vinho mantém o preset seguro.
- **Ilustrado v3 anterior:** mantém o acabamento anterior como opção nos três componentes. O QR simples também permanece disponível.

O acabamento afeta apenas elementos ilustrados. O CSS original de `overlay.css` não foi alterado. O estilo simples/Default v2 continua com as mesmas fontes, cores e aparência; a comparação automática entre acabamentos confirmou igualdade pixel a pixel do palestrante simples nas duas resoluções. Textos não são apagados pelo Default.

## Comparação visual realizada

Foram abertas as quatro referências e avaliadas as capturas individuais em comparação lado a lado, além da composição sobre fundo transparente. Houve múltiplas rodadas de ajustes após as capturas; a primeira rodada não foi considerada final.

| Componente | Revisão e ajustes observados |
|---|---|
| Lower Third sem foto | Faixa horizontal, contorno vermelho com chanfro esquerdo e recortes à direita, borda interna dourada, nome com forte hierarquia, handle com badge X, linha dourada, pontos e padrões geométricos translúcidos. Cargo mantido em uma linha, com redução e elipse quando necessário. |
| Lower Third com foto | Proporção total aproximada de 3,6:1, círculo sobreposto com anéis vermelho/branco/dourado, corpo deslocado, nome/handle/cargo alinhados e silhueta discreta à direita. Ajustadas altura das linhas e margem inferior depois de detectar cargo encostando na moldura. |
| Aviso estático | Proporção aproximada de 4,73:1, megafone vetorial vermelho com traços dourados e brancos, separador vertical, título AVISO vermelho, chamada em negrito e texto secundário cinza, marca à direita, círculos recortados, pontos e Brasília no rodapé. A silhueta foi suavizada e deslocada para baixo após comparação. |
| QR | Composição quadrada sem cabeçalho/cartão convencional, localizadores vermelhos arredondados, módulos agrupados por cor, marca central, circuitos externos, círculos decorativos e silhueta no rodapé. Quiet zone permanece branca, sem ornamentos. |

Os contornos e silhuetas são vetores autorais aproximados; não são cópias pixel a pixel do PNG. O QR original é artístico: sua matriz, os emblemas dentro dos localizadores e sua grande área central não foram reproduzidos literalmente, pois comprometeriam a leitura de um código real. A área central aqui é controlada e os padrões estruturais são preservados. Cores muito claras são escurecidas automaticamente para manter contraste.

## Dados, transparência e origem das imagens

Nomes, handles, cargos, textos de aviso, marca textual, matriz QR e cores permanecem dinâmicos. Texto de transmissão e QR não foram rasterizados. As molduras, megafone, geometrias e silhuetas são SVG/CSS; o fundo externo continua transparente para OBS.

O pequeno emblema usado na marca padrão foi **isolado da referência fornecida**, sem inventar ou redesenhar uma logo oficial. Apenas o símbolo gráfico é PNG; as palavras da marca são texto vivo. O upload do usuário pode substituí-lo. Veja `public/art/README.md` e o script reproduzível `tools/prepare-reference-assets.cjs`.

A foto das capturas foi extraída da própria referência **somente como fixture do ensaio visual** e enviada ao servidor de teste isolado. A aplicação não recebe uma foto padrão nem altera uploads de palestrantes reais. Os dados da pasta `data/` do usuário não foram usados pelos testes.

## QR: leitura e densidade

Todos os símbolos novos usam correção H e pelo menos quatro módulos de quiet zone. Em matrizes densas, a zona branca cresce para cinco módulos e a área da logo diminui; padrões de função/alinhamento permanecem intactos.

O teste ampliado detectou falha ao reduzir uma URL de 392 caracteres para 335 px, inclusive no QR convencional de controle. A correção foi dimensionar códigos densos em múltiplos inteiros da matriz: o overlay amplia o símbolo para aproximadamente quatro pixels por módulo em 1080p e três em 720p. A expansão também participa da composição para evitar colisões.

Isso preserva a leitura dos casos testados sem fingir que qualquer matriz pode ser legível em qualquer tamanho. URLs muito extensas continuam sujeitas à capacidade máxima do formato QR e ao espaço do canvas; prefira links curtos na transmissão. A leitura por celular à distância depende também da compressão e resolução do vídeo final.

## Testes efetivamente executados

| Verificação | Resultado |
|---|---|
| Check de sintaxe de todos os scripts, incluindo os novos arquivos | Passou |
| `node --test tests/*.test.js` | 15 testes passaram |
| 24 combinações QR da suíte anterior | Todas decodificadas |
| 40 combinações adicionais: cinco URLs, quatro tamanhos por densidade, marca padrão/upload e cores customizadas | Todas decodificadas |
| QR renderizado pelo navegador, URL curta e URL de 392 caracteres em cada resolução | 4 leituras passaram |
| `node node_modules/@playwright/test/cli.js test` | 6 testes passaram |
| Capturas isoladas dos quatro modelos, composição e textos longos em 1920×1080 e 1280×720 | Geradas e revistas |
| Fallback sem foto e acabamento anterior | Verificados |
| Perfis/Default/migração/upload, OAuth, API Key/.env, Demo/chat/destaque e segurança de origem | Regressão passou |
| Novas cores de módulos e seleção do acabamento em perfis | Verificadas na integração |

Os comandos normais continuam sendo `npm run check`, `npm test` e `npm run test:visual`. Nesta sessão, o atalho npm não estava no PATH: foram usados Node diretamente e o runner do Playwright. O check equivalente foi executado com:

```powershell
node -e "require('child_process').execSync(require('./package.json').scripts.check,{stdio:'inherit'})"
node --test tests/*.test.js
node node_modules/@playwright/test/cli.js test
node tools/make-visual-review.cjs
```

O teste HTTP/WebSocket precisou da execução local autorizada fora da restrição de loopback do sandbox. Não houve chamada autenticada ao Google, push, alteração em recursos Cloud ou gasto. Resta apenas a revisão na cena real do OBS e o ensaio da câmera do celular na saída transmitida; os bloqueios externos Google da documentação anterior permanecem iguais.

A transparência externa também foi conferida nos PNGs das composições em 1080p e 720p: o pixel fora dos elementos manteve alpha zero. As comparações finais foram regeneradas com `node tools/make-visual-review.cjs` após a última captura e novamente abertas para revisão.
