# SouJava OBS Control — Manual do operador

Use o **painel** para escolher o que vai ao ar. No OBS Studio, a fonte **Navegador** exibe esses elementos sobre a câmera e os slides.

## Antes de entrar ao vivo

- [ ] Abra o [painel local](http://localhost:3030) e confirme a cena correta no OBS.
- [ ] Confira nome, cargo e foto do palestrante da vez.
- [ ] Leia o QR Code com o celular na saída do OBS e confira o destino.
- [ ] Teste um destaque e verifique se ele deixa os slides legíveis.
- [ ] Desligue o Demo, limpe as mensagens de ensaio e confira a live selecionada.
- [ ] Oculte o que não deve aparecer na abertura e clique em **Aplicar alterações no OBS**.

> **Se algo errado aparecer ao vivo**, oculte a fonte Navegador pelo ícone de olho em Fontes. Isso retira todos os elementos dessa fonte. Corrija no painel, aplique e confira a prévia antes de voltar a exibi-la.

## 1. Iniciar no Windows

Na primeira instalação, use Node.js 20 ou superior. Abra o PowerShell na pasta que contém `package.json` e instale as dependências com `npm ci`.

A cada evento, execute `npm start` nessa pasta. Mantenha o terminal aberto e acesse o [painel](http://localhost:3030) no mesmo computador. O servidor é local: não exponha a porta 3030 à rede.

## 2. Preparar a cena no OBS Studio

1.  Selecione a cena. Em **Fontes → + → Navegador**, crie uma fonte chamada **SouJava Control**. Se ela já existir, confira as propriedades em vez de duplicá-la.
2.  Informe `http://localhost:3030/overlay.html`. Não use o endereço do painel nessa fonte.
3.  Use **1920 × 1080** para uma tela de 1080p ou **1280 × 720** para 720p. Configure **30 FPS**.
4.  Posicione a fonte acima da câmera e da apresentação na lista de fontes.
5.  No painel, marque **Exibir** no elemento desejado e clique em **Aplicar alterações no OBS**. Confira o resultado na cena.

**“OBS conectado”** indica que o painel está conectado ao servidor local. Não confirma que o OBS está aberto nem que a fonte está visível.

## 3. Ensaiar sem conta Google

Em **Chat compacto e destaque**, marque **Exibir chat** e aplique. Em **YouTube Live**, envie uma mensagem Demo ou inicie o Demo periódico. Confira se a mensagem aparece no OBS e clique em **Destacar**. Depois, use **Remover destaque**.

Encerre o ensaio com **Desconectar e limpar** antes de conectar a live real. O Demo testa a exibição, não a conexão com o YouTube.

## 4. Conduzir a transmissão

### Apresentar uma pessoa

Preencha nome, cargo e, se desejar, o identificador de rede social. Escolha **Ilustrado sem foto** ou envie uma imagem para **Com foto • ilustrado**. Sem o arquivo, o painel usa o modelo simples. Marque **Exibir** e aplique. Ao terminar a apresentação, desmarque e aplique novamente.

### Divulgar um link ou aviso

Informe a URL do QR Code. Para incluir um logotipo, use **Logo / arte de apoio**. Se houver chat no rodapé, prefira o QR no topo. Teste a leitura depois de qualquer mudança de tamanho ou posição.

Use um aviso fixo para uma mensagem curta ou a faixa rolante para um comunicado maior. O aviso ilustrado precisa de uma imagem enviada; sem ela, aparece o modelo simples.

### Reutilizar a aparência

O painel aceita até 30 perfis de aparência. Ao carregar um perfil, revise textos, imagens e links antes de aplicar. Perfis não armazenam mensagens nem credenciais. **Default** restaura a aparência original; não use esse botão para limpar o conteúdo do evento.

### Receber perguntas do YouTube

1.  Antes do evento, siga o [guia de configuração do YouTube Live](docs/CONFIGURAR_YOUTUBE.md). Se usar **Chave própria**, informe a chave e o endereço da transmissão na seção **YouTube Live**.
2.  Confirme a chegada de uma mensagem real no painel. Para moderar antes de exibir, mantenha **Exibir chat** desmarcado e aplique. O painel continua recebendo mensagens.
3.  Leia a pergunta inteira. Escolha a duração **antes** de clicar em **Destacar**. Com duração **0**, o cartão permanece até você clicar em **Remover destaque**. Para uma retirada automática, escolha, por exemplo, 15 segundos.
4.  Se optar pelo chat visível, a tela mostra até cinco mensagens. Por padrão, cada uma expira em 10 segundos. O painel mantém as 100 mais recentes em memória.

## 5. Resolver problemas durante o evento

| Sintoma                              | O que conferir                                                                                                                                      |
|--------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| O painel não abre                    | Veja se `npm start` continua ativo. Se a porta 3030 estiver ocupada, confira se já há outra instância do aplicativo aberta.                         |
| A cena está vazia                    | Confira a URL com `/overlay.html`, o ícone de olho e a ordem das fontes. Marque **Exibir** e aplique. Sem elementos ativos, o fundo é transparente. |
| O destaque sumiu                     | Remova um aviso ou mova o QR para liberar espaço. Quando não há área livre, o cartão pode ficar oculto. Confira também a duração escolhida.         |
| O Demo funciona, mas o chat real não | Confira a transmissão e as credenciais no guia do YouTube. Enquanto isso, mantenha o chat oculto e prossiga com a palestra.                         |
| O celular não lê o QR                | Aumente o código, mantenha espaço livre ao redor e teste na resolução final do vídeo.                                                               |

## 6. Encerrar

Remova o destaque, use **Desconectar e limpar**, oculte os elementos e aplique. Depois de encerrar a transmissão no OBS, pressione `Ctrl+C` no terminal para parar o servidor.

Para trocar de computador, faça uma cópia privada da pasta `data/`, que contém as configurações locais. Não publique essa pasta, o arquivo `.env`, chaves ou tokens no GitHub.
