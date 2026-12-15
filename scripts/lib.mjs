// Leitura e resolução dos tokens. Sem dependências: só Node 20+.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const SOURCE = join(ROOT, 'tokens', 'autoverso.tokens.json')

export function loadTokens() {
  return JSON.parse(readFileSync(SOURCE, 'utf8'))
}

/** Percorre a árvore e devolve [{ path: ['color','marfim'], type, value, description }]. */
export function flatten(node, path = [], inheritedType) {
  const out = []
  const type = node.$type ?? inheritedType
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$') || typeof child !== 'object' || child === null) continue
    if ('$value' in child) {
      out.push({ path: [...path, key], type: child.$type ?? type, value: child.$value, description: child.$description ?? '' })
    } else {
      out.push(...flatten(child, [...path, key], type))
    }
  }
  return out
}

/** Nome da variável CSS de cada token (os mesmos nomes que o hub já usa). */
export function cssVar(path) {
  const [group, ...rest] = path
  const name = rest.join('-')
  switch (group) {
    case 'color': return `--color-${name}`
    case 'role': return `--${name}`
    case 'font': return rest[0] === 'family' ? `--font-${rest[1]}` : `--font-weight-${rest[1]}`
    case 'text': return `--text-${name}`
    case 'easing': return `--ease-${name}`
    default: return `--${group}-${name}`
  }
}

const REF = /\{([a-z0-9.-]+)\}/gi

/**
 * Resolve as referências {grupo.token}.
 * mode 'css': vira var(--...), para o tema continuar trocando em tempo real.
 * mode 'raw': vira o valor final (hex), para JS, JSON e checagem de contraste.
 */
export function resolver(tokens, mode = 'raw') {
  const byPath = new Map(tokens.map((t) => [t.path.join('.'), t]))
  const resolve = (value, seen = new Set()) => {
    if (Array.isArray(value)) return value
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v, seen)]))
    }
    if (typeof value !== 'string') return value
    return value.replace(REF, (_, ref) => {
      const target = byPath.get(ref)
      if (!target) throw new Error(`Referência quebrada: {${ref}}`)
      if (seen.has(ref)) throw new Error(`Referência circular em {${ref}}`)
      if (mode === 'css' && target.path[0] !== 'font') return `var(${cssVar(target.path)})`
      const v = resolve(target.value, new Set([...seen, ref]))
      return Array.isArray(v) ? fontStack(v) : v
    })
  }
  // Uma referência inteira a uma família (ex.: "{font.family.sans}") devolve a pilha.
  return (value) => {
    if (typeof value === 'string' && /^\{[^}]+\}$/.test(value)) {
      const target = byPath.get(value.slice(1, -1))
      if (target?.path[0] === 'font') return fontStack(target.value)
    }
    return resolve(value)
  }
}

export function fontStack(list) {
  return list.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ')
}

export function cubic(v) {
  return `cubic-bezier(${v.join(', ')})`
}

// ---------- Contraste (WCAG 2.x) ----------

export function hexToRgb(hex) {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? [...h].map((c) => c + c).join('') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function channel(c) {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(channel)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Pares de texto que o produto usa de verdade, com o mínimo de cada um. */
export const PAIRS = [
  { fg: 'marfim', bg: 'obsidiana', min: 4.5, uso: 'Texto principal' },
  { fg: 'mineral-quente', bg: 'obsidiana', min: 4.5, uso: 'Texto de apoio' },
  { fg: 'violeta-brilhante', bg: 'obsidiana', min: 4.5, uso: 'Links, foco e erro' },
  { fg: 'ciano-suave', bg: 'obsidiana', min: 4.5, uso: 'Confirmado' },
  { fg: 'marfim', bg: 'violeta-profundo', min: 4.5, uso: 'Texto do botão principal' },
  { fg: 'obsidiana', bg: 'marfim', min: 4.5, uso: 'Texto no painel marfim' },
  { fg: 'azul-ardosia', bg: 'obsidiana', min: 3, uso: 'Fios e ícones (não é texto)' },
]
