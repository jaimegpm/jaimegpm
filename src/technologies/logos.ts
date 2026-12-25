import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as brands from 'simple-icons'
import type { SimpleIcon } from 'simple-icons'
import type { Technology } from '../content.ts'
import { animate, clipped, moving, pivoting, type Key } from '../drawing/animation.ts'
import { block, circlePath, dot, EVEN_ODD, frame, group, path, place, round, turn } from '../drawing/shapes.ts'
import { cube } from './cube.ts'
import { LOOP } from './loop.ts'

// A logo around 0,0 in a box of 76. It comes alive once in every loop, at the second it is given.
export type Logo = (start: number) => string

type Point = readonly [x: number, y: number]
type Moves<Value> = readonly (readonly [seconds: number, value: Value, ease?: Key[2]])[]

const centered = (d: string, view: number, size: number, attributes?: string) =>
  group(path(d, attributes), `transform="translate(${-size / 2} ${-size / 2}) scale(${round(size / view, 4)})"`)

const brand = ({ path }: SimpleIcon, size: number) => centered(path, 24, size)

function devicon(file: string): string[] {
  const svg = readFileSync(fileURLToPath(import.meta.resolve(`devicon/icons/${file}.svg`)), 'utf8')
  return [...svg.matchAll(/ d="([^"]+)"/g)].map(([, d]) => d!)
}

const slide = (inner: string, keys: Moves<Point>, start: number) => moving(inner, 'translate', keys, LOOP, { start })
const rotate = (inner: string, keys: Moves<number>, start: number) => moving(inner, 'rotate', keys, LOOP, { start })
const scale = (inner: string, keys: Moves<Point>, start: number) => moving(inner, 'scale', keys, LOOP, { start })

function swing(x: number, y: number, inner: string, angle: number, start: number) {
  const keys: Key[] = [[0, 0], [0.35, angle], [0.8, -angle * 0.7], [1.2, angle * 0.35], [1.6, 0]]
  return pivoting(x, y, inner, 'rotate', keys, LOOP, { start })
}

const stroke = (d: string, width: number) =>
  path(d, `fill="none" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`)

const arrowhead = (x: number, y: number, side: 1 | -1) =>
  stroke(`M${round(x - side * 10.8)} ${round(y - 11.2)}L${x} ${y}L${round(x - side * 10.8)} ${round(y + 11.2)}`, 9)

const rust: Logo = (start) => {
  const mark = brand(brands.siRust, 80)
  const crown = rotate(mark, [[0, 0], [0.25, -6], [1.75, 366], [2, 360], [2, 0]], start)
  return clipped('crown', crown) + clipped('core', mark)
}

const java: Logo = (start) => {
  const parts = devicon('java/java-original')
  const isSteam = (_: string, i: number) => i === 2 || i === 5
  const cup = centered(parts.filter((d, i) => !isSteam(d, i)).join(''), 128, 82)
  const steam = centered(parts.filter(isSteam).join(''), 128, 82)
  const swaying = moving(steam, 'skewX', [[0, 0], [0.5, 9], [1.1, -7], [1.7, 0]], LOOP, { start })
  return cup + slide(swaying, [[0, [0, 0]], [0.5, [2, -4]], [1.1, [-1, -2]], [1.7, [0, 0]]], start)
}

const javascript: Logo = (start) => {
  const jump = slide(
    brand(brands.siJavascript, 66),
    [[0.2, [0, 0]], [0.5, [0, -15], 'out'], [0.78, [0, 0], 'in']],
    start,
  )
  const squash: Moves<Point> = [
    [0, [1, 1]],
    [0.2, [1.07, 0.88]],
    [0.4, [0.96, 1.05], 'out'],
    [0.78, [1, 1]],
    [0.88, [1.07, 0.9], 'out'],
    [1.2, [1, 1]],
  ]
  return pivoting(0, 33, jump, 'scale', squash, LOOP, { start })
}

