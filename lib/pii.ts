import crypto from 'crypto'
import { PiiRules } from './types'

function getByPath(obj: Record<string, any>, path: string): unknown {
  return path.split('.').reduce((a: any, k) => (a && a[k] !== undefined ? a[k] : undefined), obj)
}

function setByPath(obj: Record<string, any>, path: string, val: unknown): void {
  const parts = path.split('.')
  let cur: any = obj
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]]) return
    cur = cur[parts[i]]
  }
  cur[parts[parts.length - 1]] = val
}

function delByPath(obj: Record<string, any>, path: string): void {
  const parts = path.split('.')
  let cur: any = obj
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]]) return
    cur = cur[parts[i]]
  }
  delete cur[parts[parts.length - 1]]
}

function maskValue(v: unknown): unknown {
  if (v === null || v === undefined || v === '') return v
  const s = String(v)
  if (s.includes('@')) {
    const [u, d] = s.split('@')
    return `${u.slice(0, 2)}***@${d}`
  }
  if (s.length <= 4) return '***'
  return `${s.slice(0, 2)}***${s.slice(-2)}`
}

function tokenizeValue(v: unknown): unknown {
  return v === null || v === undefined || v === '' ? v : crypto.createHash('sha256').update(String(v)).digest('hex')
}

export function applyPiiRules<T extends Record<string, any>>(record: T, rules: PiiRules): T {
  const copy = JSON.parse(JSON.stringify(record))
  for (const p of rules.drop || []) delByPath(copy, p)
  for (const p of rules.mask || []) if (getByPath(copy, p) !== undefined) setByPath(copy, p, maskValue(getByPath(copy, p)))
  for (const p of rules.tokenize || []) if (getByPath(copy, p) !== undefined) setByPath(copy, p, tokenizeValue(getByPath(copy, p)))
  return copy
}
