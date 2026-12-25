import { mkdirSync, writeFileSync } from 'node:fs'
import { ROWS, writeReadme } from './readme.ts'
import { PALETTES } from './theme.ts'

const root = new URL('../', import.meta.url)

mkdirSync(new URL('assets/', root), { recursive: true })
for (const { name, draw } of ROWS.flat()) {
  for (const palette of PALETTES) {
    writeFileSync(new URL(`assets/${name}-${palette.mode}.svg`, root), draw(palette))
  }
}
writeFileSync(new URL('README.md', root), writeReadme())
