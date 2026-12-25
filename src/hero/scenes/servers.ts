import { disc, edited, hoop, solid, type Life } from '../piece.ts'

const ROWS = [
  { cable: 'c', reach: 70 },
  { cable: 'm', reach: -66 },
  { cable: 'y', reach: 60 },
] as const

const travel = (distance: number): Life => ({ x: [[0, 0], [0.55, distance], [1.15, -distance * 0.8], [1.5, 0]] })

function blink(...times: number[]): Life {
  const off = times.flatMap((t) => [[t, 0], [t + 0.05, -17], [t + 0.2, -17], [t + 0.25, 0]] as const)
  return { width: [[0, 0], ...off], height: [[0, 0], ...off] }
}

export const servers = [
  ...ROWS.flatMap(({ cable, reach }, row) => {
    const top = 2 + row * 128
    const middle = top + 56
    const line = (left: number, y: number, width: number, life: Life = {}) =>
      solid(left < 420 ? 'y' : 'c', left, middle + y, width, 16, 8, { life })
    return [
      solid('cm', 24, top, 286, 112, 20),
      solid('my', 530, top, 286, 112, 20),
      solid(cable, 300, middle - 13, 240, 26),
      disc('cmy', 420, middle, 48, travel(reach)),
      hoop('y', 80, middle, 66, 14),
      hoop('c', 760, middle, 66, 14),
      line(136, -27, 112, edited(112, [[0.1 + row * 0.2, 1], [0.6 + row * 0.2, 0.55], [1.2, 1]])),
      line(136, 11, 74, edited(74, [[0.3, 1], [0.8, 1.5], [1.3, 1]])),
      line(592, -27, 112, edited(112, [[0.2, 1], [0.7 + row * 0.1, 0.6], [1.2, 1]])),
      line(630, 11, 74),
      disc('y', 274, middle - 19, 20, blink(0.2 + row * 0.13, 0.9 - row * 0.11)),
      disc('c', 566, middle - 19, 20, blink(0.35 + row * 0.1, 1.05)),
    ]
  }),
  solid('cmy', 20, 388, 800, 16, 8),
]
