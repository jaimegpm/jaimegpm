export type Radii = readonly [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number]

export const EVEN_ODD = 'fill-rule="evenodd"'

export const round = (value: number, decimals = 1) => String(+value.toFixed(decimals))

export const path = (d: string, attributes = '') => `<path ${attributes && `${attributes} `}d="${d}"/>`

export const group = (inner: string, attributes: string) => `<g ${attributes}>${inner}</g>`

export const place = (x: number, y: number, inner: string, scale = 1) =>
  group(inner, `transform="translate(${round(x)} ${round(y)})${scale === 1 ? '' : ` scale(${round(scale, 3)})`}"`)

export const turn = (degrees: number, inner: string) => group(inner, `transform="rotate(${round(degrees)})"`)

export function block(x: number, y: number, width: number, height: number, radius = 0) {
  const corner = radius ? ` rx="${round(Math.min(radius, width / 2, height / 2))}"` : ''
  return `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}"${corner}/>`
}

export const dot = (x: number, y: number, diameter: number) =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${round(diameter / 2)}"/>`

export function circlePath(x: number, y: number, diameter: number) {
  const r = round(diameter / 2)
  const half = (across: number) => `a${r} ${r} 0 1 0 ${round(across)} 0`
  return `M${round(x - diameter / 2)} ${round(y)}${half(diameter)}${half(-diameter)}z`
}

export function boxPath(x: number, y: number, width: number, height: number, [a, b, c, d]: Radii) {
  const arc = (r: number, dx: number, dy: number) => (r ? `a${round(r)} ${round(r)} 0 0 1 ${round(dx)} ${round(dy)}` : '')
  return (
    `M${round(x + a)} ${round(y)}` +
    `H${round(x + width - b)}${arc(b, b, b)}` +
    `V${round(y + height - c)}${arc(c, -c, c)}` +
    `H${round(x + d)}${arc(d, -d, -d)}` +
    `V${round(y + a)}${arc(a, a, -a)}z`
  )
}

export const box = (x: number, y: number, width: number, height: number, radii: Radii) =>
  path(boxPath(x, y, width, height, radii))

export function frame(x: number, y: number, width: number, height: number, radius: number | Radii, line: number) {
  const outer: Radii = typeof radius === 'number' ? [radius, radius, radius, radius] : radius
  const [a, b, c, d] = outer
  const inner: Radii = [a - line, b - line, c - line, d - line].map((r) => Math.max(0, r)) as unknown as Radii
  const hole = boxPath(x + line, y + line, width - 2 * line, height - 2 * line, inner)
  return path(boxPath(x, y, width, height, outer) + hole, EVEN_ODD)
}

export const ring = (x: number, y: number, diameter: number, line: number) =>
  frame(x - diameter / 2, y - diameter / 2, diameter, diameter, diameter / 2, line)