// A database whose shelves slide out.
const sql: Logo = (start) => {
  const shelf = (i: number, distance: number) => {
    const open = i * 0.3
    const keys: Moves<Point> = [[open, [0, 0]], [open + 0.4, [distance, 0], 'fly'], [open + 0.9, [0, 0], 'fly']]
    return slide(path(`M-34 ${i * 18 - 23}a34 9 0 0 0 68 0v14a34 9 0 0 1-68 0z`), keys, start)
  }
  return `<ellipse cy="-28" rx="34" ry="9"/>${shelf(0, -7)}${shelf(1, 7)}${shelf(2, -7)}`
}

const react: Logo = (start) => {
  const orbit = '<ellipse rx="36" ry="13.8" fill="none" stroke-width="4.6"/>'
  const orbits = [0, 60, 120].map((angle) => turn(angle, orbit)).join('')
  return dot(0, 0, 14) + rotate(orbits, [[0, 0], [1.9, 186], [2.2, 180], [2.2, 0]], start)
}

const next: Logo = (start) => {
  const rolling = rotate(brand(brands.siNextdotjs, 73), [[0, 0], [0.6, -28], [1.2, 9], [1.6, 0]], start)
  return slide(rolling, [[0, [0, 0]], [0.6, [-14, 0]], [1.2, [4, 0]], [1.6, [0, 0]]], start)
}

// Two gusts, one after the other.
const tailwind: Logo = (start) => {
  const gusts = brands.siTailwindcss.path.split(/(?=M6\.001)/)
  return gusts
    .map((d, i) => {
      const keys: Moves<Point> = [[0, [0, 0]], [0.5, [i ? -9 : 9, 0]], [1.2, [0, 0]]]
      return slide(centered(d, 24, 80), keys, start + i * 0.2)
    })
    .join('')
}

const dotnet: Logo = (start) =>
  scale(
    centered(circlePath(12, 12, 33.2) + brands.siDotnet.path, 24, 53, EVEN_ODD),
    [[0, [1, 1]], [0.35, [0.84, 0.84]], [0.75, [1.07, 1.07], 'out'], [1.1, [1, 1]]],
    start,
  )

// Two nodes: one asks and the other answers.
const restApis: Logo = (start) => {
  const message = (side: 1 | -1, y: number, wait: number) => {
    const arrow = block(side > 0 ? -8 : -34, y - 4.5, 42, 9, 4.5) + arrowhead(side * 34, y, side)
    const keys: Moves<Point> = [[0, [0, 0]], [0.2, [side * -5, 0]], [0.55, [side * 6, 0], 'out'], [0.95, [0, 0]]]
    return dot(side * -26, y, 22) + slide(arrow, keys, start + wait)
  }
  return message(1, -18, 0) + message(-1, 18, 0.7)
}

// The ring closes into a circle and opens again.
const oracle: Logo = (start) => {
  const close = (open: number, closed: number): Key[] => [
    [0, open],
    [0.6, closed, 'fly'],
    [0.9, closed],
    [1.5, open + (open - closed) * 0.08, 'fly'],
    [1.75, open],
  ]
  const narrowing = animate('x', close(-33, -19), LOOP, { start }) + animate('width', close(66, 38), LOOP, { start })
  return `<rect x="-33" y="-19" width="66" height="38" rx="19" fill="none" stroke-width="10">${narrowing}</rect>`
}

const docker: Logo = (start) => {
  const whale = centered(devicon('docker/docker-plain').join(''), 128, 86)
  const rocking = rotate(whale, [[0, 0], [0.5, -7], [1.2, 6], [1.8, 0]], start)
  return slide(rocking, [[0, [0, 0]], [0.45, [0, -5]], [0.95, [0, 4]], [1.4, [0, -2]], [1.8, [0, 0]]], start)
}

