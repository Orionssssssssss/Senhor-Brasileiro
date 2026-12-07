# Sr. Brasileiro — site institucional

Página estática em HTML, CSS e JavaScript. Não exige build nem framework.

## Abrir

Abra `index.html` diretamente ou sirva a pasta:

```powershell
node "C:\Users\Gabriel\.config\opencode\skills\sites-incriveis\scripts\servir.mjs" --pasta . --porta 4600
```

Acesse `http://localhost:4600`.

## Estrutura

- `index.html`: seis cenas, conteúdo inicial acessível e dados estruturados.
- `styles.css`: identidade visual, layout e movimento das cenas.
- `script.js`: scrub, cardápio por abas, menu móvel e horário de funcionamento.
- `assets/img`: logo, recortes e fotografias reais locais.
- `assets/sites-incriveis.*`: motor de revelações, sem alterações.
- `assets/motion/*`: microinterações e entrada do hero, sem alterações.
- `BRIEF.md`: entrevista, plano e decisões.
- `CREDITS.md`: origem dos materiais.

## Conteúdo

Preços e disponibilidade foram consultados em 06/12/2026. Para atualizar produtos, edite o HTML inicial e o objeto `menuData` em `script.js`. Os botões de pedido abrem o cardápio oficial em nova aba.

O estado “Aberto agora” usa o fuso `America/Maceio` e os horários fornecidos pelo cliente.
