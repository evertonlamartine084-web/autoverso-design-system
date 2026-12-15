// Gera tudo em dist/ a partir de tokens/autoverso.tokens.json, desenha o O da marca
// e monta o site em _site/. Uso: node scripts/build.mjs
import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, loadTokens, flatten, cssVar, resolver, fontStack, cubic } from './lib.mjs'

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const json = loadTokens()
const all = flatten(json)
const css = resolver(all, 'css')
const raw = resolver(all, 'raw')
const HEADER = `/* Autoverso Design System ${pkg.version}. Arquivo gerado por scripts/build.mjs: não edite, edite tokens/autoverso.tokens.json. */\n`

const group = (g) => all.filter((t) => t.path[0] === g)
const claro = group('claro')
const main = all.filter((t) => t.path[0] !== 'claro')

function declarations(token, resolve) {
  const name = cssVar(token.path)
  const v = token.value
  switch (token.type) {
    case 'fontFamily': return [[name, fontStack(v)]]
    case 'cubicBezier': return [[name, cubic(v)]]
    case 'typography': {
      const t = resolve(v)
      return [
        [name, t.fontSize],
        [`${name}--line-height`, String(t.lineHeight)],
        [`${name}--letter-spacing`, t.letterSpacing],
        [`${name}--font-weight`, String(t.fontWeight)],
        [`${name}--font-family`, t.fontFamily],
      ]
    }
    default: return [[name, resolve(v)]]
  }
}

const block = (selector, decls) => `${selector} {\n${decls.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`
const claroDecls = claro.map((t) => [t.path[1] === 'on-surface-muted' ? '--on-surface-muted' : `--color-${t.path[1]}`, t.value])
const CLARO_SEL = "html[data-tema='claro']"

// ---------- dist/tokens.css: variáveis puras, para qualquer projeto ----------
const plain = main.flatMap((t) => declarations(t, css))
const tokensCss = HEADER + block(':root', plain) + '\n' + block(CLARO_SEL, claroDecls)

// ---------- dist/tailwind.css: o mesmo, no formato do Tailwind v4 ----------
// Vira utilitário: bg-violeta-profundo, text-titulo-2, rounded-panel, ease-entrada, font-display...
const themeGroups = ['color', 'font', 'text', 'radius', 'shadow', 'easing', 'blur']
const themed = main.filter((t) => themeGroups.includes(t.path[0]) && !(t.path[0] === 'font' && t.path[1] === 'weight'))
const themeDecls = themed.flatMap((t) => declarations(t, css)).filter(([k]) => !k.endsWith('--font-family'))
const roles = group('role')
const tailwindCss =
  HEADER +
  `/* Uso: @import "tailwindcss"; @import "@autoverso/design-system/tailwind.css"; */\n\n` +
  block('@theme', themeDecls) +
  '\n/* Papéis semânticos: bg-surface, text-on-surface-muted, border-border, outline-focus... */\n' +
  block('@theme inline', roles.map((t) => [`--color-${t.path[1]}`, `var(--${t.path[1]})`])) +
  '\n' +
  block(':root', [
    ...roles.flatMap((t) => declarations(t, css)),
    ...main.filter((t) => ['space', 'size', 'duration'].includes(t.path[0]) || (t.path[0] === 'font' && t.path[1] === 'weight')).flatMap((t) => declarations(t, css)),
  ]) +
  '\n' +
  block(CLARO_SEL, claroDecls)

// ---------- dist/tokens.js + .d.ts + tokens.json: valores finais ----------
function nest(list, resolve) {
  const out = {}
  for (const t of list) {
    let node = out
    t.path.slice(0, -1).forEach((k) => (node = node[k] ??= {}))
    let v = resolve(t.value)
    if (t.type === 'cubicBezier') v = cubic(t.value)
    if (t.type === 'fontFamily') v = fontStack(t.value)
    node[t.path.at(-1)] = v
  }
  return out
}
const values = nest(all, raw)
const meta = all.map((t) => ({ path: t.path.join('.'), type: t.type, cssVar: t.path[0] === 'claro' ? null : cssVar(t.path), description: t.description }))
const tokensJs = `${HEADER}export const version = ${JSON.stringify(pkg.version)}\nexport const tokens = ${JSON.stringify(values, null, 2)}\nexport const meta = ${JSON.stringify(meta, null, 2)}\nexport default tokens\n`
const dts = `${HEADER}export declare const version: string\nexport declare const tokens: ${JSON.stringify(values, null, 2).replace(/"([^"]+)": "[^"]*"/g, '"$1": string').replace(/"([^"]+)": [\d.]+/g, '"$1": number')}\nexport declare const meta: { path: string; type: string; cssVar: string | null; description: string }[]\nexport default tokens\n`

// ---------- brand/o-mark.svg: a mesma geometria do OMark.tsx do hub ----------
function oMark(fill) {
  const R_OUT = 242, R_IN = 158, SLIT = (-42 * Math.PI) / 180, HALF = 19
  const aOut = Math.asin(HALF / R_OUT), aIn = Math.asin(HALF / R_IN)
  const pt = (r, a) => `${(R_OUT + r * Math.cos(a)).toFixed(3)} ${(R_OUT + r * Math.sin(a)).toFixed(3)}`
  const d = [`M ${pt(R_OUT, SLIT + aOut)}`, `A ${R_OUT} ${R_OUT} 0 1 1 ${pt(R_OUT, SLIT - aOut)}`, `L ${pt(R_IN, SLIT - aIn)}`, `A ${R_IN} ${R_IN} 0 1 0 ${pt(R_IN, SLIT + aIn)}`, 'Z'].join(' ')
  return { d, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${R_OUT * 2} ${R_OUT * 2}"><path fill="${fill}" d="${d}"/></svg>\n` }
}

// ---------- escrita ----------
const dist = join(ROOT, 'dist')
rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })
writeFileSync(join(dist, 'tokens.css'), tokensCss)
writeFileSync(join(dist, 'tailwind.css'), tailwindCss)
writeFileSync(join(dist, 'tokens.js'), tokensJs)
writeFileSync(join(dist, 'tokens.d.ts'), dts)
writeFileSync(join(dist, 'tokens.json'), JSON.stringify({ version: pkg.version, tokens: values }, null, 2) + '\n')
writeFileSync(join(ROOT, 'brand', 'o-marfim.svg'), oMark(values.color.marfim).svg)
writeFileSync(join(ROOT, 'brand', 'o-violeta.svg'), oMark(values.color['violeta-profundo']).svg)
writeFileSync(join(ROOT, 'brand', 'o-obsidiana.svg'), oMark(values.color.obsidiana).svg)

// Site: página + tudo que ela usa, com os mesmos caminhos relativos do repositório.
const site = join(ROOT, '_site')
rmSync(site, { recursive: true, force: true })
for (const dir of ['css', 'dist', 'brand', 'fonts', 'tokens']) cpSync(join(ROOT, dir), join(site, dir), { recursive: true })
cpSync(join(ROOT, 'site'), site, { recursive: true })
const page = readFileSync(join(ROOT, 'site', 'index.html'), 'utf8').replaceAll('%%O_PATH%%', oMark('').d).replaceAll('%%VERSION%%', pkg.version)
writeFileSync(join(site, 'index.html'), page)

console.log(`Autoverso DS ${pkg.version}: ${all.length} tokens, dist/ e _site/ prontos.`)
