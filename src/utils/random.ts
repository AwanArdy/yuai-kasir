export function randomUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const chars = '0123456789abcdef'
  let s = ''
  for (let i = 0; i < 32; i++) s += chars[Math.floor(Math.random() * 16)]
  const v = '89ab'[Math.floor(Math.random() * 4)]
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-4${s.slice(13, 16)}-${v}${s.slice(17, 20)}-${s.slice(20)}`
}