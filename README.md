<img src="brand/capa.png" alt="Autoverso Design System: painel marfim com o O da marca e a luz violeta atravessando a fresta" width="100%">

# Autoverso Design System

As sete cores, os dois tipos, o vidro, o movimento, os componentes e a marca do Autoverso, num lugar só.

Um arquivo de tokens, `tokens/autoverso.tokens.json`, gera tudo: as variáveis CSS, o tema do Tailwind v4, o JavaScript com tipos e o site de documentação. Mudou um valor ali, o build atualiza o resto e a CI confere o contraste antes de aceitar.

**Site:** abra `_site/index.html` com `npm run dev`, ou a página do GitHub Pages deste repositório depois do primeiro envio para a `main`.

## O que tem aqui

| Pasta | O quê |
| --- | --- |
| `tokens/` | A fonte única, no formato W3C Design Tokens. É o único arquivo de valores que se edita à mão. |
| `dist/` | Gerado. `tokens.css` (variáveis puras), `tailwind.css` (tema do Tailwind v4), `tokens.js` + `tokens.d.ts`, `tokens.json`. |
| `css/autoverso.css` | Fontes, papéis semânticos, as receitas de vidro e os componentes em CSS puro. |
| `brand/` | Assinatura, assinatura com fresta, o O em três cores e o favicon. |
| `fonts/` | Sora e Inter variáveis, só o conjunto latino. |
| `site/` | A página de documentação. Ela se desenha com os próprios tokens. |
| `scripts/` | `build.mjs` (gera tudo), `check.mjs` (referências e contraste), `serve.mjs` (servidor local). Sem dependências: só Node 20. |

## Usar num projeto

O pacote é privado, então entra direto pelo GitHub:

```bash
npm install github:evertonlamartine084-web/autoverso-design-system
```

Com **Tailwind v4** (o hub):

```css
@import "tailwindcss";
@import "@autoverso/design-system/tailwind.css";
@import "@autoverso/design-system/autoverso.css";
```

Isso dá os utilitários com os nomes da marca: `bg-obsidiana`, `text-marfim`, `text-titulo-2`, `font-display`, `rounded-panel`, `ease-entrada`, e os papéis `bg-surface`, `text-on-surface-muted`, `border-border`, `outline-focus`.

**Sem Tailwind**, só o CSS, com a classe `av` no `body`:

```html
<link rel="stylesheet" href="node_modules/@autoverso/design-system/css/autoverso.css">
<body class="av">
  <button class="av-btn av-btn--lg">Salvar alterações</button>
</body>
```

**No JavaScript**, para canvas, WebGL, gráficos e e-mails, onde variável CSS não chega:

```js
import { tokens } from '@autoverso/design-system'
tokens.color['violeta-profundo'] // '#6b46ff'
tokens.easing.entrada            // 'cubic-bezier(0.2, 0.8, 0.2, 1)'
```

**Tema claro:** `<html data-tema="claro">`. As cores trocam de papel (o marfim vira a tinta, a obsidiana vira o fundo) e todo componente acompanha.

## Princípios

Cada um veio de uma decisão já tomada no hub. O site mostra exemplos de cada.

- Frase normal, nunca caixa alta. A exceção são os rótulos das telas de acesso.
- O botão diz o que acontece, sem seta.
- Vírgula e ponto separam metadados, não "·".
- Nada de sublinhado decorativo: o que é clicável se mostra pela borda, pelo fundo ou pela cor.
- Número só em sequência real.
- Sete cores e nenhuma outra. Erro é violeta brilhante com ícone e texto.
- Um só vidro, em três cantos.
- Movimento responde a quem usa. Momentos de verdade ganham animação de verdade.
- Só fatos confirmados nos textos.

## Mudar um token

```bash
# 1. edite tokens/autoverso.tokens.json
npm run check   # referências e contraste AA nos dois temas
npm run build   # gera dist/, o O da marca e o site
npm run dev     # http://localhost:4321
```

Envie `dist/` junto: o pacote é instalado direto do repositório e a CI recusa um `dist/` fora de dia com os tokens. Registre a mudança no `CHANGELOG.md` e suba a versão no `package.json` (tirar ou renomear token é versão maior).

## De onde vêm os valores

- **Paleta e tipos:** prancha Brand Master 0.6.0 (`autoverso_prancha_fechamento_02_3_v1.pdf`, 22/10/2026), aprovados.
- **Vidro, botão, campo, interruptor, caixa, progresso e tema claro:** o hub em produção (`autoverso-hub`, `src/index.css`, `src/styles/`, `src/components/ui/`). As receitas aqui são as mesmas de lá.
- **Escala tipográfica, raios, espaços, durações e curvas:** a prancha deixava estes para o design system. Os valores da versão 1.0 saem do que o hub já usa e são a proposta inicial, a validar com o time.

---

Uso interno do Autoverso.
