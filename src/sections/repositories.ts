import * as content from '../content.ts'
import { Sheet } from '../drawing/sheet.ts'
import { writeFlush } from '../drawing/type.ts'
import { LEFT, RIGHT, SIZE } from '../layout.ts'
import type { Palette } from '../theme.ts'
import { drawRule } from './header.ts'
import { outwardArrow } from './prints.ts'

const RULE = 112

export function drawRepositories(palette: Palette) {
  const { title } = content.repositories
  const sheet = new Sheet(palette)
  drawRule(sheet, RULE)
  sheet.key(writeFlush(title, { x: LEFT, y: RULE - 23, size: SIZE.title }))
  sheet.over(outwardArrow(RIGHT - 26, 74, 52, sheet, 8))
  return sheet.print(title, RULE + 16)
}
