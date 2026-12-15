# Mudanças

Versões seguem semver: tirar ou renomear token é versão maior; token novo é versão menor; ajuste de valor é correção.

## 1.0.0, 15/12/2026

Primeira versão, tirada do hub em produção (autoverso-hub, main de 15/12).

- Paleta Obsidian (sete cores) e famílias Sora e Inter, da prancha Brand Master 0.6.0.
- Tema claro da área do aluno, com os valores ajustados para contraste AA.
- Papéis semânticos (`surface`, `on-surface`, `accent`, `danger`...).
- Primeira definição de escala tipográfica, raios, espaços, desfoques, sombras, durações e curvas. A prancha deixava estes para o design system: são a proposta desta versão, a validar com o time.
- CSS em `css/autoverso.css`: vidro (`.glass-panel`, `.glass-card`, `.glass-input`, `.glass`, `.glass-accent`), botão, campo, interruptor, caixa de seleção e progresso.
- Saídas geradas: `dist/tokens.css`, `dist/tailwind.css`, `dist/tokens.js`, `dist/tokens.d.ts`, `dist/tokens.json`.
- O da marca desenhado a partir da mesma geometria do `OMark.tsx`, em três cores.
- Site de documentação e checagem de contraste na CI.
