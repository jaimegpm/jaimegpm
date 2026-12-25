import type { Key } from '../drawing/animation.ts'
import { LEFT, RIGHT, SPAN, WIDTH } from '../layout.ts'
import type { Ink } from '../theme.ts'
import type { Life, Piece } from './piece.ts'
import { SCENES } from './scenes/index.ts'

// The scenes are drawn on a stage of 840 by 404 and stand here, smaller, under the greeting.
const SCALE = 0.65
export const STAGE = { top: 231, bottom: 491, left: LEFT + 20, right: RIGHT - 20 }

export const SCENE_SECONDS = 10
export const LOOP = SCENE_SECONDS * SCENES.length
const LIFE_SPEED = 0.25

export const isFloor = ({ width }: Piece) => width > 700

const scaled = (keys: readonly Key[]): Key[] => keys.map(([time, value, ease]) => [time / LIFE_SPEED, value * SCALE, ease])

// The desk is narrow, so the speaker and the mug step away from the screen.
function sidestep(scene: number, { x }: Piece) {
  if (scene !== 0) return 0
  if (x < 200) return -72
  return x > 640 ? 72 : 0
}

export function setPlate(scene: number, ink: Ink) {
  return SCENES[scene]!.filter(({ inks }) => inks.includes(ink)).map((piece): Piece => {
    const floor = piece.width === 800
    const life = Object.entries(piece.life).map(([side, keys]) => [side, scaled(keys)])
    return {
      ...piece,
      x: WIDTH / 2 + (piece.x - WIDTH / 2) * SCALE + (floor ? 0 : sidestep(scene, piece)),
      y: STAGE.top + piece.y * SCALE,
      width: floor ? SPAN : piece.width * SCALE,
      height: piece.height * SCALE,
      radius: piece.radius * SCALE,
      line: piece.line && piece.line * SCALE,
      life: Object.fromEntries(life) as Life,
    }
  })
}
