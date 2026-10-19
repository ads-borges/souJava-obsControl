# SouJava OBS Control v3 — Especificação de implementação

**Status:** requisitos aprovados; executar a implementação. **Base obrigatória:** código v2 incluído nesta pasta. **Idioma:** português brasileiro para UI e documentação. **Tecnologia atual:** Node.js >=20, Express 4, ws, qrcode, HTML/CSS/JS estático. Preferir mudanças incrementais, sem reescrever a aplicação em framework novo. O projeto é local e fornece overlay OBS em `http://localhost:3030/overlay.html` e painel em `http://localhost:3030`.

## 0. Modo de trabalho autônomo

1. Inspecione `server.js`, `public/`, `package.json`, README e o funcionamento dos estados/perfis da v2 antes de alterar.
2. Crie um plano técnico sucinto internamente, implemente por etapas, rode os comandos disponíveis, corrija falhas e finalize com relato objetivo.
3. Não pergunte sobre decisões cobertas neste documento. Decida detalhes não essenciais com critérios conservadores. Não envie alterações remotas ou configure cobranças/Cloud sem consentimento. Se não houver Git, inicialize Git LOCAL com commit base da v2 e use uma branch feature; não invente remote.
4. Pode adicionar bibliotecas com manutenção e licenças adequadas. Não adicionar frameworks pesados se não forem necessários.
5. Não remover recursos nem apagar arquivos de usuário. Fazer backup/migração dos dados existentes. Credenciais reais não serão fornecidas durante a execução: IMPLEMENTE e TESTE com mocks; marque claramente o que só poderá ser validado com o usuário conectado.
6. Não simular que OAuth funciona se faltar client ID/configuração/publicação no Google Cloud. Documente e implemente o máximo possível do fluxo real.

## 1. Preservação da v2 (contrato de retrocompatibilidade)

Tudo que já existe deve continuar funcionando: lower third de palestrante, nome/cargo, QR simples, ticker estático e rolante, seis posições do QR/ticker estático, upload de imagem, estilos simples/ilustrados, cores tema/global e por elemento, opacidade, até 30 perfis, botão Default, estado persistente em `data/settings.json`, WebSocket, URL `/overlay.html`, e portas/rotas atuais (`/api/bootstrap`, `/api/state`, `/api/presets`, `/api/upload`, `/api/qr`).

- A v3 deve ler o `data/settings.json` gerado pela v2, migrando campos não existentes por defaults novos; alterações de presets antigos não podem causar perda de conteúdo.
- **Default**: restaurar exatamente a aparência padrão v2 dos elementos existentes, sem limpar textos do palestrante nem URLs/valores correntes. Os novos controles podem ter defaults v3 discretos. Perfis atuais não são descartados.
- Preservar layout simples quando o usuário selecionar simples ou quando uma imagem exigida pela variante ilustrada não estiver disponível.
- Evitar regressão nas ações de exibir/ocultar e nas animações.

## 2. YouTube Live Chat: fontes e conexão

**Objetivo:** visualizar mensagens do chat em tempo real dentro do painel, e opcionalmente colocar um chat compacto no canto inferior direito do OBS.

### 2.1. Modos de conexão no painel

A) **Chave própria (avançado/independente):** usuário cola API Key do próprio projeto Google Cloud, já ativado para YouTube Data API v3; fornece URL da live ou ID do vídeo (youtube.com/watch?v=..., youtu.be/..., youtube.com/live/..., ID), e clica em Conectar. Valide formato e vídeo, obtenha `activeLiveChatId` pelo endpoint oficial `videos.list` com `part=liveStreamingDetails`. Para transmissões acessíveis publicamente, tente leitura com API key; se um endpoint/recurso exigir autorização ou a live não expuser o chat, comunique claramente e ofereça OAuth. Nunca contornar restrição de acesso.

B) **Conexão fácil (OAuth):** painel oferece botão **Conectar com YouTube**, fluxos de autorização reais e seleção de live quando autorizado. Preferir OAuth 2.0 Authorization Code + PKCE em loopback/localhost seguindo documentação para aplicativo local/desktop. Solicitar menor escopo viável; guardar tokens com cautela, evitar expô-los a overlay, API de estado, logs e Git. Explicar como configurar client ID e status de publicação/verificação do consentimento Google. Um login para terceiros sem configuração **depende de fornecer/publicar um OAuth client do aplicativo**; não é possível inventar esse client ID nem remover as exigências do Google. Se não houver credenciais configuradas, deixar funcional o assistente passo a passo, com aviso honesto em vez de botão que finge login. Não distribuir client secret confidencial. Não exigir login para usar funções offline.

