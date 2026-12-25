import type { Inks } from '../../theme.ts'
import { disc, hoop, outline, solid } from '../piece.ts'

const [X, Y] = [420, 202]
const TILT = -14
const RAYS = 18
const STEPS = 11

const ellipse = (inks: Inks, a: number, b: number, line: number) =>
  outline(inks, X - a, Y - b, a * 2, b * 2, 999, line, { angle: TILT })

// Follows a tilted ellipse. Where it starts and how far it goes are turns.
function planet(inks: Inks, diameter: number, a: number, b: number, from: number, sweep: number) {
  const tilt = (TILT * Math.PI) / 180
  const at = (turns: number) => {
    const angle = turns * Math.PI * 2
    return {
      x: X + a * Math.cos(angle) * Math.cos(tilt) - b * Math.sin(angle) * Math.sin(tilt),
      y: Y + a * Math.cos(angle) * Math.sin(tilt) + b * Math.sin(angle) * Math.cos(tilt),
    }
  }
  const { x, y } = at(from)
  const stops = Array.from({ length: STEPS }, (_, i) => ({ time: i * 0.15, ...at(from + (sweep * i) / (STEPS - 1)) }))
  return disc(inks, x, y, diameter, {
    x: stops.map((stop) => [stop.time, stop.x - x, 'linear']),
    y: stops.map((stop) => [stop.time, stop.y - y, 'linear']),
  })
}

export const eclipse = [
  disc('y', X, Y, 238),
  disc('cm', X, Y, 214, { x: [[0, -34], [0.9, 0], [1.5, 12]], y: [[0, 14], [0.9, 0], [1.5, -5]] }),
  ...Array.from({ length: RAYS }, (_, i) => {
    const angle = (i / RAYS) * Math.PI * 2 - Math.PI / 2
    const wait = (i % 6) * 0.1
    const ink = (['y', 'm', 'c'] as const)[i % 3]!
    return solid(ink, X + Math.cos(angle) * 160 - 11, Y + Math.sin(angle) * 160 - 22, 22, 44, 11, {
      angle: (angle * 180) / Math.PI + 90,
      life: { height: [[0.15 + wait, 0], [0.38 + wait, 22, 'out'], [0.85 + wait, 0]] },
    })
  }),
  ellipse('c', 404, 122, 11),
  ellipse('m', 296, 84, 11),
  hoop('y', X, Y, 150, 14),
  planet('m', 62, 399, 117, 0.53, 0.2),
  planet('cy', 50, 399, 117, 0.03, 0.2),
  planet('my', 38, 291, 79, 0.12, 0.3),
]