// A window whose panes change places.
const wpf: Logo = (start) => {
  const swap = (inner: string, distance: number, wait: number) => {
    const keys: Moves<Point> = [[0, [0, 0]], [0.6, [distance, 0], 'fly'], [1.2, [distance, 0]], [1.8, [0, 0], 'fly']]
    return slide(inner, keys, start + wait)
  }
  return (
    frame(-37, -32, 74, 64, 11, 7) +
    block(-33, -18, 66, 6) +
    swap(block(-24, -6, 22, 25, 4), 26, 0) +
    swap(block(4, -6, 20, 10, 4) + block(4, 9, 20, 10, 4), -28, 0.08)
  )
}

// A block that shrinks to nothing or grows from it, and later changes its mind.
function toggle(width: number, height: number, isOn: boolean, start: number) {
  const [now, then]: Point[] = isOn ? [[1, 1], [0, 0]] : [[0, 0], [1, 1]]
  const keys: Moves<Point> = [[0, now!], [0.25, then!, 'fly'], [1.05, then!], [1.3, now!, 'fly']]
  return group(
    animate('scale', keys, LOOP, { start }) + block(-width / 2, -height / 2, width, height, 2),
    `transform="scale(${isOn ? 1 : 0})"`,
  )
}

// The logic cells take another shape.
const fpga: Logo = (start) => {
  const cells = Array.from({ length: 9 }, (_, i) => {
    const cell = toggle(9.4, 9.4, [0, 2, 4, 5, 6].includes(i), start + 0.1 + ((i * 4) % 9) * 0.09)
    return place((i % 3) * 11.5 - 11.5, Math.floor(i / 3) * 11.5 - 11.5, cell)
  })
  const pins = [-18, -4, 10].flatMap((at) => [
    block(at, -38, 8, 14, 3),
    block(at, 24, 8, 14, 3),
    block(-38, at, 14, 8, 3),
    block(24, at, 14, 8, 3),
  ])
  return frame(-28, -28, 56, 56, 9, 8) + pins.join('') + cells.join('')
}

// A clock and a signal that run.
const verilog: Logo = (start) => {
  const wave = `M-90 -10${'h12v-20h12v20'.repeat(7)}M-90 28${'h9v-20h27v20h12'.repeat(4)}`
  const signal = path(wave, 'fill="none" stroke-width="7.5" stroke-linejoin="round"')
  return clipped('scope', slide(signal, [[0, [0, 0]], [2, [48, 0]], [2, [0, 0]]], start))
}

// Two registers of four bits.
const assembly: Logo = (start) =>
  [1, 0, 1, 1, 0, 1, 0, 0]
    .map((bit, i) => {
      const wait = (i % 4) * 0.16 + (i < 4 ? 0 : 0.3)
      const register = frame(-8, -15, 16, 30, 5, 4) + toggle(10, 24, bit === 1, start + wait)
      return place((i % 4) * 19 - 28.5, i < 4 ? -18 : 18, register)
    })
    .join('')

// The program goes into the chip.
const firmware: Logo = (start) => {
  const arrow = block(-4.5, -38, 9, 30, 4.5) + place(0, -5, turn(90, arrowhead(0, 0, 1)))
  const drop: Moves<Point> = [[0, [0, 0]], [0.3, [0, -5]], [0.6, [0, 9], 'in'], [1, [0, 9]], [1.5, [0, 0]]]
  const chip =
    'M-30-8h14v9a6 6 0 0 0 6 6h20a6 6 0 0 0 6-6v-9h14a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7h-60a7 7 0 0 1-7-7v-24a7 7 0 0 1 7-7z'
  const pins = [-25, -5, 15].map((x) => block(x, 26, 10, 13, 3))
  return slide(arrow, drop, start) + path(chip) + pins.join('')
}

