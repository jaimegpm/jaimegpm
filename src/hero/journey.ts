import type { Ease, Key } from '../drawing/animation.ts'
import type { Random } from '../random.ts'
import type { Ink } from '../theme.ts'
import type { Role } from './cast.ts'
import { area, type Side } from './piece.ts'
import { SCENE_SECONDS, STAGE } from './stage.ts'

const REST_SECONDS = 6.6
const INK_DELAY = { c: 0, m: 0.06, y: 0.12 }
const BIG = 30_000

export type Track = Side | 'radius' | 'line' | 'angle'
export type Journey = Record<Track, Key[]>

type Point = Record<Side, number>
type Clock = (progress: number) => number

const SIDES = ['x', 'y', 'width', 'height'] as const

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

// Where a piece stands when its scene starts, or when it is about to leave.
function standing(role: Role, moment: 'first' | 'last'): Point {
  const at = (side: Side) => role[side] + (role.life[side]?.at(moment === 'first' ? 0 : -1)?.[1] ?? 0)
  return { x: at('x'), y: at('y'), width: at('width'), height: at('height') }
}

// For each scene, the place of every piece in the queue to leave it: the big ones go first.
export function queue(cast: readonly Role[][], scene: number): number[] {
  const size = (roles: Role[]) => Math.max(area(roles[scene]!), area(roles[(scene + 1) % roles.length]!))
  const order = cast.map((roles, i) => ({ i, size: size(roles) })).sort((a, b) => b.size - a.size)
  const places: number[] = []
  order.forEach(({ i }, place) => (places[i] = place / Math.max(1, order.length - 1)))
  return places
}

// An arc, always clockwise: what goes right flies over and what goes left flies under.
function fly(journey: Journey, from: Point, to: Point, isBig: boolean, clock: Clock) {
  const [dx, dy] = [to.x - from.x, to.y - from.y]
  const isFlat = Math.abs(dx) >= Math.abs(dy)
  const [along, across] = isFlat ? (['x', 'y'] as const) : (['y', 'x'] as const)
  const forward = isFlat ? dx : dy
  const side = isFlat === (forward >= 0) ? -1 : 1
  const lift = isBig ? 6 : Math.min(44, 10 + Math.hypot(dx, dy) * 0.16)

  let apex = side < 0 ? Math.min(from[across], to[across]) - lift : Math.max(from[across], to[across]) + lift
  if (across === 'x') apex = clamp(apex, STAGE.left, STAGE.right)
  else {
    // Nothing flies over the greeting nor out of the sheet.
    const half = Math.max(from.height, to.height) / 2
    const [top, bottom] = [STAGE.top + half, STAGE.bottom - half]
    apex = top < bottom ? clamp(apex, top, bottom) : (from.y + to.y) / 2
  }

  const overshoot = Math.sign(forward) * Math.min(16, Math.abs(forward) * 0.07)
  journey[along].push(
    [clock(0), from[along]],
    [clock(0.8), to[along] + overshoot, 'fly'],
    [clock(1), to[along], 'settle'],
  )
  journey[across].push(
    [clock(0), from[across]],
    [clock(0.4), apex, 'rise'],
    [clock(0.82), to[across] - side * (isBig ? 4 : 7), 'fall'],
    [clock(1), to[across], 'settle'],
  )
  return side
}

function resize(journey: Journey, from: Point, to: Point, clock: Clock) {
  for (const side of ['width', 'height'] as const) {
    const swell = (to[side] - from[side]) * 0.06
    journey[side].push([clock(0), from[side]])
    if (Math.abs(swell) < 6) journey[side].push([clock(0.9), to[side], 'fly'])
    else journey[side].push([clock(0.84), to[side] + swell, 'fly'], [clock(1), to[side], 'settle'])
  }
}

// The whole life of one piece: rest, flight, rest, flight, and back to the first scene.
export function travel(roles: Role[], index: number, queues: number[][], ink: Ink, random: Random): Journey {
  const journey: Journey = { x: [], y: [], width: [], height: [], radius: [], line: [], angle: [] }
  let spin = 0

  roles.forEach((from, scene) => {
    const to = roles[(scene + 1) % roles.length]!
    const base = scene * SCENE_SECONDS
    const place = queues[scene]![index]!
    const start = base + REST_SECONDS + place * 0.9 + INK_DELAY[ink] + random() * 0.1
    const clock: Clock = (progress) => start + (1.75 - place * 0.35) * progress
    const isBig = area(from) > BIG || area(to) > BIG

    for (const side of SIDES) {
      const life = from.life[side] ?? [[0, 0]]
      journey[side].push(...life.map(([time, value, ease]): Key => [base + time, from[side] + value, ease]))
    }
    const [last, next] = [standing(from, 'last'), standing(to, 'first')]
    const side = fly(journey, last, next, isBig, clock)
    resize(journey, last, next, clock)
    journey.radius.push([base, from.radius], [clock(0), from.radius], [clock(0.84), to.radius, 'fly'])
    journey.line.push([base, from.line ?? 0], [clock(0), from.line ?? 0], [clock(0.84), to.line ?? 0, 'fly'])

    // Half turns are free, because a rounded block looks the same after them.
    const angle = from.angle + spin
    spin -= Math.round((to.angle - from.angle) / 180) * 180
    const isDisc = Math.abs(to.width - to.height) < 1 && to.radius > to.width / 2 - 1
    if (!from.line && !isDisc && Math.max(from.width, from.height, to.width, to.height) < 64) spin += index % 2 ? 180 : -180
    const target = to.angle + spin

    const isWide = from.width > 300 || to.width > 300
    const lean = !isWide && (isBig || from.line) ? side * -4 : 0
    const settle: Ease = lean ? 'fall' : 'fly'
    journey.angle.push([base, angle], [clock(0), angle])
    if (lean) journey.angle.push([clock(0.42), (angle + target) / 2 + lean, 'rise'])
    journey.angle.push([clock(0.84), target + Math.sign(target - angle) * 3, settle], [clock(1), target, 'settle'])
  })
  return journey
}
