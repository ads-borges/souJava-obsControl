# AGENTS.md — Instruções específicas para Codex

Esta pasta contém o projeto EXISTENTE SouJava OBS Control v2 e uma missão detalhada para evoluí-lo. **Leia `MISSAO_CODEX_V3.md` inteiramente e execute-a**; é a fonte de verdade. Não descarte nem reescreva a v2. Considere `docs/referencias-visuais/*.png` obrigatórias para reconstrução visual.

- Trabalhe de modo autônomo: programe, teste, corrija e atualize documentação sem perguntar decisões já resolvidas.
- O servidor deve continuar local-only (`127.0.0.1`) e `localhost:3030/overlay.html` continuar válido.
- Não simule autenticação real do Google, não exponha API Keys e tokens, não comite segredos.
- Não faça operações remotas (`git push`, criação de cloud resources) ou gasto sem autorização.
- Se a execução integral do OAuth universal depender do client ID/verificação do proprietário, implemente configuração e UX realistas, documente bloqueio e conclua recursos que independem dessas credenciais.
- Entregue tabela de testes efetivamente realizados e comandos para reproduzi-los.
