import { animate, moving, type Key } from '../drawing/animation.ts'
import { block, dot, frame, group, place, ring, turn } from '../drawing/shapes.ts'
import type { Sheet } from '../drawing/sheet.ts'

export const GEAR_SECONDS = 4

function gear(teeth: number, radius: number, tooth: number, hole: number) {
  const body = radius * 0.79
  const crown = Array.from({ length: teeth }, (_, i) =>
    turn((360 / teeth) * i, block(-tooth / 2, -radius, tooth, radius * 0.5, tooth * 0.24)),
  )
  return crown.join('') + ring(0, 0, body * 2, body - hole)
}

// Eleven teeth against eight. They advance three, like a clock, and rest.
export function drawGears(sheet: Sheet, right: number, floor: number) {
  const scale = 0.6
  const [x, y] = [right - 169 * scale, floor - 80 * scale]
  const step = (inner: string, angle: number, from = 0) =>
    moving(inner, 'rotate', [[2, from], [3.3, from + angle * 1.03, 'fly'], [3.6, from + angle, 'settle']], GEAR_SECONDS)
  sheet.ink('c', place(x, y, step(gear(11, 74, 20, 22), (360 / 11) * 3), scale))
  sheet.ink('m', place(x + 113 * scale, y + 24 * scale, step(gear(8, 56, 20, 14), (-360 / 8) * 3, 14), scale))
}

// The moon covers the sun, the rays answer, and it goes on its way.
export function drawEclipse(sheet: Sheet, right: number, floor: number) {
  const seconds = 10
  const [x, y] = [right - 46, floor - 46]
  const away = [-13, 8]
  sheet.ink('y', dot(x, y, 58))
  sheet.ink('cm', moving(dot(x, y, 51), 'translate', [[2.4, away], [4.2, [0, 0]], [6.4, [0, 0]], [8.2, away]], seconds))
  for (let i = 0; i < 12; i++) {
    const wait = 4.1 + (i % 6) * 0.12
    const length: Key[] = [[wait, 11], [wait + 0.45, 17, 'out'], [6.6, 17], [7.4, 11]]
    const ray = `<rect x="-4" y="-46" width="8" height="11" rx="4">${animate('height', length, seconds)}</rect>`
    sheet.ink((['y', 'm', 'c'] as const)[i % 3]!, place(x, y, turn(i * 30, ray)))
  }
}

// A page that changes its own layout and changes it back.
export function drawPage(sheet: Sheet, right: number, floor: number) {
  const [width, height] = [120, 92]
  const [x, y] = [right - width, floor - height]
  const swap = (inner: string, distance: number, start = 0) => {
    const [here, there] = [[0, 0], [distance, 0]]
    return moving(inner, 'translate', [[2.2, here], [3.2, there, 'fly'], [6.2, there], [7.2, here, 'fly']], 9, { start })
  }
  sheet.ink('cmy', frame(x, y, width, height, 15, 7), block(x + 4, y + 20, width - 8, 5))
  sheet.ink('m', dot(x + 17, y + 14, 6), swap(block(x + 15, y + 33, 41, 45, 6), 49))
  sheet.ink('y', dot(x + 27, y + 14, 6), swap(block(x + 64, y + 63, 41, 15, 8), -49, 0.3))
  sheet.ink(
    'c',
    dot(x + 37, y + 14, 6),
    swap(block(x + 64, y + 33, 41, 9, 4.5), -49, 0.1),
    swap(block(x + 64, y + 47, 28, 9, 4.5), -49, 0.2),
  )
}

// An arrow that leaves the page: the sign of a picture that is a link.
export function outwardArrow(x: number, y: number, diameter: number, { palette }: Sheet, seconds: number) {
  const head = (angle: number) => group(block(-20, -3.5, 22, 7, 3.5), `transform="translate(13.5 0) rotate(${angle})"`)
  const arrow = group(block(-15, -3.5, 30, 7, 3.5) + head(45) + head(-45), `transform="rotate(-45) scale(${diameter / 60})"`)
  const hop: Key<number[]>[] = [[0.5, [0, 0]], [0.6, [-3, 3]], [0.7, [5, -5], 'out'], [0.88, [0, 0]]]
  const keys = hop.map(([time, value, ease]): Key<number[]> => [time * seconds, value, ease])
  return place(
    x,
    y,
    group(dot(0, 0, diameter), `fill="${palette.key}"`) +
      group(moving(arrow, 'translate', keys, seconds), `fill="${palette.paper}"`),
  )
}
