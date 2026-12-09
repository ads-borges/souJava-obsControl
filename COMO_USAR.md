# SouJava OBS Control v3 — Como usar

Evolução incremental da base v2: mantém palestrante, QR, ticker estático/rolante, uploads, seis posições, cores e até 30 perfis. Acrescenta YouTube Live, Demo offline, chat compacto e comentário destacado independente.

## Iniciar no Windows

Instale Node.js 20 ou superior. No PowerShell, dentro desta pasta:

```powershell
npm ci
npm start
```

Abra [painel](http://localhost:3030). O servidor escuta exclusivamente em `127.0.0.1`. Não exponha a porta à rede. Encerre com Ctrl+C. A v2 não deve estar usando a mesma porta.

## OBS Studio

1. Em **Fontes → + → Navegador**, crie “SouJava v3”.
2. URL: `http://localhost:3030/overlay.html`.
3. Largura 1920, altura 1080 (ou 1280 × 720 para canvas 720p). FPS 30.
4. Coloque a fonte acima da câmera/apresentação. O fundo é transparente.
5. No painel, marque Exibir nos elementos desejados e clique **Aplicar alterações no OBS**.

A prévia usa a mesma fonte e WebSocket do OBS. Nenhuma janela de overlay abre uma segunda leitura do YouTube. O status “OBS conectado” existente indica conexão do painel ao servidor, não detecta o processo do OBS.

## Experimentar sem Google

Na seção **YouTube Live**, envie uma mensagem Demo ou inicie o Demo periódico. Abra “Chat compacto e destaque”, marque **Exibir chat** e aplique. O Demo está sempre identificado e não representa conexão real com YouTube. Para pará-lo, use o mesmo botão ou **Desconectar e limpar**.

Cada mensagem do painel tem **Destacar**; **Remover destaque** retira o cartão. Duração 0 mantém o destaque até remoção; 5/10/15/30 segundos são exemplos temporizados. A duração é capturada no instante do clique. O aviso estático continua independente. O chat do OBS pode ser desligado sem parar a leitura no painel.

Chat: no máximo cinco mensagens, largura até 25%, altura até 30%; expiração padrão 10s e fade 400ms. Não há coluna nem moldura quando vazio. Fonte e espaçamento se adaptam ao canvas e à capacidade. Texto completo permanece no painel; no destaque, mensagens extensas usam fonte menor e rolagem suave automática. O painel guarda somente as 100 mensagens mais recentes em memória.

## Visuais e imagens

- Palestrante simples continua disponível. **Ilustrado sem foto** reconstrói a faixa extensa; **Com foto • ilustrado** usa exclusivamente o upload real. Sem foto, esse último recua ao simples.
- Nome, handle opcional e cargo são dinâmicos. As silhuetas de Brasília são SVG autoral, e molduras/padrões são CSS; as referências PNG não são fundos de overlays.
- O aviso ilustrado requer imagem enviada e inclui megafone SVG e silhueta. Sem imagem, volta ao simples.
- QR simples, ilustrado v2 e **QR estilizado escaneável**. O campo “Logo / arte de apoio” é o upload específico de logo; no estilizado ele também aparece no centro controlado do símbolo. Sem logo, usa marca textual editável e não inventa uma marca oficial.
- QR estilizado usa matriz real da URL, correção H, quatro módulos de quiet zone, localizadores arredondados e duas paletas seguras. O dourado é escurecido para preservar contraste. Decoração fica fora da quiet zone.
- O QR deve continuar grande no vídeo final: leitura por câmera distante depende da resolução, compressão e distância. Confira com o celular na saída real do OBS.
- Cores globais e por elemento continuam disponíveis; QR usa paletas limitadas para manter contraste. **Default** restaura as cores/aparência originais v2 preservando textos, URL, handle e estados de exibição originais. Configurações novas voltam aos defaults discretos v3.

O compositor tenta reposicionar chat/destaque para uma área livre quando QR, ticker ou palestrante ocupam a mesma região. Os elementos v2 têm prioridade; se não existe espaço livre, o novo cartão fica temporariamente invisível. Evite lotar o canvas com avisos extensos e prefira QR no topo quando usar chat/destaque no rodapé.

## Persistência e privacidade

`data/settings.json` continua sendo o estado local. A primeira leitura de dados v2 gera `settings.json.v2.bak`, sem descartar perfis nem imagens. Perfis salvam aparência, não mensagens nem credenciais. Faça backup da pasta `data/` para transportar seus dados; ela é ignorada pelo Git. Não substitua essa pasta por arquivos de demonstração.

A chave manual e os tokens ficam só em memória no backend. Opcionalmente, salve a chave no arquivo local `.env` da raiz (texto simples, ignorado pelo Git): copie `.env.example` para `.env` e preencha `YOUTUBE_API_KEY=SUA_CHAVE_LOCAL`. O arquivo é carregado automaticamente a cada inicialização, sem redigitar a chave. O painel mostra apenas “API Key configurada no servidor”. Sem essa configuração, a entrada manual continua disponível. A variável já definida no ambiente tem prioridade sobre o `.env`; no modo API Key, a chave do servidor tem prioridade sobre a manual. Reinicie após alterar o arquivo. OAuth usa exclusivamente seu token. Ao reiniciar, não há reconexão automática; é preciso conectar novamente. A chave digitada é apagada do campo após conectar. Tokens OAuth são descartados ao desconectar e expiram sem renovação silenciosa. O servidor não registra mensagens nem segredos. O painel e o overlay recebem mensagens durante a sessão: trate a transmissão como pública.

Veja [configuração do YouTube](docs/CONFIGURAR_YOUTUBE.md), [testes realizados](docs/TESTES.md) e [comparação visual](docs/COMPARACAO.html). Capturas estão em `docs/capturas/`.

## Verificação local

```powershell
npm run check
npm test
npx playwright install chromium
npm run test:visual
```

Os testes usam dados temporários, mocks de Google e portas 3137/3138. Não precisam de credenciais. Nenhuma conexão Google real, aprovação OAuth ou execução no OBS foi validada nesta entrega.

## Acabamento visual refinado

Os ilustrados agora oferecem **Acabamento ilustrado → Referência original • refinado**, além de **Ilustrado v3 anterior**. Veja [a revisão lado a lado](docs/REVISAO_VISUAL.html) e [o relatório de refinamento](docs/REFINAMENTO_VISUAL.md).

No aviso, uma quebra de linha separa a chamada forte do texto secundário. No QR estilizado, o upload é inserido no centro do símbolo; controles específicos permitem trocar as três cores dos módulos, com contraste protegido. A marca padrão usa o emblema da referência fornecida e texto vivo. Códigos densos crescem automaticamente para preservar leitura. O modelo simples e o Default v2 permanecem disponíveis.
