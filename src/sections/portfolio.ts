import * as content from '../content.ts'
import { animate, clipped, moving, type Key } from '../drawing/animation.ts'
import { block, boxPath, circlePath, dot, EVEN_ODD, group, path, place } from '../drawing/shapes.ts'
import { Sheet } from '../drawing/sheet.ts'
import { write } from '../drawing/type.ts'
import { LEFT, RIGHT, SIZE, SPAN } from '../layout.ts'
import { INKS, type Palette } from '../theme.ts'

const SECONDS = 9
const PRESS = 5
const [TOP, BOTTOM, RADIUS] = [34, 141, 34]
const DISC = { x: RIGHT - 66, y: (TOP + BOTTOM) / 2, size: 76 }

const REST = { c: [-1, -6], m: [5, 3], y: [-5, 4] }
const APART = { c: [-3, -12], m: [12, 6], y: [-12, 7] }

function arrow() {
  const head = (angle: number) => group(block(-37, -7, 40, 14, 7), `transform="translate(28 0) rotate(${angle})"`)
  return block(-34, -7, 62, 14, 7) + head(45) + head(-45)
}

// One arrow leaves with the press and the next one comes in.
function arrows() {
  const shot = (keys: Key[]) =>
    moving(arrow(), 'translate', keys.map(([time, x, ease]) => [time, [x, 0], ease]), SECONDS)
  const leaving = shot([[4.2, 0], [PRESS - 0.1, -10], [PRESS + 0.35, 110, 'in']])
  const coming = shot([[PRESS + 0.3, -110], [PRESS + 1, 5, 'out'], [PRESS + 1.3, 0, 'settle']])
  return clipped('disc', place(DISC.x, DISC.y, leaving + coming, 0.78))
}

// A black block printed three times, that now and then goes back into register.
export function drawPortfolio(palette: Palette) {
  const { title, address } = content.portfolio
  const sheet = new Sheet(palette, { wander: 0 })
  const shape = boxPath(LEFT, TOP, SPAN, BOTTOM - TOP, [RADIUS, RADIUS, RADIUS, RADIUS])
  const hole = circlePath(DISC.x, DISC.y, DISC.size)

  for (const ink of INKS) {
    const [rest, apart] = [REST[ink], APART[ink]]
    const keys: Key<number[]>[] = [
      [0, rest],
      [3.6, rest],
      [4.6, apart],
      [PRESS, [0, 0], 'in'],
      [PRESS + 1, [0, 0]],
      [PRESS + 2, rest],
    ]
    // The cyan plate has a hole, so the disc prints only with the other two.
    const plate = ink === 'c' ? path(shape + hole, EVEN_ODD) : path(shape)
    sheet.ink(ink, `<g>${animate('translate', keys, SECONDS)}${plate}</g>`)
  }

  sheet.define(`<clipPath id="disc">${dot(DISC.x, DISC.y, DISC.size - 4)}</clipPath>`)
  sheet.over(
    group(
      write(title, { x: LEFT + 38, y: TOP + 52, size: SIZE.title }) +
        write(address, { x: LEFT + 39, y: TOP + 86, size: SIZE.item, weight: 700 }) +
        arrows(),
      `fill="${palette.paper}"`,
    ),
  )
  return sheet.print(title, 149)
}
