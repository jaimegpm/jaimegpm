import { animate, clipped, moving, type Key } from '../drawing/animation.ts'
import { block, box, dot, EVEN_ODD, frame, group, path, place, ring, round } from '../drawing/shapes.ts'
import type { Sheet } from '../drawing/sheet.ts'

// Every icon fills a box of this size from its top left corner, and they take turns to move.
export const ICON = 72
const SECONDS = 16
const CENTER = ICON / 2

export type Icon = (sheet: Sheet, x: number, y: number) => void

const turning = (inner: string, keys: Key[], start: number) => moving(inner, 'rotate', keys, SECONDS, { start })

export const drawScissors: Icon = (sheet, x, y) => {
  const cut = (inner: string, side: 1 | -1) => {
    const angles = [[0, 14], [0.4, 27], [0.75, 12, 'in'], [1.3, 27], [1.65, 12, 'in'], [2.4, 14]] as const
    const keys = angles.map(([time, angle, ease]): Key => [time, angle * side, ease])
    return place(x + CENTER, y + 38, turning(inner, keys, 1.5), 1.19)
  }
  const blade = box(-4.5, -32, 9, 36, [8, 2, 2, 2])
  sheet.ink('cmy', cut(blade, 1), cut(blade, -1))
  sheet.ink('m', cut(ring(-9, 16, 26, 7.5), 1))
  sheet.ink('c', cut(ring(9, 16, 26, 7.5), -1))
}

export const drawGauge: Icon = (sheet, x, y) => {
  const at = (inner: string, down = 0) => place(x + CENTER, y + CENTER + down, inner)
  const needle: Key[] = [[0, -50], [0.7, 58, 'out'], [0.9, 48], [1.1, 55], [1.8, 52], [3.2, -50]]
  sheet.ink('y', at(dot(0, 0, 70)))
  sheet.ink('cmy', at(ring(0, 0, ICON, 8) + dot(0, 4, 15)))
  sheet.ink('my', at(turning(block(-3.5, -28, 7, 30, 3.5), needle, 5), 4))
}

export const drawSafe: Icon = (sheet, x, y) => {
  const dial: Key[] = [[0, 0], [0.9, 200, 'fly'], [1.3, 200], [2, 70, 'fly'], [2.4, 70], [3.2, 360, 'fly']]
  sheet.ink('c', block(x + 1, y + 3, 70, 61, 12))
  sheet.ink('cmy', frame(x, y + 2, ICON, 63, 13, 8), block(x + 9, y + 63, 14, 8, 2), block(x + 49, y + 63, 14, 8, 2))
  sheet.ink('my', place(x + CENTER, y + 33.5, turning(ring(0, 0, 31, 6) + block(-3, -18, 6, 15, 2), dial, 9)))
}

export const drawHeadset: Icon = (sheet, x, y) => {
  const start = 13
  const nod: Key[] = [[0, 0], [0.5, -7], [1.2, 6], [1.8, 0]]
  const talk: Key[] = [[0, 4], [0.25, 9], [0.5, 3], [0.75, 10], [1, 4], [1.3, 8], [1.6, 4]]
  const at = (inner: string) => place(x + CENTER, y + 37, turning(inner, nod, start), 1.16)
  const mouth = `<rect x="-6" y="9" width="12" height="4" rx="2">${animate('height', talk, SECONDS, { start })}</rect>`
  sheet.define(`<clipPath id="band">${block(-32, -32, 64, 34)}</clipPath>`)
  sheet.ink('m', at(dot(0, 2, 42)))
  sheet.ink('cmy', at(clipped('band', frame(-28, -30, 56, 56, [28, 28, 8, 8], 6))))
  sheet.ink('c', at(block(-31, -5, 15, 25, 6) + block(16, -5, 15, 25, 6) + dot(-7, -1, 6) + dot(7, -1, 6) + mouth))
}

