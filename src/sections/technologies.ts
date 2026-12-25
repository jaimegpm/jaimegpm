import * as content from '../content.ts'
import { animate, moving, type Key } from '../drawing/animation.ts'
import { block, boxPath, circlePath, EVEN_ODD, group, path, round } from '../drawing/shapes.ts'
import { Sheet } from '../drawing/sheet.ts'
import { type, write } from '../drawing/type.ts'
import { LEFT, SIZE, SPAN } from '../layout.ts'
import { LOGO_CLIPS, LOGOS } from '../technologies/logos.ts'
import { LOOP } from '../technologies/loop.ts'
import type { Ink, Palette } from '../theme.ts'
import { CONTENT, drawHeader, hairline } from './header.ts'
import { drawGears, GEAR_SECONDS } from './prints.ts'

const LOGO = 76
const NAME = 103
const ROW = 129
const PER_ROW = 5
const COLUMN = SPAN / (PER_ROW + 1)
const LABEL_LINE = 27
const STAGGER = 0.45

interface Mark {
  y: number
  width: number
  height: number
}

// The ink on top and the one that slips behind it. Black and colour alternate along the rows and down the columns.
const PRINTS: readonly (readonly [top: Ink | 'key', behind: Ink])[] = [
  ['key', 'c'],
  ['m', 'y'],
  ['key', 'y'],
  ['c', 'm'],
  ['key', 'm'],
  ['c', 'y'],
]
const ROW_SHIFT = [0, 3, 2, 5, 4, 1, 0]

const center = (column: number) => LEFT + COLUMN * (column + 1.5)

function print({ palette }: Sheet, x: number, y: number, shape: string, [top, behind]: (typeof PRINTS)[number]) {
  const layer = (ink: Ink | 'key', left: number, down: number) => {
    const color = palette[ink]
    const style = `${ink === 'key' ? '' : 'class="ink" '}fill="${color}" stroke="${color}" stroke-width="0"`
    return group(shape, `${style} transform="translate(${round(left)} ${round(down)})"`)
  }
  return layer(behind, x + 3.2, y + 2.4) + layer(top, x, y)
}

function writeLabel(sheet: Sheet, lines: readonly string[], row: number): Mark {
  const top = row + LOGO / 2 - (lines.length * LABEL_LINE) / 2
  const at = (i: number) => ({ x: LEFT, y: top + LABEL_LINE * i + 21.5, size: SIZE.label })
  sheet.key(...lines.map((line, i) => write(line, at(i))))
  const width = Math.max(...lines.map((line, i) => type(line, at(i)).width))
  return { y: top - 4, width: width + 18, height: lines.length * LABEL_LINE + 8 }
}

// A strip of ink marks one group. Each time the gears turn it closes there and opens on the next one.
function drawStrip(sheet: Sheet, marks: readonly Mark[]) {
  const first = marks[0]!
  const turns = marks.map((mark, i) => ({ mark, next: marks[(i + 1) % marks.length]!, at: i * GEAR_SECONDS }))
  const jump = (side: 'y' | 'height') => {
    const keys = turns.flatMap(({ mark, next, at }): Key[] => [[at + 2.7, mark[side]], [at + 2.7, next[side]]])
    return animate(side, keys, LOOP)
  }
  const width = turns.flatMap(({ mark, next, at }): Key[] => [
    [at, mark.width],
    [at + 2.1, mark.width],
    [at + 2.7, 0, 'in'],
    [at + 3.5, next.width, 'out'],
  ])
  const place = `x="${LEFT - 9}" y="${round(first.y)}" width="${round(first.width)}" height="${first.height}" rx="9"`
  const closing = animate('width', width, LOOP)
  sheet.under(`<rect ${place} fill="${sheet.palette.c}">${jump('y')}${jump('height')}${closing}</rect>`)
}

function agent() {
  const eyes = [-9.5, 9.5].map((x) => circlePath(x, -34.7, 9.5))
  return path(boxPath(-28, -56, 56, 56, [28, 28, 5.6, 5.6]) + eyes.join(''), EVEN_ODD)
}

// Two agents and the piece of work they pass to each other.
function drawAgents(sheet: Sheet, row: number, start: number) {
  const [left, right] = [center(0), center(1)]
  const [middle, floor] = [(left + right) / 2, row + LOGO]
  const hand = floor - 68

  const squash: Key<number[]>[] = [[0, [1, 1]], [0.15, [1.08, 0.88], 'out'], [0.4, [0.97, 1.05], 'fly'], [0.7, [1, 1]]]
  const figure = (x: number, inks: (typeof PRINTS)[number], wait: number) =>
    print(sheet, x, floor, moving(agent(), 'scale', squash, LOOP, { start: start + wait }), inks)
  const pass: Key<number[]>[] = [
    [0, [left, hand]],
    [0.2, [left, hand + 6]],
    [0.75, [middle, hand - 4], 'out'],
    [1.3, [right, hand], 'in'],
    [1.45, [right, hand + 5], 'out'],
    [1.7, [right, hand]],
    [2.1, [right, hand + 6]],
    [2.6, [middle, hand - 4], 'out'],
    [3.1, [left, hand], 'in'],
    [3.25, [left, hand + 5], 'out'],
    [3.5, [left, hand]],
  ]
  const work = animate('translate', pass, LOOP, { start }) + block(-9, -9, 18, 18, 5)

  sheet.over(
    figure(left, PRINTS[1]!, 0),
    figure(right, PRINTS[3]!, 1.3),
    group(work, `fill="${sheet.palette.key}" transform="translate(${left} ${hand})"`),
  )
  const { since } = content.technologies.agentic
  sheet.key(write(since, { x: middle, y: row + NAME, size: SIZE.label, weight: 700, anchor: 'middle' }))
}

export function drawTechnologies(palette: Palette) {
  const { title, groups, agentic } = content.technologies
  const sheet = new Sheet(palette)
  drawHeader(sheet, title, drawGears)
  sheet.define(...LOGO_CLIPS)

  const marks: Mark[] = []
  let y = CONTENT + 16
  let row = 0
  groups.forEach(({ label, names }, turn) => {
    if (turn) sheet.over(hairline(sheet, y - 10))
    marks.push(writeLabel(sheet, label, y))
    names.forEach((name, i) => {
      const column = i % PER_ROW
      if (i && !column) {
        y += ROW
        row++
      }
      const logo = LOGOS[name](turn * GEAR_SECONDS + i * STAGGER)
      sheet.over(print(sheet, center(column), y + LOGO / 2, logo, PRINTS[(column + ROW_SHIFT[row]!) % PRINTS.length]!))
      sheet.key(write(name, { x: center(column), y: y + NAME, size: SIZE.label, weight: 700, anchor: 'middle' }))
    })
    y += ROW
    row++
  })

  sheet.over(hairline(sheet, y - 10))
  marks.push(writeLabel(sheet, agentic.label, y))
  drawAgents(sheet, y, groups.length * GEAR_SECONDS)
  drawStrip(sheet, marks)
  return sheet.print(title, y + NAME + 12)
}