**Observação de segurança:** OAuth bem implementado não é menos seguro que API Key. A chave própria oferece independência de quota, não uma promessa de maior segurança. API keys e tokens devem ficar exclusivamente no processo/armazenamento local, não no JS do navegador, HTML do OBS, WebSocket ou parâmetros públicos. Não persistir texto de segredos em settings.json ou perfis. Para chave API, ideal usar credencial local separada com permissão restrita/criptografia apropriada quando viável, e não exportar/commitá-la. Se necessário, usar variável de ambiente ou armazenamento do SO como alternativa documentada. Porta deve continuar bind `127.0.0.1` por padrão; proteger APIs sensíveis da origem de sites remotos, validar Host/Origin e evitar endpoints de leitura de segredos.

### 2.2. Recepção de mensagens

- Preferir `liveChatMessages.streamList` se suportado pelo modo de autenticação/conector Node escolhido, com baixa latência, retomada por `nextPageToken`, reconexão com backoff e cancelamento limpo. Se streamList não for possível, `liveChatMessages.list` respeitando `pollingIntervalMillis`/`nextPageToken`, sem polling agressivo.
- Desduplicar por `message.id`. Filtrar para mensagens de texto adequadas, ignorando tipos de sistema não exibíveis; respeitar eventos de remoção e a moderação já feita pelo YouTube. NÃO adicionar painel de moderação próprio.
- Exibir autor, mensagem, hora (painel), avatar opcional. Não fazer HTML injection/XSS: usar `textContent`, sanitização dos campos e validação de URLs de imagem externas.
- Evitar que páginas do overlay gerem requisições duplicadas à API: **uma conexão YouTube no backend**; distribuir aos clientes por WebSocket já existente.
- Estado de conexão visível: desconectado/conectando/ao vivo/reconectando/sem chat/live encerrada/quota/erro de permissão. Erros tratados sem travar overlay. Ao reiniciar, não transmitir chat automaticamente sem intenção/configuração explícita.
- Quota e limites em documentação; não assumir que mensagem = requisição. Mostrar erros de quota compreensíveis.
- Precisa de **modo Demonstração / Simulador offline**, com exemplos de mensagens enviadas manualmente ou periodicamente, para testar visual, animação, painel e destaque sem credenciais ou live, explicitamente rotulado Demo e sem confundir com YouTube real.

## 3. Chat compacto no OBS (inferior direito)

- Posicionamento default **inferior direito** (não esquerdo).
- **Largura máxima default 25% do canvas 1920 px = 480 px. Altura máxima 30% = 324 px; nunca reservar esse espaço se houver menos conteúdo.** Máximos são limites, não tamanho fixo; painel pode editar largura/altura com limites seguros.
- Mostrar no máximo **5 mensagens** (configurável 1–5), tamanho pequeno porém legível em 1080p; bordas discretas, pouco padding, fundos por cartão levemente escuros/translúcidos, área geral transparente, cores alinhadas ao default v2.
- Novas mensagens entram com animação curta e discreta, as antigas expiram automaticamente (default 10 s, configurável) e saem com fade (p.ex. 400 ms). Se nenhum comentário estiver visível, **não deixar fundo, título, moldura, coluna nem espaço visível**.
- Suporte a mensagens longas: limitar o texto a 2 linhas (ou máximo configurável pequeno); truncamento visual; nomes longos também truncados; conteúdo completo fica no painel e no destaque.
- Avatar mínimo e opcional; se causa excesso de peso, pode iniciar sem foto no chat flutuante, mantendo suporte no destaque.
- Incluir opção ligar/desligar chat do overlay sem desconectar a leitura do painel; um chat que parou de receber mensagens desaparece sozinho ao expirar conteúdo.
- Testar em 1920x1080 e 1280x720 e garantir que QR, lower third e ticker não sejam indevidamente cobertos; estabelecer camadas CSS (`z-index`) e comportamento para conflitos. Não redesenhar cenas inteiras.

## 4. Comentário em destaque no OBS (inferior esquerdo)

- No painel, cada comentário possui ação **Destacar**. Um clique destaca exatamente aquela mensagem, outro botão **Remover destaque**. Não precisa copiar/colar ou moderar.
- **Posição default inferior esquerdo**, independente do chat compactado (direita), do ticker e do aviso estático atual. Também permitir usar outras posições, respeitando os seis posicionamentos já existentes.
- Usar a linguagem visual do `StaticTicket.png`: branco suave, vermelho, dourado, texto escuro, moldura e ornamentos; reproduzir a estética, não inserir texto da imagem original como conteúdo.
- Cartão com nome do autor, mensagem integral com limite de espaço e rolagem/redução sensata para textos longos, avatar quando disponível; entrada/saída animada.
- Duração selecionável: manual até retirar ou temporizado (ex.: 5,10,15,30 s). Se temporizado, o sistema remove automaticamente; não ocultar mensagem que esteja marcada manualmente.
- Manter o destaque **separado** do aviso/ticker estático original: destacar não altera nem sobrescreve seu texto, estado ou modo. Um aviso ativo e um comentário destacado podem coexistir (salvo conflito visual resolvido na composição).
- Prioridade à fidelidade com referências, mas em tamanhos adequados para a tela, não alargar faixa por toda a transmissão sem necessidade.

