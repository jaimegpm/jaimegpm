import { group, place, round } from './shapes.ts'

const EASES = {
  linear: '0 0 1 1',
  inOut: '.45 0 .55 1',
  fly: '.6 0 .2 1',
  rise: '.35 .1 .5 1',
  fall: '.55 0 .25 1',
  settle: '.35 0 .4 1',
  out: '.1 .7 .3 1',
  in: '.6 0 .9 .4',
}

export type Ease = keyof typeof EASES

type Value = number | string | readonly number[]

// The ease belongs to the stretch that ends in the key.
export type Key<V extends Value = number> = readonly [seconds: number, value: V, ease?: Ease]

interface Options {
  start?: number
  decimals?: number
  adds?: boolean
}

const TRANSFORMS = new Set(['translate', 'rotate', 'scale', 'skewX'])

// Writes a loop with its own ease between every two keys. The first and the last value hold until the ends.
export function animate(
  property: string,
  keys: readonly Key<Value>[],
  seconds: number,
  { start = 0, decimals = property === 'scale' ? 3 : 1, adds = false }: Options = {},
) {
  const format = (value: Value) => {
    if (typeof value === 'string') return value
    return typeof value === 'number' ? round(value, decimals) : value.map((part) => round(part, decimals)).join()
  }
  const all = keys.map(([time, value, ease]) => ({ time: time + start, value: format(value), ease }))
  const isPause = (i: number) => all[i]!.value === all[i - 1]?.value && all[i]!.value === all[i + 1]?.value
  const steps = all.filter((_, i) => !isPause(i))

  const [first, last] = [steps[0]!, steps.at(-1)!]
  if (steps.every(({ value }) => value === first.value)) return ''
  if (first.time > 0) steps.unshift({ ...first, time: 0 })
  if (last.time < seconds) steps.push({ ...last, time: seconds })

  const splines = steps.slice(1).map(({ value, ease = 'inOut' }, i) => EASES[value === steps[i]!.value ? 'linear' : ease])
  const isLinear = splines.every((spline) => spline === EASES.linear)
  const target = TRANSFORMS.has(property)
    ? `<animateTransform attributeName="transform" type="${property}"`
    : `<animate attributeName="${property}"`

  return (
    `${target} values="${steps.map(({ value }) => value).join(';')}"` +
    ` keyTimes="${steps.map(({ time }) => round(time / seconds, 4)).join(';')}"` +
    (isLinear ? '' : ` calcMode="spline" keySplines="${splines.join(';')}"`) +
    `${adds ? ' additive="sum"' : ''} dur="${seconds}s" repeatCount="indefinite"/>`
  )
}

export function moving(inner: string, property: string, keys: readonly Key<Value>[], seconds: number, options?: Options) {
  return `<g>${animate(property, keys, seconds, options)}${inner}</g>`
}

// Moves around a point of its own instead of around the corner of the sheet.
export function pivoting(
  x: number,
  y: number,
  inner: string,
  property: string,
  keys: readonly Key<Value>[],
  seconds: number,
  options?: Options,
) {
  return place(x, y, moving(place(-x, -y, inner), property, keys, seconds, options))
}

export const clipped = (id: string, inner: string) => group(inner, `clip-path="url(#${id})"`)
