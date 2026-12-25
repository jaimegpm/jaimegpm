import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'
import { path } from './shapes.ts'

export type Weight = 700 | 900

interface TypeOptions {
  x: number
  y: number
  size: number
  weight?: Weight
  anchor?: 'start' | 'middle' | 'end'
  tracking?: number
}

const FONTS = { 700: load(700), 900: load(900) }
const TRACKING = { 700: -0.02, 900: -0.03 }

function load(weight: Weight) {
  const file = import.meta.resolve(`@fontsource/league-spartan/files/league-spartan-latin-${weight}-normal.woff`)
  return opentype.parse(new Uint8Array(readFileSync(fileURLToPath(file))).buffer)
}

// Sets a line as outlines, so that it looks the same everywhere and needs no font.
export function type(text: string, options: TypeOptions) {
  const { x, y, size, weight = 900, anchor = 'start', tracking = TRACKING[weight] } = options
  const font = FONTS[weight]
  const scale = size / font.unitsPerEm
  const glyphs = [...text].map((letter) => font.charToGlyph(letter))

  let pen = 0
  const offsets = glyphs.map((glyph, i) => {
    const previous = glyphs[i - 1]
    if (previous) pen += font.getKerningValue(previous, glyph) * scale
    const offset = pen
    pen += (glyph.advanceWidth ?? 0) * scale + tracking * size
    return offset
  })

  const width = pen - tracking * size
  const start = x - { start: 0, middle: width / 2, end: width }[anchor]
  const outlines = glyphs.map((glyph, i) => glyph.getPath(start + offsets[i]!, y, size))
  return {
    d: outlines.map((outline) => outline.toPathData(1)).join(''),
    left: outlines[0]?.getBoundingBox().x1 ?? start,
    width,
  }
}

export const write = (text: string, options: TypeOptions) => path(type(text, options).d)

// Big letters carry some air before them. This puts their ink, and not that air, on the margin.
export function writeFlush(text: string, options: TypeOptions) {
  const { left } = type(text, options)
  return write(text, { ...options, x: 2 * options.x - left })
}
