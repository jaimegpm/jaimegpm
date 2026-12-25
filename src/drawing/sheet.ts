import { WIDTH } from '../layout.ts'
import { INKS, type Ink, type Inks, type Palette } from '../theme.ts'
import { group, round } from './shapes.ts'

// Where each ink slips when it goes out of register.
export const SLIP: Record<Ink, readonly [x: number, y: number]> = { c: [0, -1], m: [0.87, 0.5], y: [-0.87, 0.5] }

const WANDER_SECONDS = { c: 5.3, m: 6.1, y: 7.3 }

interface SheetOptions {
  width?: number
  wander?: number
}

// One picture of the README: three plates of ink that never sit quite still and a key plate on top for the type.
export class Sheet {
  readonly palette: Palette
  private readonly width: number
  private readonly wander: number
  private readonly plates: Record<Ink, string[]> = { c: [], m: [], y: [] }
  private readonly keys: string[] = []
  private readonly background: string[] = []
  private readonly foreground: string[] = []
  private readonly definitions: string[] = []

  constructor(palette: Palette, { width = WIDTH, wander = 1.2 }: SheetOptions = {}) {
    this.palette = palette
    this.width = width
    this.wander = wander
  }

  ink(inks: Inks, ...marks: string[]) {
    INKS.filter((ink) => inks.includes(ink)).forEach((ink) => this.plates[ink].push(...marks))
  }

  key(...marks: string[]) {
    this.keys.push(...marks)
  }

  under(...marks: string[]) {
    this.background.push(...marks)
  }

  over(...marks: string[]) {
    this.foreground.push(...marks)
  }

  define(...definitions: string[]) {
    this.definitions.push(...definitions)
  }

  print(title: string, height: number) {
    const { width, palette } = this
    const size = `width="${width}" height="${height}"`
    const plates = INKS.map((ink) => group(this.plates[ink].join(''), `class="ink ${ink}" fill="${palette[ink]}"`))
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ${size} preserveAspectRatio="none">`,
      `<title>${title}</title>`,
      `<style>.ink{mix-blend-mode:${palette.blend}}${this.wander ? wanderStyles(this.wander) : ''}</style>`,
      `<defs>${this.definitions.join('')}</defs>`,
      `<rect ${size} fill="${palette.paper}"/>`,
      ...this.background,
      ...plates,
      group(this.keys.join(''), `fill="${palette.key}"`),
      ...this.foreground,
      '</svg>\n',
    ].join('')
  }
}

function wanderStyles(amount: number) {
  const shift = (ink: Ink, distance: number) => {
    const [x, y] = SLIP[ink]
    return `transform:translate(${round(x * distance, 2)}px,${round(y * distance, 2)}px)`
  }
  return INKS.map(
    (ink) =>
      `.${ink}{animation:${ink} ${WANDER_SECONDS[ink]}s ease-in-out infinite}` +
      `@keyframes ${ink}{0%,100%{${shift(ink, amount)}}50%{${shift(ink, amount * 0.35)}}}`,
  ).join('')
}
