import type { Key } from '../../drawing/animation.ts'
import { disc, outline, solid, type Life } from '../piece.ts'

const CELLS = ['m', 'y', 'my', 'y', 'my', 'm', 'my', 'm', 'y'] as const
const SWITCHING = [2, 3, 7]
const PINS = ['c', 'y', 'm', 'y', 'm', 'c', 'y'] as const
const BUS = [
  { left: 70, length: 204 },
  { left: 24, length: 250 },
  { left: 24, length: 250 },
  { left: 70, length: 204 },
]

const pulse = (delay: number): Life => ({ height: [[0.2 + delay, 0], [0.42 + delay, 14, 'out'], [0.8 + delay, 0]] })

function toggle(delay: number): Life {
  const off: Key[] = [[delay, 0], [delay + 0.16, -40, 'fly'], [delay + 0.4, -40], [delay + 0.62, 0, 'fly']]
  return { width: off, height: off }
}

// An FPGA: logic cells that turn on and off, pins all around and two buses that leave the board.
export const chip = [
  solid('c', 280, 62, 280, 280, 30),
  outline('cmy', 280, 62, 280, 280, 30, 15),
  ...CELLS.map((ink, i) =>
    solid(ink, 315 + (i % 3) * 74, 97 + Math.floor(i / 3) * 74, 62, 62, 10, {
      life: SWITCHING.includes(i) ? toggle(0.1 + (i % 4) * 0.22) : {},
    }),
  ),
  ...[0, 1, 2, 3].flatMap((i) => [
    solid(PINS[i]!, 312 + i * 64, 0, 24, 56, 12, { life: pulse(i * 0.1) }),
    solid(PINS[i + 2]!, 312 + i * 64, 348, 24, 56, 12, { life: pulse(0.4 - i * 0.1) }),
  ]),
  ...BUS.flatMap(({ left, length }, i) => [
    solid(PINS[i + 1]!, left, 94 + i * 64, length, 24, 12),
    solid(PINS[i + 3]!, 566, 94 + i * 64, length, 24, 12),
  ]),
  disc('cmy', 100, 170, 44, { x: [[0, 0], [0.75, 150], [0.85, 150], [1.4, 0]] }),
  disc('cmy', 740, 234, 44, { x: [[0.1, 0], [0.85, -150], [0.95, -150], [1.45, 0]] }),
]
