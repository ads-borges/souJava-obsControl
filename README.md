# SouJava Brasília — Painel OBS 3.0

A v3 evolui esta base com YouTube Live, Demo, chat compacto e destaque. Comece por [COMO_USAR.md](COMO_USAR.md); configuração Google em [docs/CONFIGURAR_YOUTUBE.md](docs/CONFIGURAR_YOUTUBE.md) e validação em [docs/TESTES.md](docs/TESTES.md).

As seções abaixo documentam os recursos preservados da v2.

Controle em tempo real sobre a transmissão do OBS: nome do palestrante, QR Code escaneável e mensagens estáticas ou rolantes, com múltiplos perfis visuais.

## Requisitos

- Windows, macOS ou Linux com **Node.js 20+**
- **OBS Studio** com a fonte **Navegador** habilitada
- Primeira instalação: acesso à internet para `npm install`

## Instalação (Windows / PowerShell)

1. Extraia todo o conteúdo do ZIP.
2. Abra o terminal **dentro da pasta** `soujava-obs-panel-v2`.
3. Execute:

```powershell
npm install
npm start
```

4. Abra o painel: http://localhost:3030
5. No OBS, adicione uma fonte **Navegador** com URL:

   `http://localhost:3030/overlay.html`

   Configure **largura = 1920** e **altura = 1080**, deixe acima da câmera e da captura de apresentação. Se o vídeo estiver em outra resolução, ajuste o tamanho da fonte no OBS.

> Se a versão anterior estiver em execução na porta 3030, pare-a no terminal (`Ctrl+C`) antes de executar esta versão.

## O que mudou na versão 2.0

- **Tema global:** cor principal, secundária, fundo, opacidade (0–100%) e texto.
- **Cores por elemento:** opcionalmente substitua as cores globais no palestrante, QR ou ticker.
- **Perfis:** crie, nomeie, carregue e exclua até 30 perfis de aparência. O perfil **Default** é fixo e não pode ser excluído.
- **Persistência:** configurações atuais e perfis ficam no arquivo `data/settings.json`. As imagens enviadas ficam em `data/uploads/`.
- **Palestrante:** visual simples original, ou visual ilustrado quando houver foto enviada.
- **QR Code:** seis posições. Visual ilustrado com logo/imagem opcional. **O QR escaneável é sempre gerado pelo link**, independentemente da imagem decorativa.
- **Mensagem estática:** seis posições, com opção de aviso ilustrado usando logo/imagem.
- **Mensagem rolante:** faixa contínua em largura total no topo ou rodapé.
- **Fallback:** se escolher um visual ilustrado sem imagem, o OBS usa automaticamente o visual simples.

## Como salvar e carregar perfis

1. Ajuste cores, opacidade, posições e variantes visuais.
2. Clique **Aplicar alterações no OBS**.
3. Insira um nome (por exemplo, `Perfil 1 - Vermelho`) e clique **Salvar novo perfil**.
4. Para restaurar, selecione o perfil e clique **Carregar perfil**.
5. Clique **Voltar ao Default** para restaurar o visual da versão anterior.

Os perfis salvam **aparência, posições e escolhas de imagem**, mas **não substituem nomes, legendas, URLs nem mensagens da live**, preservando os dados já digitados.

## Sobre as imagens de exemplo

As imagens fornecidas são **referências de estilo**, não máscaras editáveis: textos e elementos gráficos estão incorporados ao PNG. Esta versão recria a linguagem visual através de HTML/CSS, mantendo todo texto editável.

Para obter a versão ilustrada, envie uma **foto do palestrante** na seção Palestrante, um **logo/imagem** na seção QR Code e um **ícone/logo** na seção Mensagem. Não envie o PNG de exemplo de QR como código real: ele é apenas uma ilustração. Use uma URL no campo próprio para gerar um QR escaneável.

## Copiar dados para outro computador

Copie a pasta `data/` junto com o projeto (ela guarda perfis e uploads). O ZIP de distribuição vem com essa pasta vazia e com o estado inicial Default.

## Segurança e privacidade

- O servidor escuta **somente em `127.0.0.1`**, para uso local, e não exige login.
- Upload permitido: PNG, JPG e WEBP de até 5 MB. Evite imagens pessoais que você não tem autorização para exibir.
- Não exponha a porta 3030 na internet.
- Não exclua o diretório `data` se quiser preservar os perfis.

## Diagnóstico

- Se o OBS estiver em branco: confirme `npm start`, a URL correta da fonte Navegador, largura e altura 1920×1080 e clique **Exibir** + **Aplicar alterações**.
- Se um QR não aparecer, informe um endereço completo `https://...`.
- Se a fonte Navegador estiver apontando à versão antiga: reinicie a fonte e limpe o cache, ou remova e adicione novamente.
- Se faltar módulo no Node: execute `npm install` na pasta do projeto.
