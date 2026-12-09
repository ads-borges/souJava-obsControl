# Emblema usado no acabamento de referência

`soujava-emblem.png` é um recorte do símbolo gráfico já presente em `docs/referencias-visuais/qrCode.png`, fornecido pelo usuário como referência obrigatória. Não é uma logo oficial inventada ou um novo desenho gerado.

Recorte: x=552, y=442, largura=148, altura=150, no original 1254×1254. O fundo quase branco foi removido para composição. As palavras SouJava/Brasília são renderizadas como texto vivo, não incluídas no recorte. O símbolo não contém nomes, URLs nem dados do palestrante.

Reproduzir, usando a dependência de testes já existente `sharp`:

```powershell
node tools/prepare-reference-assets.cjs
```

O upload de logo no painel substitui a marca no QR; o upload de imagem do aviso substitui a marca do aviso. Os direitos do material fornecido continuam com seus titulares. Nenhuma licença nova sobre a marca é presumida por esta implementação.
