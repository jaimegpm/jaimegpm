import type { Random } from '../random.ts'
import { area, type Piece } from './piece.ts'
import { isFloor } from './stage.ts'

const ROUNDS = 60_000
const HIDDEN_RING = { width: 60, height: 60, radius: 30, line: 14, life: {} }

// A piece in a scene. The spare ones have nothing to draw there and wait out of sight.
export interface Role extends Piece {
  isSpare?: boolean
}

const byArea = (a: Piece, b: Piece) => area(b) - area(a)

// Every scene needs the same number of pieces, so the spare ones wait inside a bigger piece of their own ink.
function fill(pieces: readonly Role[], count: number, plate: readonly Piece[]): Role[] {
  const solids = plate.filter(({ line }) => !line).sort(byArea)
  const still = solids.filter(({ angle, life }) => !angle && !life.x && !life.y && !life.width)
  const largest = still[0] && area(still[0]) > 5000 ? area(still[0]) : 0
  const hosts = largest ? still.filter((piece) => area(piece) > largest * 0.4) : solids.slice(0, 1)

  const spares = Array.from({ length: count - pieces.length }, (_, i): Role => {
    const host = hosts[i % hosts.length]!
    const size = Math.min(host.width, host.height) * 0.7
    const shift = (((i * 0.37) % 1) - 0.5) * (host.width - size) * 0.8
    const life = { x: host.life.x, y: host.life.y }
    return { ...host, x: host.x + shift, width: size, height: size, radius: size / 2, life, isSpare: true }
  })
  return [...pieces, ...spares]
}

// The rings wait behind another ring, or thin inside a solid where the scene has none.
function fillRings(rings: readonly Role[], count: number, plate: readonly Piece[]): Role[] {
  const host = plate.filter(({ line, life }) => !line && !life.x && !life.width).sort(byArea)[0]!
  const hidden = { ...host, ...HIDDEN_RING }
  return Array.from({ length: count }, (_, i) => rings[i] ?? { ...(rings[i % rings.length] ?? hidden), isSpare: true })
}

// Similar sizes, short trips, and the floor stays the floor.
function cost(from: Role, to: Role) {
  const trip = Math.hypot(from.x - to.x, from.y - to.y)
  return (
    (isFloor(from) === isFloor(to) ? 0 : 3) +
    Math.abs(Math.log(from.width / to.width)) * 0.5 +
    Math.abs(Math.log(from.height / to.height)) * 0.5 +
    Math.abs(trip - 70) / 130 +
    (from.isSpare && to.isSpare ? 0.6 : 0)
  )
}

// Decides which piece becomes which, swapping two at a time while the whole trip gets cheaper.
function match(scenes: Role[][], random: Random): Role[][] {
  scenes.forEach((roles) => roles.sort((a, b) => Number(isFloor(b)) - Number(isFloor(a))))
  const count = scenes[0]!.length
  const pick = (limit: number) => Math.floor(random() * limit)

  for (let round = 0; round < ROUNDS; round++) {
    const scene = 1 + pick(scenes.length - 1)
    const [i, j] = [pick(count), pick(count)]
    const [before, now, after] = [scenes[scene - 1]!, scenes[scene]!, scenes[(scene + 1) % scenes.length]!]
    const through = (place: number, role: Role) => cost(before[place]!, role) + cost(role, after[place]!)
    const [a, b] = [now[i]!, now[j]!]
    if (through(i, b) + through(j, a) < through(i, a) + through(j, b)) {
      now[i] = b
      now[j] = a
    }
  }
  return scenes[0]!.map((_, i) => scenes.map((roles) => roles[i]!))
}

// Gives every piece its role in each scene. The result has one list of roles for each piece.
export function cast(plates: readonly (readonly Piece[])[], kind: 'solid' | 'ring', random: Random) {
  const isRing = kind === 'ring'
  const lists = plates.map((plate) => plate.filter(({ line }) => Boolean(line) === isRing))
  const count = Math.max(...lists.map((list) => list.length))
  const complete = isRing ? fillRings : fill
  return match(
    lists.map((list, scene) => complete(list, count, plates[scene]!)),
    random,
  )
}
