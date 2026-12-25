import { block, group } from '../drawing/shapes.ts'
import type { Sheet } from '../drawing/sheet.ts'
import { writeFlush } from '../drawing/type.ts'
import { LEFT, RIGHT, SIZE, SPAN } from '../layout.ts'

export const RULE = 142
export const CONTENT = RULE + 6

// Black, with a thread of ink on its edges.
export function drawRule(sheet: Sheet, y: number) {
  const rule = block(LEFT, y, SPAN, 6, 3)
  sheet.ink('cmy', rule)
  sheet.key(rule)
}

export function drawHeader(sheet: Sheet, title: string, print: (sheet: Sheet, right: number, floor: number) => void) {
  drawRule(sheet, RULE)
  sheet.key(writeFlush(title, { x: LEFT, y: RULE - 23, size: SIZE.title }))
  print(sheet, RIGHT, RULE - 9)
}

export function hairline({ palette }: Sheet, y: number) {
  const opacity = palette.mode === 'light' ? 0.16 : 0.3
  return group(block(LEFT, y - 1, SPAN, 2), `fill="${palette.key}" opacity="${opacity}"`)
}
