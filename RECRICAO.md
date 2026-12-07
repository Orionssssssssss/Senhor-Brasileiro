# Recriação visual — Sr. Brasileiro

Tipo: `place` — hamburgueria com atendimento na praça, retirada e delivery em Capela–SE. Ação principal: **Pedir meu burger**, no cardápio oficial.

## Direção

Pôster contemporâneo de lanchonete brasileira: títulos condensados e muito pesados, campos planos de verde, amarelo e marfim, recortes grandes dos produtos, cantos retos e poucos ornamentos. As cores vêm da identidade oficial. A tipografia muda de Fraunces + Manrope para **Anton + Archivo**, por pedido explícito de fontes mais fortes e grossas.

Voz: fatos sensoriais e produto como protagonista (`copy-registers.md` 7 e 11). Frases curtas, português direto de Capela; preços, horários e contatos sem floreio.

Momento-assinatura: abertura original preservada — cinco burgers convergem em leque durante os primeiros 240px de rolagem. Nenhum outro efeito disputa esse momento. Revelações discretas do motor Sites Incríveis organizam as cenas seguintes; hover e entrada inicial ficam com a camada Motion.

## Telas

1. `#inicio` — categoria e cidade em duas linhas enormes; prêmio real de 2025; cinco recortes convergindo; um CTA. Objeto / 1 tela visível + scrub curto.
2. `#manifesto` — lema oficial em Anton, apresentação curta e recorte do burger com salada sobre bloco amarelo; fatos reais desde 2020. Objeto + tipo / 1 tela.
3. `#cardapio` — quatro famílias reais, fotos grandes sem caixas, nomes e preços pesados; pico de escolha. Objeto / 1 tela no desktop, cresce no mobile.
4. `#visita` — endereço, horários, status, contato e pagamentos; combo recortado sobre amarelo. Uso / 1 tela no desktop, cresce no mobile.
5. `#pedido` — fechamento verde sobre amarelo, burger grande e um CTA; rodapé com contatos reais. Objeto / 1 tela no desktop, cresce no mobile.

## Regras preservadas

- Nenhum preço, prêmio, endereço, horário ou produto inventado.
- Logo `assets/img/logo-neon.webp` e fotos oficiais locais.
- Link de pedidos sempre `https://balcao.cardapioweb.com/sr_brasileiro`.
- Motor `assets/sites-incriveis.*` e `assets/motion/*` sem alterações.
- `prefers-reduced-motion`: leque montado, sem scrub nem animações ativas.
- Regressão funcional e inspeção visual em 1440, 1024, 820, 768, 390 e 320 antes do deploy.
