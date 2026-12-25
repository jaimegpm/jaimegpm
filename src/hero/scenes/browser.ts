import type { Key } from '../../drawing/animation.ts'
import { disc, outline, solid } from '../piece.ts'

const swap = (distance: number, from = 0.35, to = 0.95): Key[] => [[from, 0], [to, distance, 'fly']]
const press = (time: number, depth: number): Key[] => [[time, 0], [time + 0.09, -depth, 'out'], [time + 0.29, 0]]

export const browser = [
  outline('cmy', 26, 6, 584, 366, 28, 16),
  solid('cmy', 36, 52, 564, 11),
  disc('m', 62, 36, 17),
  disc('y', 88, 36, 17),
  disc('c', 114, 36, 17),
  solid('y', 146, 28, 210, 16, 8),
  solid('c', 62, 82, 250, 150, 16, { life: { x: swap(264) } }),
  disc('y', 256, 128, 66, { x: swap(200, 0.4, 1.02) }),
  solid('m', 76, 176, 150, 44, 22, { life: { x: swap(290, 0.3, 0.9) } }),
  solid('my', 338, 84, 232, 32, 16, { life: { x: swap(-272) } }),
  solid('m', 338, 132, 190, 19, 9.5, { life: { x: swap(-272, 0.4, 1) } }),
  solid('m', 338, 162, 214, 19, 9.5, { life: { x: swap(-272, 0.45, 1.05) } }),
  solid('y', 338, 194, 140, 38, 19, {
    life: { x: swap(-272, 0.5, 1.1), width: press(0.01, 16), height: press(0.01, 8) },
  }),
  solid('m', 62, 252, 160, 90, 14),
  solid('y', 238, 252, 160, 90, 14),
  solid('cy', 414, 252, 160, 90, 14),
  outline('cmy', 642, 84, 172, 306, 30, 15),
  solid('c', 670, 114, 116, 92, 12, { life: { y: swap(82) } }),
  solid('my', 670, 224, 116, 22, 11, { life: { y: swap(-110) } }),
  solid('m', 670, 256, 78, 18, 9, { life: { y: swap(-110, 0.4, 1) } }),
  solid('y', 670, 314, 116, 40, 20, { life: { width: press(1.05, 16), height: press(1.05, 8) } }),
  // The pointer presses one button and then the other.
  disc('cmy', 462, 222, 36, {
    x: [[0.3, 0], [1.02, 290, 'fly']],
    y: [[0.3, 0], [1.02, 120]],
    width: [...press(0.01, 9), ...press(1.05, 9)],
    height: [...press(0.01, 9), ...press(1.05, 9)],
  }),
  solid('cmy', 20, 388, 800, 16, 8),
]
