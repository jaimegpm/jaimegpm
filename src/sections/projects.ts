import * as content from '../content.ts'
import type { Project } from '../content.ts'
import { Sheet } from '../drawing/sheet.ts'
import { type, write } from '../drawing/type.ts'
import { LEFT, RIGHT, SIZE, WIDTH } from '../layout.ts'
import {
  drawBus,
  drawFilter,
  drawGauge,
  drawHeadset,
  drawPadlock,
  drawSafe,
  drawScissors,
  ICON,
  type Icon,
} from '../projects/icons.ts'
import type { Palette } from '../theme.ts'
import { CONTENT, drawHeader, hairline } from './header.ts'
import { drawPage, outwardArrow } from './prints.ts'

const PITCH = 92
const COLUMNS = { left: LEFT, right: 430 }
const TEXT = ICON + 20
const HALF = WIDTH / 2

function drawProject(sheet: Sheet, { name, stack }: Project, x: number, y: number, icon: Icon) {
  icon(sheet, x, y)
  sheet.key(
    write(name, { x: x + TEXT, y: y + 33, size: SIZE.item }),
    write(stack, { x: x + TEXT, y: y + 62, size: SIZE.label, weight: 700 }),
  )
}

export function drawProjectsHeader(palette: Palette) {
  const sheet = new Sheet(palette)
  drawHeader(sheet, content.projects.title, drawPage)
  return sheet.print(content.projects.title, CONTENT + 24)
}

// Half a row, because each of these is a link of its own.
function drawLinked(palette: Palette, project: Project, x: number, arrow: number, icon: Icon) {
  const sheet = new Sheet(palette, { width: HALF })
  drawProject(sheet, project, x, 0, icon)
  sheet.over(outwardArrow(arrow, 36, 40, sheet, 12))
  return sheet.print(project.name, PITCH)
}

export const drawReshadeDBD = (palette: Palette) =>
  drawLinked(palette, content.projects.reshadeDBD, COLUMNS.left, 370, drawFilter)

export const drawBusTool = (palette: Palette) =>
  drawLinked(palette, content.projects.busTool, COLUMNS.right - HALF, 370, drawBus)

function drawPrivateProjects(sheet: Sheet, y: number) {
  const { title, list } = content.privateProjects
  const start = LEFT + TEXT
  const widths = list.map(({ name }) => type(name, { x: 0, y: 0, size: SIZE.item }).width)
  const gap = (RIGHT - start - widths.reduce((sum, width) => sum + width, 0)) / (list.length - 1)

  drawPadlock(sheet, LEFT, y)
  sheet.key(write(title, { x: start, y: y + 16, size: SIZE.label, weight: 700 }))
  let x = start
  list.forEach(({ name, stack }, i) => {
    sheet.key(
      write(name, { x, y: y + 52, size: SIZE.item }),
      write(stack, { x, y: y + 80, size: SIZE.label, weight: 700 }),
    )
    x += widths[i]! + gap
  })
}

export function drawMoreProjects(palette: Palette) {
  const { barber, optimizer, backup, cord } = content.projects
  const sheet = new Sheet(palette)
  drawProject(sheet, barber, COLUMNS.left, 0, drawScissors)
  drawProject(sheet, optimizer, COLUMNS.right, 0, drawGauge)
  drawProject(sheet, backup, COLUMNS.left, PITCH, drawSafe)
  drawProject(sheet, cord, COLUMNS.right, PITCH, drawHeadset)

  const line = PITCH * 2 + 2
  sheet.under(hairline(sheet, line))
  drawPrivateProjects(sheet, line + 22)
  return sheet.print('More projects', line + 108)
}
