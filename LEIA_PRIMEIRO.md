# SouJava OBS Control v3 — Kit para Codex

**Este kit NÃO é v3 pronta:** ele contém a base original v2 (sem modificações funcionais), as 4 imagens de referência e especificação/AGENTS para o Codex implementar.

## Faça somente isto

1. Descompacte `SouJava-OBS-Control-v3-Codex.zip`.
2. Abra a pasta **`SouJava-OBS-Control-v3-Codex`** no Codex (projeto local). Não abra só o arquivo `.zip`.
3. Copie o texto de `COLE_NO_CODEX.txt` e envie ao Codex.
4. Deixe o Codex trabalhar até concluir. Não precisa ficar escolhendo os detalhes visuais e técnicos.
5. Quando terminar, execute `npm install` e `npm start` no projeto atualizado e abra `http://localhost:3030`. No OBS, mantenha a fonte Navegador `http://localhost:3030/overlay.html`.

Se já existe uma v2 com seus próprios dados e perfis, **não apague a pasta antiga**. Faça backup de `data/` e, depois que o Codex implementar migração, copie seus dados para a versão atualizada antes de testar as configurações reais.

Para autenticação do YouTube, você precisará criar/autorizar credenciais Google Cloud para seus canais. O Codex implementa o sistema, mas não pode criar, publicar e verificar um aplicativo OAuth em seu nome sem essas ações de conta.

Arquivos principais:
- `MISSAO_CODEX_V3.md`: requisitos + critérios de aceitação.
- `AGENTS.md`: regras do agente.
- `COLE_NO_CODEX.txt`: única mensagem para iniciar.
- `docs/referencias-visuais/`: 4 imagens originais.
- `server.js`, `public/`, `package.json`: código da v2.
