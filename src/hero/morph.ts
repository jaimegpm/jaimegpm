import { animate, type Ease, type Key } from '../drawing/animation.ts'
import { group, round } from '../drawing/shapes.ts'
import type { Journey, Track } from './journey.ts'
import { LOOP } from './stage.ts'

const COARSE = { decimals: 0 }

function valueAt(keys: readonly Key[], time: number) {
  const next = keys.findIndex(([moment]) => moment > time)
  const [b, a] = [keys[next], keys.at(next === -1 ? -1 : next - 1)]
  if (!a || !b || next === 0) return (b ?? a)![1]
  return a[1] + ((b[1] - a[1]) * (time - a[0])) / (b[0] - a[0])
}

// The size and the corners change at their own times. A path needs all of them at once.
function sample(journey: Journey, tracks: readonly Track[]) {
  const moments = new Map<number, Ease | undefined>()
  for (const track of tracks) for (const [time, , ease] of journey[track]) if (!moments.has(time)) moments.set(time, ease)
  return [...moments]
    .sort(([a], [b]) => a - b)
    .map(([time, ease]) => ({ time, ease, at: (track: Track) => valueAt(journey[track], time) }))
}

const morphing = (d: Key<string>[], line: Key[]) =>
  `<path d="${d[0]![1]}" stroke-width="${round(line[0]![1])}">` +
  `${animate('d', d, LOOP)}${animate('stroke-width', line, LOOP)}</path>`

// The corners can be elliptical, so that a frame can become an orbit.
function loop(width: number, height: number, radius: number) {
  const [a, b] = [Math.min(radius, width / 2), Math.min(radius, height / 2)]
  const [across, down] = [round(width - 2 * a), round(height - 2 * b)]
  const arc = (x: 1 | -1, y: 1 | -1) => `a${round(a)} ${round(b)} 0 0 1 ${round(a * x)} ${round(b * y)}`
  return (
    `M${round(a - width / 2)} ${round(-height / 2)}` +
    `h${across}${arc(1, 1)}v${down}${arc(-1, 1)}h-${across}${arc(-1, -1)}v-${down}${arc(1, -1)}z`
  )
}

function ringShape(journey: Journey) {
  const outlines = sample(journey, ['width', 'height', 'radius']).map(({ time, ease, at }): Key<string> => {
    const [line, radius] = [at('line'), at('radius')]
    const corner = radius > 400 ? radius : Math.max(0, radius - line / 2)
    return [time, loop(at('width') - line, at('height') - line, corner), ease]
  })
  return morphing(outlines, journey.line)
}

// A small box with a round pen around it. The pen makes the corners and the path stays very short.
function solidShape(journey: Journey) {
  const outlines: Key<string>[] = []
  const pens: Key[] = []
  for (const { time, ease, at } of sample(journey, ['width', 'height', 'radius'])) {
    const [width, height] = [Math.max(3, at('width')), Math.max(3, at('height'))]
    const pen = Math.max(0, Math.min(at('radius'), (Math.min(width, height) - 1) / 2)) * 2
    const [across, down] = [width - pen, height - pen]
    const start = `M${round(-across / 2)} ${round(-down / 2)}`
    outlines.push([time, `${start}h${round(across)}v${round(down)}h${round(-across)}z`, ease])
    pens.push([time, pen, ease])
  }
  return morphing(outlines, pens)
}

export function perform(journey: Journey, kind: 'solid' | 'ring') {
  const shape = kind === 'ring' ? ringShape(journey) : solidShape(journey)
  const slide = (track: 'x' | 'y', at: (value: number) => number[]) => {
    const keys = journey[track].map(([time, value, ease]): Key<number[]> => [time, at(value), ease])
    return animate('translate', keys, LOOP, { ...COARSE, adds: true })
  }
  const turning = group(
    animate('rotate', journey.angle, LOOP, COARSE) + shape,
    `transform="rotate(${round(journey.angle[0]![1], 0)})"`,
  )
  return `<g>${slide('x', (x) => [x])}${slide('y', (y) => [0, y])}${turning}</g>`
}