// The body prints in yellow alone, so it wipes the shackle from the other two plates.
export const drawPadlock: Icon = (sheet, x, y) => {
  const top = y + 31
  const [down, up] = [[0, 0], [0, -5]]
  const pull: Key<number[]>[] = [[0, down], [0.25, up, 'out'], [0.5, down, 'in'], [0.75, up, 'out'], [1, down, 'in']]
  const shackle = path(
    `M${x + 11} ${top + 14}V${y + 25}a25 25 0 0 1 50 0V${top + 14}h-11V${y + 25}a14 14 0 0 0-28 0V${top + 14}z`,
    EVEN_ODD,
  )
  const body = block(x, top, ICON, 53, 13)
  const wipe = group(body, `fill="${sheet.palette.mode === 'light' ? '#ffffff' : '#000000'}"`)
  const keyhole = dot(x + CENTER, top + 22, 17) + block(x + CENTER - 3.5, top + 24, 7, 18, 3)
  sheet.ink('cmy', moving(shackle, 'translate', pull, SECONDS, { start: 11.6 }))
  sheet.ink('c', wipe, keyhole)
  sheet.ink('m', wipe, keyhole)
  sheet.ink('y', body)
}

export const drawBus: Icon = (sheet, x, y) => {
  const start = 9.5
  const trip: Key<number[]>[] = [[0, [0, 0]], [0.5, [-4, 0]], [1.5, [5, 0], 'fly'], [2.6, [0, 0]]]
  const roll: Key[] = [[0, 0], [0.5, -60], [1.5, 360, 'fly'], [2.6, 360]]
  const riding = (inner: string) => moving(inner, 'translate', trip, SECONDS, { start })
  const wheel = (left: number) =>
    place(x + left, y + 57, turning(ring(0, 0, 20, 6) + block(-9, -1.5, 18, 3), roll, start))
  const windows = [8, 28, 48].map((left) => block(x + left, y + 20, 15, 14, 4))
  sheet.ink('my', riding(box(x, y + 12, ICON, 44, [10, 16, 6, 6])))
  sheet.ink('c', riding(windows.join('')))
  sheet.ink('cmy', riding(wheel(18) + wheel(53)), block(x, y + 68, ICON, 4, 2))
}

function pine(x: number, floor: number, height: number, width: number) {
  const tier = (top: number, half: number) =>
    path(`M${round(x)} ${round(floor - height + top)}l${round(half)} ${round(height * 0.5)}h${round(-half * 2)}z`)
  return tier(0, width * 0.36) + tier(height * 0.34, width * 0.5) + block(x - 2.5, floor - height * 0.2, 5, height * 0.3)
}

// A night picture and the same picture with its filter. The bar decides how much of each is seen.
export const drawFilter: Icon = (sheet, x, y) => {
  const { palette } = sheet
  const start = 2
  const sweep = [[0, 42], [1.6, 62], [2.2, 62], [4.4, 12], [5, 12], [6.8, 42]] as const
  const trees = pine(x + 19, y + 58, 38, 28) + pine(x + 55, y + 58, 28, 22)
  const land = block(x, y + 56, ICON, 20)
  const moon = dot(x + 46, y + 21, 22)
  const picture = block(x, y, ICON, ICON, 14)
  const fill = (color: string, inner: string) => group(inner, `fill="${color}"`)
  const plate = (color: string, inner: string) => group(inner, `class="ink" fill="${color}"`)

  const plain = fill('#2b2a33', picture) + fill('#55535f', moon) + fill('#0c0b0f', trees + land)
  const vivid =
    fill(palette.paper, picture) +
    plate(palette.c, picture + trees) +
    plate(palette.m, trees + land) +
    plate(palette.y, trees) +
    fill(palette.y, moon)
  const bar = moving(
    block(x - 2, y, 4, ICON),
    'translate',
    sweep.map(([time, distance]) => [time, [distance, 0]]),
    SECONDS,
    { start },
  )

  const widening = animate('width', sweep, SECONDS, { start })
  sheet.define(
    `<clipPath id="screen">${picture}</clipPath>`,
    `<clipPath id="filtered"><rect x="${x}" y="${y}" width="42" height="${ICON}">${widening}</rect></clipPath>`,
  )
  const filtered = clipped('filtered', group(vivid, 'style="isolation:isolate"'))
  sheet.over(clipped('screen', plain + filtered + fill('#ffffff', bar)))
}
