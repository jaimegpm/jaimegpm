import * as content from './content.ts'
import type { Project } from './content.ts'
import { drawEclipseCode } from './sections/eclipsecode.ts'
import { drawHero } from './sections/hero.ts'
import { drawPortfolio } from './sections/portfolio.ts'
import { drawBusTool, drawMoreProjects, drawProjectsHeader, drawReshadeDBD } from './sections/projects.ts'
import { drawRepositories } from './sections/repositories.ts'
import { drawTechnologies } from './sections/technologies.ts'
import type { Palette } from './theme.ts'

const ASSETS = 'https://raw.githubusercontent.com/jaimegpm/jaimegpm/main/assets'

export interface Picture {
  name: string
  alt: string
  href?: string
  draw: (palette: Palette) => string
}

const { hero, portfolio, technologies, eclipseCode, projects, privateProjects, repositories } = content

const describe = ({ name, stack }: Project) => `${stack ? `${name}: ${stack}` : name}.`

function describeEclipseCode() {
  const { title, subtitle, text, features, stack } = eclipseCode
  return `${title}, ${subtitle}. ${text} ${features.join('. ')}. ${stack}.`
}

function describeTechnologies() {
  const groups = technologies.groups.map(({ label, names }) => `${label.join(' ')}: ${names.join(', ')}.`)
  return `${technologies.title}. ${groups.join(' ')} ${technologies.agentic.label.join(' ')}, ${technologies.agentic.since.toLowerCase()}.`
}

function describeMoreProjects() {
  const { barber, optimizer, backup, cord } = projects
  const open = [barber, optimizer, backup, cord].map(describe)
  return `${open.join(' ')} ${privateProjects.title}: ${privateProjects.list.map(describe).join(' ')}`
}

// The README from top to bottom. The pictures of a row share its width.
export const ROWS: readonly (readonly Picture[])[] = [
  [{ name: 'hero', alt: `${hero.greeting} ${hero.name}. ${hero.role}.`, draw: drawHero }],
  [{ name: 'portfolio', alt: `${portfolio.title}: ${portfolio.address}`, href: portfolio.href, draw: drawPortfolio }],
  [{ name: 'technologies', alt: describeTechnologies(), draw: drawTechnologies }],
  [{ name: 'eclipsecode', alt: describeEclipseCode(), draw: drawEclipseCode }],
  [{ name: 'projects', alt: projects.title, draw: drawProjectsHeader }],
  [
    { name: 'reshade-dbd', alt: describe(projects.reshadeDBD), href: projects.reshadeDBD.href, draw: drawReshadeDBD },
    { name: 'bus-tool', alt: describe(projects.busTool), href: projects.busTool.href, draw: drawBusTool },
  ],
  [{ name: 'more-projects', alt: describeMoreProjects(), draw: drawMoreProjects }],
  [{ name: 'repositories', alt: repositories.title, href: repositories.href, draw: drawRepositories }],
]

function writePicture({ name, alt, href }: Picture, width: number) {
  const picture = [
    '<picture>',
    `<source media="(prefers-color-scheme: dark)" srcset="${ASSETS}/${name}-dark.svg">`,
    `<img src="${ASSETS}/${name}-light.svg" width="${width}%" align="top" alt="${alt}">`,
    '</picture>',
  ].join('')
  return href ? `<a href="${href}">${picture}</a>` : picture
}

// Any space between two pictures of a row would push the second one down, so a row is a single line.
export function writeReadme() {
  const rows = ROWS.map((row) => row.map((picture) => writePicture(picture, 100 / row.length)).join(''))
  return `<p>\n${rows.join('\n')}\n</p>\n`
}