export const LOGOS: Record<Technology, Logo> = {
  Rust: rust,
  TypeScript: (start) =>
    scale(
      brand(brands.siTypescript, 66),
      [[0, [1, 1]], [0.4, [0.04, 1.06], 'in'], [0.9, [1.05, 1], 'out'], [1.2, [1, 1]]],
      start,
    ),
  Java: java,
  'C#': (start) =>
    rotate(
      centered(devicon('csharp/csharp-plain').join(''), 128, 78),
      [[0, 0], [0.25, -14], [1.3, 366, 'fly'], [1.55, 360], [1.55, 0]],
      start,
    ),
  'C++': (start) =>
    slide(
      brand(brands.siCplusplus, 78),
      [[0, [0, 0]], [0.28, [0, -11], 'out'], [0.52, [0, 0], 'in'], [0.8, [0, -11], 'out'], [1.04, [0, 0], 'in']],
      start,
    ),
  JavaScript: javascript,
  SQL: sql,
  React: react,
  'Next.js': next,
  Tailwind: tailwind,
  HTML: (start) => swing(0, -38, brand(brands.siHtml5, 74), 12, start),
  CSS: (start) =>
    rotate(
      brand(brands.siCss, 66),
      [[0, 0], [0.2, -8], [1.2, 95, 'fly'], [1.45, 90], [2, 90], [2.9, -4, 'fly'], [3.1, 0]],
      start,
    ),
  Spring: (start) => swing(-22, 28, brand(brands.siSpring, 75), 11, start),
  '.NET': dotnet,
  'REST APIs': restApis,
  Swagger: (start) =>
    rotate(
      centered(devicon('swagger/swagger-plain').join(''), 128, 73),
      [[0, 0], [0.2, 12], [1.2, -186, 'fly'], [1.5, -180], [1.5, 180], [1.7, 180], [2.7, -6, 'fly'], [3, 0]],
      start,
    ),
  Postman: (start) =>
    slide(
      brand(brands.siPostman, 73),
      [[0, [0, 0]], [0.3, [-5, 5]], [0.75, [9, -9], 'out'], [1.3, [0, 0]]],
      start,
    ),
  PostgreSQL: (start) => swing(0, 30, centered(devicon('postgresql/postgresql-plain').join(''), 128, 80), 8, start),
  Oracle: oracle,
  Supabase: (start) =>
    slide(
      brand(brands.siSupabase, 76),
      [[0, [0, 0]], [0.3, [4, -9]], [0.5, [-2, 6], 'in'], [0.64, [1, -3], 'out'], [0.8, [0, 0]]],
      start,
    ),
  Docker: docker,
  Git: (start) =>
    rotate(
      brand(brands.siGit, 78),
      [[0, 0], [0.3, -10], [1.1, 95, 'fly'], [1.35, 90], [1.8, 90], [2.6, -5, 'fly'], [2.85, 0]],
      start,
    ),
  Tauri: (start) =>
    rotate(
      brand(brands.siTauri, 80),
      [[0, 0], [0.25, -8], [1.5, 187, 'fly'], [1.75, 180], [2.1, 180], [3.2, 366, 'fly'], [3.5, 360], [3.5, 0]],
      start,
    ),
  WPF: wpf,
  'Qt Quick': (start) =>
    scale(brand(brands.siQt, 78), [[0, [1, 1]], [0.4, [1.06, 0.05], 'in'], [0.9, [1, 1.08], 'out'], [1.2, [1, 1]]], start),
  Direct3D: cube,
  FPGA: fpga,
  Verilog: verilog,
  Assembly: assembly,
  ESP32: (start) => rotate(brand(brands.siEspressif, 75), [[0, 0], [0.5, 32], [1.2, -22], [1.7, 0]], start),
  Firmware: firmware,
}

// Rust turns its crown around a letter that stays, and Verilog only shows a piece of its signal.
export const LOGO_CLIPS = [
  `<clipPath id="crown">${path(`M-46-46H46V46H-46z${circlePath(0, 0, 56)}`, 'clip-rule="evenodd"')}</clipPath>`,
  `<clipPath id="core">${dot(0, 0, 57.2)}</clipPath>`,
  `<clipPath id="scope">${block(-37, -38, 74, 76, 4)}</clipPath>`,
]