## 5. Redesenho fiel das referências (não gerar PNGs fixos)

Referências anexas em `docs/referencias-visuais/`:

- `LowerThird.png` — nome grande, usuário X, descrição numa faixa extensa: moldura vermelha escura com detalhes dourados, fundo branco, padrões geométricos e pontos amarelos.
- `lowerThirdsImage.png` — variação com FOTO CIRCULAR À ESQUERDA, nome/handle/cargo sobre faixa branca, detalhes vermelhos/dourados e silhuetas de Brasília.
- `StaticTicket.png` — aviso branco/vermelho/dourado com ícone megafone grande, título AVISO, texto de duas linhas, logotipo à direita, silhuetas de Brasília no rodapé.
- `qrCode.png` — **estética vermelha, amarela e preta**, módulos/pontos coloridos com formas arredondadas e formas de localizadores, **logotipo SouJava no centro**, silhueta de Brasília e elementos decorativos. ATENÇÃO: imagem artística é apenas REFERÊNCIA VISUAL e pode não ser um QR codificado válido. Não servir imagem original como QR real.

Objetivo explícito: **alta fidelidade visual** (composição, hierarquia, cores, proporções, recortes, cantos, linhas, detalhes, logo e silhueta) em layouts reconstituídos dinamicamente em HTML/CSS/SVG.

- Manter variantes atuais simples como opção, sem regressão.
- No modo ilustrado, reconstruir visual para textos dinâmicos, foto real do palestrante quando enviada, logo/imagem opcional e cores editáveis do painel. Se foto/imagem essencial não foi enviada, recuar para modo simples como na v2. Ornamentos decorativos podem ser SVG autoral inspirado na referência, sem hardcode de nome/handle.
- Não use uma fotografia ilustrativa artificial como foto real. Mantenha foto carregada pelo usuário. Se não houver arquivo de logotipo isolado (referências são imagens compostas), forneça upload específico de logo opcional no painel; não invente logo oficial vetorizada como se fosse licenciada. Pode haver marca textual estilizada editável caso não exista logo.
- Manter identidade principal SouJava Brasília; não criar motor multi-comunidades nem reformular branding nesta versão. Os perfis e temas atuais já servem à personalização.

### 5.1 QR Code ESTILIZADO E ESCANEÁVEL

- Gerar **a partir da URL atual**, usando biblioteca que suporta personalização por módulos, opções de cores e logo central. Preservar modo QR simples existente.
- No modo estilizado: módulos visivelmente coloridos PRETO/VERMELHO/AMARELO, arredondados/geométricos, localizadores destacáveis, quadrado de logo no centro sobre área de exclusão apropriada, fundo branco suficiente e ornamentação EXTERNA ao símbolo de QR (Brasília/linhas/pontos).
- Não copiar pseudo-QR da imagem como matriz real. Não sacrificar leitura em troca de desenho: correção de erro H, contraste adequado, quiet zone sem decorações, tamanho mínimo viável, imagem de logo com margem segura, evitar múltiplos logos interferindo nos localizadores, não usar estilos que apaguem informações estruturais críticas.
- O usuário pode trocar a URL e o logo pelo painel; preservar cores dinâmica; opção de voltar ao QR simples. Validar URL http/https.
- Criar testes automatizados que GEREM vários QRs de URLs diferentes e tentem decodificar os símbolos (via biblioteca de leitura apropriada) em PNG, idealmente nos tamanhos típicos de exibição; se o QR estilizado falhar, ajustar proporção/tamanho até funcionar. Explicar que leitura por câmera distante depende do tamanho real no vídeo.
- Para QR do exemplo há logos e emblemas decorativos que confundiriam leitores; isolá-los fora da zona de QR ou no centro controlado, mantendo scanners interoperáveis.

## 6. Painel e estado

