import { readFileSync } from 'node:fs'
import * as content from '../content.ts'
import { clipped, moving } from '../drawing/animation.ts'
import { block, dot, group, place, round } from '../drawing/shapes.ts'
import { Sheet } from '../drawing/sheet.ts'
import { write } from '../drawing/type.ts'
import { LEFT, RIGHT, SIZE, SPAN } from '../layout.ts'
import { INKS, type Palette } from '../theme.ts'
import { CONTENT, drawHeader } from './header.ts'
import { drawEclipse } from './prints.ts'

const PICTURE = readFileSync(new URL('../images/eclipsecode.webp', import.meta.url)).toString('base64')
const WINDOW = { top: CONTENT + 63, height: (SPAN * 1056) / 1689 }

const LIGHTS = [
  { ink: 'c', x: 0.24, y: 0.74, radius: 0.34, seconds: 17, path: [[0.1, -0.2], [0.02, 0.08]] },
  { ink: 'm', x: 0.46, y: 0.12, radius: 0.3, seconds: 21, path: [[-0.12, 0.16], [0.1, 0.1]] },
  { ink: 'y', x: 0.86, y: 0.5, radius: 0.33, seconds: 19, path: [[-0.1, 0.18], [-0.06, -0.2]] },
] as const

// The real window of the app is translucent, so three inks drift behind it.
function drawWindow(sheet: Sheet) {
  const { palette } = sheet
  const { top, height } = WINDOW
  sheet.define(
    ...INKS.map((ink) => {
      const stop = (offset: number, opacity: number) =>
        `<stop offset="${offset}" stop-color="${palette[ink]}" stop-opacity="${opacity}"/>`
      return `<radialGradient id="light-${ink}">${stop(0, 1)}${stop(0.62, 0.9)}${stop(1, 0)}</radialGradient>`
    }),
    `<clipPath id="window">${block(0, 0, SPAN, height, SPAN * 0.0107)}</clipPath>`,
  )

  const lights = LIGHTS.map(({ ink, x, y, radius, seconds, path }) => {
    const light = group(dot(x * SPAN, y * height, radius * SPAN * 2), `fill="url(#light-${ink})"`)
    const stops = [[0, 0], ...path, [0, 0]] as const
    return moving(light, 'translate', stops.map(([dx, dy], i) => [(seconds * i) / 3, [dx * SPAN, dy * height]]), seconds)
  })
  const size = `width="${SPAN}" height="${round(height)}"`
  const picture = `<image ${size} preserveAspectRatio="none" href="data:image/webp;base64,${PICTURE}"/>`
  sheet.over(place(LEFT, top, clipped('window', `<rect ${size} fill="#0b0b0e"/>${lights.join('')}${picture}`)))
}

export function drawEclipseCode(palette: Palette) {
  const { title, subtitle, stack, text, features } = content.eclipseCode
  const sheet = new Sheet(palette)
  drawHeader(sheet, title, drawEclipse)
  sheet.key(
    write(subtitle, { x: LEFT, y: CONTENT + 41, size: SIZE.item, weight: 700 }),
    write(stack, { x: RIGHT, y: CONTENT + 41, size: SIZE.label, weight: 700, anchor: 'end' }),
  )
  drawWindow(sheet)

  const base = WINDOW.top + WINDOW.height + 46
  sheet.key(write(text, { x: LEFT, y: base, size: SIZE.item, weight: 700 }))
  features.forEach((feature, i) => {
    const x = i % 2 ? 446 : LEFT
    const y = base + 43 + Math.floor(i / 2) * 36
    sheet.ink('y', dot(x + 7, y - 8, 14))
    sheet.key(write(feature, { x: x + 26, y, size: SIZE.label, weight: 700 }))
  })
  return sheet.print(title, Math.round(base + 86))
}
