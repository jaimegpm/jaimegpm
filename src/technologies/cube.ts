import { animate, type Key } from '../drawing/animation.ts'
import { round } from '../drawing/shapes.ts'
import { LOOP } from './loop.ts'

type Point = readonly [x: number, y: number]
type Face = (angle: number) => string

const RADIUS = 35
const TILT = 0.5
const HEIGHT = 38
const STEPS = 10
const SECONDS = 1.5

function corner(degrees: number, isTop: boolean): Point {
  const angle = (degrees * Math.PI) / 180
  return [Math.sin(angle) * RADIUS, Math.cos(angle) * RADIUS * TILT + (isTop ? -HEIGHT : HEIGHT) / 2]
}

// Leaves some air around each face, and closes it as the face turns away.
function face(points: readonly Point[]) {
  const middle = (axis: 0 | 1) => points.reduce((sum, point) => sum + point[axis], 0) / points.length
  const [x, y] = [middle(0), middle(1)]
  const across = points.map((point) => point[0])
  const width = Math.max(...across) - Math.min(...across)
  const squeeze = width > 9 ? 1 - 8 / width : 0.12
  return `M${points.map(([px, py]) => `${round(x + (px - x) * squeeze)} ${round(y + (py - y) * 0.86)}`).join('L')}z`
}

const lid: Face = (angle) => face([0, 90, 180, 270].map((degrees) => corner(angle + degrees, true)))

const side: Face = (angle) =>
  face([corner(angle, true), corner(angle + 90, true), corner(angle + 90, false), corner(angle, false)])

// Seen from above, it turns a quarter. Two sides are enough: the one that leaves comes back at the other end.
export function cube(start: number) {
  const morph = (shape: Face) => {
    const keys = Array.from({ length: STEPS + 1 }, (_, i): Key<string> => {
      const progress = i / STEPS
      return [SECONDS * progress, shape(progress * progress * (3 - 2 * progress) * 90), 'linear']
    })
    const d = shape(0)
    const turning = animate('d', [...keys, [SECONDS, d]], LOOP, { start })
    return `<path stroke-width="3" stroke-linejoin="round" d="${d}">${turning}</path>`
  }
  return morph(lid) + morph((angle) => side(angle - 90)) + morph((angle) => side(angle < 45 ? angle : angle - 180))
}