- Criar nova seção/aba **YouTube Live**, com conexão, URL/ID do vídeo, escolha de método, estado de conexão, chat recebido com scroll, botões de destacar/remover e botão de teste Demo.
- Configs de chat: mostrar/ocultar, no máx. 5, tempo, largura max default 25%, altura max default 30%, fonte pequena, cor/opacidade, posição (default inferior direito), animação e preview ao vivo.
- Configs de destaque: tema baseado no ticket ilustrado, exibir, tempo automático/manual, posição default inferior esquerdo, preview. Ações devem refletir no OBS em tempo real.
- Configs visuais de QR: simples/estilizado, cor dos módulos e marcadores com presets seguros, logo central opcional; manter paleta v2 Default, cores customizadas, imagens atuais e persistência.
- Dados de credenciais nunca devem aparecer na resposta `/api/state`/`/api/bootstrap` ou nos WebSockets de OBS; armazenar metadados não sensíveis sobre conexão e preferências. Não salvar mensagens pessoais em perfis, backups ou logs desnecessariamente; retenção em memória e limpeza ao desconectar.
- Sem conexão ao YouTube, v2 continua usável. Se não houver chat disponível ou plataforma offline, a aplicação continua estável.

## 7. Persistência / segurança / distribuição

- Persistir alterações de UI e perfis sem sobrescrever conteúdo da v2. Criar migração e testes.
- Serviços somente em `127.0.0.1` por padrão. Previna XSS em mensagens do chat e SSRF por URLs de imagens, upload e IDs. Não abrir porta de controle OBS para LAN sem autenticação explícita.
- Adicionar `.gitignore` para secrets, env, backups, logs e data de usuários. Não commitar chaves nem tokens. Evitar expor secrets em traces e URLs de páginas.
- Evitar credencial única embutida compartilhada com todos os SouJavas (vazamento/quotas compartilhadas). OAuth universal exige Google Cloud próprio com consentimento publicado e possivelmente verificação. Implementar configuração honesta e rotas de fallback sem simular funcionalidade não disponível.
- Não solicitar permissões adicionais de moderação/postagem se só precisa ler chat. Não implementar postagem automática em chats.

## 8. Testes / entrega

Criar e executar testes que cubram (usar mocks sem credenciais reais):

1. v2: `npm run check`, smoke da UI e overlays e regressão de estados/perfis, upload e QR básico.
2. Migração de settings e presets v2, restauração Default não destrutiva.
3. API do YouTube com adaptador mockado: conexão, mensagens em sequência, duplicação, erro 403/404/quota, queda/reconexão, eventos de exclusão/moderação, fim da live.
4. Demo offline: painel recebe 5 mensagens, OBS renderiza em região **até 25% × 30%** sem bloco ocioso; após 10s de silêncio desaparece completamente (fake timers).
5. Destaque de qualquer mensagem, remoção manual e timer, independência do ticker.
6. QR dinâmico com logo e cores distintas, decodificação do conteúdo original; garantir quiet zone.
7. Testes visuais ou capturas em 1920x1080 e 1280x720 do painel, chat, ticket em destaque, lower thirds simples/ilustrados, QR simples/colorido; comparar lado a lado com `docs/referencias-visuais` e ajustar detalhes visuais.
8. Verificar tratamento de credenciais e não vazamento via API/WS/overlay, validação de payloads e HTML de usuários.

**Entregáveis:**
- código v3 implementado incrementalmente;
- README `COMO_USAR.md` (ou README atualizado) em português, com inicialização Windows, menu das fontes do OBS e uso dos modos API Key/OAuth;
- `docs/CONFIGURAR_YOUTUBE.md` com passos exatos no Cloud Console para API Key e OAuth, limites conhecidos, responsabilidades de publicação/verificação, processo em conta de outro SouJava;
- `docs/TESTES.md` com comandos/testes executados, o que não foi possível validar sem live/chave;
- capturas ou instruções simples para visualizar todas as variações; exemplos de dados sem segredos.

### Definição de pronto

Não declarar como pronto se painel apenas simula YouTube real. Separar explicitamente: **implementado e testado offline**, **validado com API real** (somente se houver credenciais) e **dependente de credenciais/publicação** (OAuth). Não afirmar aprovação/validação de Google sem processo real. Corrigir testes antes de encerrar; se algo ficar tecnicamente bloqueado, relatar o bloco e entregar o restante completo.

## 9. Fontes oficiais para implementar corretamente

- Quotas/custos: https://developers.google.com/youtube/data/determine_quota_cost
- Stream de mensagens: https://developers.google.com/youtube/data/live/reference/rest/v3/liveChatMessages/streamList
- Fallback de consulta: https://developers.google.com/youtube/data/live/reference/rest/v3/liveChatMessages/list
- Informações de vídeo: https://developers.google.com/youtube/v3/docs/videos/list
- OAuth para app local: https://developers.google.com/youtube/data/guides/auth/installed-apps
- Diretrizes da API: https://developers.google.com/youtube/terms/developer-policies

Faça as implementações, execute os testes, corrija o que for possível e gere um resumo com tabela de funcionalidades e status, arquivos alterados e passos de validação. O único trabalho manual restante deve ser fornecer credenciais reais/publicar OAuth e testar visualmente no OBS quando necessário.
