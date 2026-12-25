import type { Key } from '../drawing/animation.ts'
import type { Inks } from '../theme.ts'

export type Side = 'x' | 'y' | 'width' | 'height'

// What a piece does while its drawing rests, as an offset from its own place.
export type Life = Partial<Record<Side, readonly Key[]>>

// A rounded block, placed by its centre. With a line it is only the outline.
export interface Piece extends Record<Side, number> {
  inks: Inks
  radius: number
  angle: number
  line?: number
  life: Life
}

type Extra = Partial<Pick<Piece, 'angle' | 'life'>>

export function solid(
  inks: Inks,
  left: number,
  top: number,
  width: number,
  height: number,
  radius = 0,
  extra: Extra = {},
): Piece {
  return {
    inks,
    x: left + width / 2,
    y: top + height / 2,
    width,
    height,
    radius: Math.min(radius, width / 2, height / 2),
    angle: 0,
    life: {},
    ...extra,
  }
}

export const disc = (inks: Inks, x: number, y: number, diameter: number, life: Life = {}) =>
  solid(inks, x - diameter / 2, y - diameter / 2, diameter, diameter, diameter / 2, { life })

export const outline = (
  inks: Inks,
  left: number,
  top: number,
  width: number,
  height: number,
  radius: number,
  line: number,
  extra?: Extra,
): Piece => ({ ...solid(inks, left, top, width, height, 0, extra), radius, line })

export const hoop = (inks: Inks, x: number, y: number, diameter: number, line: number) =>
  outline(inks, x - diameter / 2, y - diameter / 2, diameter, diameter, 999, line)

export const area = ({ width, height, line }: Piece) => width * height * (line ? 0.35 : 1)

// A word on a screen that is being edited: it grows and shrinks from its left end.
export function edited(width: number, steps: readonly (readonly [seconds: number, times: number])[]): Life {
  return {
    width: steps.map(([time, times]) => [time, (times - 1) * width, 'fly']),
    x: steps.map(([time, times]) => [time, ((times - 1) * width) / 2, 'fly']),
  }
}
