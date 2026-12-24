# Configurar YouTube Live

A implementação usa endpoints oficiais. Demo é um simulador separado. Não há client ID universal embutido: o proprietário precisa configurar um projeto Google Cloud. Nenhum recurso Cloud foi criado pela implementação.

## Chave própria

1. Abra https://console.cloud.google.com/ e selecione/crie seu projeto.
2. Em **APIs e serviços → Biblioteca**, procure **YouTube Data API v3** e habilite.
3. Em **APIs e serviços → Credenciais → Criar credenciais → Chave de API**, crie uma chave.
4. Edite a chave e restrinja seu uso à **YouTube Data API v3**. Como as chamadas saem do backend local, restrição por referenciador de site não se aplica; use restrição de IP apenas quando souber seu IP de saída e as implicações. Não publique a chave.
5. Execute o app; em **YouTube Live → Chave própria**, cole a chave e a URL/ID da live, depois **Conectar**. São aceitos IDs de 11 caracteres, watch?v=, youtu.be e youtube.com/live/.
6. O backend consulta `videos.list(part=liveStreamingDetails)` e usa `activeLiveChatId`. Vídeo privado, chat desabilitado, ausência de live ou permissão insuficiente aparecem como erro/sem chat. API key não contorna autorização. Se necessário, escolha OAuth.

Para não digitar novamente a cada execução, copie o exemplo na raiz (apenas se ainda não existir um `.env`):

```powershell
Copy-Item .env.example .env
notepad .env
```

Preencha `YOUTUBE_API_KEY=SUA_CHAVE_LOCAL`, salve e execute `npm start`. A aplicação carrega o arquivo da raiz automaticamente, mesmo iniciada de outro diretório. No painel aparecerá somente **API Key configurada no servidor**; informe a live e clique Conectar. O valor nunca é enviado ao frontend. Sem chave configurada, use o campo manual. Reinicie o servidor após editar o arquivo.

O `.env` guarda a chave em texto simples no computador: mantenha-o privado e fora de compartilhamentos; ele está no `.gitignore`. O `.env.example` é versionado e contém apenas `YOUTUBE_API_KEY=`. Uma variável já definida no processo tem prioridade sobre o arquivo, e a chave do servidor tem prioridade sobre a manual no modo API Key. OAuth continua usando apenas o token.

Alternativa por variável no PowerShell:

```powershell
$env:YOUTUBE_API_KEY = 'SUA_CHAVE_LOCAL'
npm start
```

Não coloque esse valor em scripts versionados, settings ou perfis. A chave própria dá independência de quota; isso não significa que OAuth seja menos seguro.

## OAuth real para aplicativo local

1. No mesmo projeto, habilite **YouTube Data API v3**.
2. Em **Google Auth platform** (ou **Tela de permissão OAuth**), configure Branding, público-alvo, contato e informações exigidas. Para contas de outras organizações, público externo. Enquanto estiver em Teste, adicione explicitamente as contas em **Usuários de teste**.
3. Em **Acesso a dados / Escopos**, adicione somente `https://www.googleapis.com/auth/youtube.readonly`. O app só lê; não pede postagem nem moderação.
4. Em **Clientes / Credenciais → Criar ID do cliente OAuth**, escolha **Aplicativo para computador (Desktop app)**. Copie o client ID. Não use um cliente Web com um segredo confidencial distribuído.
5. No terminal local:

```powershell
$env:YOUTUBE_CLIENT_ID = 'SEU_ID.apps.googleusercontent.com'
npm start
```

O callback é `http://127.0.0.1:3030/api/youtube/oauth/callback` (a porta acompanha `PORT` se configurada). Clientes desktop suportam loopback; não use o fluxo OOB de copiar códigos. O fluxo usa Authorization Code, PKCE S256 e state aleatório com validade de cinco minutos e uso único.

Alguns clientes desktop Google incluem um client secret no arquivo baixado e o endpoint pode exigir esse campo. Se seu cliente exigir, configure **somente no processo local**:

```powershell
$env:YOUTUBE_CLIENT_SECRET = 'VALOR_DO_SEU_CLIENTE_DESKTOP'
npm start
```

Esse valor não substitui PKCE, não deve ser tratado como um segredo confidencial distribuível, não é inserido no navegador nem embutido no aplicativo. Nunca distribua um segredo de cliente Web. Nenhum arquivo de credenciais foi incluído.

6. Clique **Conectar com YouTube**, autorize na página oficial e volte ao painel após a confirmação local. **Listar lives** lista até 50 transmissões ativas da conta autorizada. Você também pode informar uma URL/ID acessível.
7. Selecione **OAuth** e clique **Conectar**. A autorização vale apenas nesta sessão; ao expirar, autorize novamente. Não há armazenamento em disco de access/refresh tokens nem renovação silenciosa. **Desconectar e limpar** encerra leitura, descarta token, chave e mensagens locais; não revoga o consentimento na conta Google. Para revogar definitivamente, use https://myaccount.google.com/connections.

## Outra conta SouJava e publicação

Durante testes, cada outra conta precisa estar na lista de usuários de teste do projeto do proprietário. Para distribuição externa sem essa lista, o proprietário deve preencher e publicar o consentimento; o escopo de leitura pode exigir verificação do Google, domínio, política de privacidade e justificativa. Restrições organizacionais e do próprio YouTube continuam válidas. Publicação e aprovação não foram realizadas nem podem ser presumidas. Alternativamente, outro SouJava usa seu próprio projeto/chave/client ID.

O app mostra o assistente e mantém OAuth indisponível sem client ID. Nenhum login falso, token de exemplo ou sucesso simulado é apresentado como autorização real.

## Transporte, quota e erros

Este conector Node usa o fallback REST `liveChatMessages.list`, porque não inclui um cliente gRPC/protobuf de `streamList`. Há uma única sessão de leitura no backend. Respeita `pollingIntervalMillis`, continua por `nextPageToken`, deduplica IDs e usa backoff em falhas transitórias. Desconexão cancela solicitações pendentes. Fim da live, falta de chat, quota e erro de permissão interrompem a consulta; conecte novamente após resolver a causa.

A documentação oficial consultada informa 5 unidades por chamada de list e streamList e 1 por videos.list. Quota é por requisição, não por mensagem; o intervalo real determina o consumo. O limite do projeto deve ser conferido no Cloud Console: não assuma quota disponível nem cobrança automática. Este app não configura faturamento. Rate limits também podem exigir espera. Consulte os valores atuais antes de planejar uma transmissão longa.

- Lista e erros: https://developers.google.com/youtube/data/live/reference/rest/v3/liveChatMessages/list
- Streaming recomendado pelo Google (não implementado neste adaptador): https://developers.google.com/youtube/data/live/reference/rest/v3/liveChatMessages/streamList
- Vídeo: https://developers.google.com/youtube/v3/docs/videos/list
- OAuth desktop/loopback/PKCE: https://developers.google.com/youtube/data/guides/auth/installed-apps
- Quota: https://developers.google.com/youtube/data/determine_quota_cost
- Políticas: https://developers.google.com/youtube/terms/developer-policies

Validação realizada: somente mocks e testes offline. Pendente: fornecer credenciais, completar publicação/verificação quando aplicável, validar uma live pública real e uma conta de outro SouJava. Não foram realizadas chamadas autenticadas ao Google.
