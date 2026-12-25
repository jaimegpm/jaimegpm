import * as content from '../content.ts'
import { clipped } from '../drawing/animation.ts'
import { block, group } from '../drawing/shapes.ts'
import { Sheet, SLIP } from '../drawing/sheet.ts'
import { type, writeFlush } from '../drawing/type.ts'
import { cast } from '../hero/cast.ts'
import { queue, travel } from '../hero/journey.ts'
import { perform } from '../hero/morph.ts'
import { SCENES } from '../hero/scenes/index.ts'
import { setPlate, STAGE } from '../hero/stage.ts'
import { LEFT, SIZE, WIDTH } from '../layout.ts'
import { createRandom, type Random } from '../random.ts'
import { INKS, type Ink, type Palette } from '../theme.ts'

const HEIGHT = 499
const SEEDS = { c: 11, m: 23, y: 37 }
const NAME_SLIP = 4

function company(ink: Ink, kind: 'solid' | 'ring', random: Random) {
  const plates = SCENES.map((_, scene) => setPlate(scene, ink))
  const roles = cast(plates, kind, random)
  const queues = SCENES.map((_, scene) => queue(roles, scene))
  return roles.map((stops, i) => perform(travel(stops, i, queues, ink, random), kind)).join('')
}

// The same pieces of ink build the five scenes, one after another.
export function drawHero(palette: Palette) {
  const sheet = new Sheet(palette)
  const name = type(content.hero.name, { x: LEFT, y: 140, size: SIZE.name, tracking: -0.05 })
  sheet.define(
    `<path id="name" d="${name.d}"/>`,
    `<clipPath id="stage">${block(0, STAGE.top - 17, WIDTH, HEIGHT)}</clipPath>`,
  )

  for (const ink of INKS) {
    const random = createRandom(SEEDS[ink])
    const color = palette[ink]
    const solids = group(company(ink, 'solid', random), `stroke="${color}" stroke-linejoin="round"`)
    const rings = group(company(ink, 'ring', random), `fill="none" stroke="${color}"`)
    const [x, y] = SLIP[ink]
    sheet.ink(ink, clipped('stage', solids + rings), `<use href="#name" x="${x * NAME_SLIP}" y="${y * NAME_SLIP}"/>`)
  }

  const line = { x: LEFT, size: SIZE.title, weight: 700 } as const
  sheet.key(
    writeFlush(content.hero.greeting, { ...line, y: 55 }),
    '<use href="#name"/>',
    writeFlush(content.hero.role, { ...line, y: 198 }),
  )
  return sheet.print(`${content.hero.greeting} ${content.hero.name}`, HEIGHT)
}
