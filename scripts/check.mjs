// Checagens que rodam na CI: tokens válidos, referências inteiras e contraste dos pares de texto
// nos dois temas. Sai com erro se algo cair abaixo do mínimo.
import { loadTokens, flatten, resolver, contrast, PAIRS } from './lib.mjs'

const all = flatten(loadTokens())
const raw = resolver(all, 'raw')
let falhas = 0

for (const t of all) {
  if (!t.type) { console.error(`✗ ${t.path.join('.')} sem $type`); falhas++ }
  try { raw(t.value) } catch (e) { console.error(`✗ ${t.path.join('.')}: ${e.message}`); falhas++ }
}

const escuro = Object.fromEntries(all.filter((t) => t.path[0] === 'color').map((t) => [t.path[1], t.value]))
const claro = { ...escuro, ...Object.fromEntries(all.filter((t) => t.path[0] === 'claro').map((t) => [t.path[1], t.value])) }

for (const [tema, cores] of [['escuro', escuro], ['claro', claro]]) {
  console.log(`\nTema ${tema}`)
  for (const p of PAIRS) {
    // No claro, o texto sobre o violeta é branco (aluno-claro.css do hub).
    const fg = tema === 'claro' && p.bg === 'violeta-profundo' ? '#ffffff' : cores[p.fg]
    const r = contrast(fg, cores[p.bg])
    const ok = r >= p.min
    if (!ok) falhas++
    console.log(`${ok ? '✓' : '✗'} ${r.toFixed(2).replace('.', ',')}:1  ${p.fg} sobre ${p.bg} (${p.uso}, mínimo ${p.min})`)
  }
}

if (falhas) { console.error(`\n${falhas} problema(s).`); process.exit(1) }
console.log('\nTudo certo.')
