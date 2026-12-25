import { disc, edited, hoop, outline, solid, type Life } from '../piece.ts'

const pressed = (...times: number[]): Life => ({
  y: [[0, 0], ...times.flatMap((t) => [[t, 0], [t + 0.07, 5, 'out'], [t + 0.2, 0]] as const)],
})

const steam = (delay: number): Life => ({
  x: [[0, 0], [0.4 + delay, 6], [1 + delay, -5]],
  y: [[0, 0], [0.5 + delay, -16], [1.1 + delay, 6]],
  height: [[0, 0], [0.5 + delay, 18], [1.1 + delay, -14]],
})

const KEY_TIMES = [[0.15, 0.95], [0.6], [0.35, 1.1], [0.8], [0.45], [0.25, 1.2]]

export const desk = [
  disc('y', 596, 132, 292),
  solid('c', 66, 186, 124, 202, 18),
  outline('cmy', 214, 0, 366, 262, 25, 16),
  solid('cmy', 374, 258, 46, 60),
  solid('cmy', 305, 308, 184, 17, 8.5),
  solid('cmy', 20, 386, 800, 18, 9),
  solid('cm', 226, 336, 332, 54, 14),
  ...KEY_TIMES.map((times, i) => solid('y', 244 + i * 50.4, 347, 44, 12, 6, { life: pressed(...times) })),
  solid('y', 244, 367, 44, 12, 6, { life: pressed(0.7) }),
  solid('y', 294.4, 367, 195, 12, 6, { life: pressed(0.5, 1.15) }),
  solid('y', 496, 367, 44, 12, 6, { life: pressed(1) }),
  solid('m', 664, 278, 104, 70, 10),
  solid('m', 664, 292, 104, 98, 42),
  hoop('m', 772, 322, 66, 16),
  ...[204, 190, 212].map((top, i) => solid('c', 676 + i * 30, top, 16, 58, 8, { life: steam(i * 0.12) })),
  hoop('my', 128, 252, 82, 15),
  disc('my', 128, 252, 24),
  solid('m', 92, 336, 72, 13, 6.5),
  solid('m', 246, 34, 62, 21, 10.5, { life: edited(62, [[0.1, 1], [0.6, 1.5]]) }),
  solid('cm', 340, 34, 104, 21, 10.5, { life: { x: [[0.1, 0], [0.6, 31, 'fly']] } }),
  solid('c', 280, 74, 150, 21, 10.5, { life: edited(150, [[0.3, 1], [0.7, 0.6], [1.2, 1.35]]) }),
  solid('my', 280, 114, 54, 21, 10.5),
  solid('c', 345, 114, 128, 21, 10.5, { life: edited(128, [[0, 1], [0.5, 1.3]]) }),
  solid('m', 312, 154, 92, 21, 10.5, { life: edited(92, [[0.7, 1], [1.2, 1.7]]) }),
  solid('cy', 280, 194, 118, 21, 10.5, { life: edited(118, [[0.2, 1], [0.6, 0.5], [1.1, 1.4]]) }),
]
