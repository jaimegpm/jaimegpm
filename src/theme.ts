export type Ink = 'c' | 'm' | 'y'

// The inks that print a mark. The three together make black, or white on the dark sheets.
export type Inks = Ink | 'cm' | 'cy' | 'my' | 'cmy'

export interface Palette extends Record<Ink | 'paper' | 'key', string> {
  mode: 'light' | 'dark'
  blend: 'multiply' | 'screen'
}

export const INKS: readonly Ink[] = ['c', 'm', 'y']

// The pictures have no background of their own, so the paper is the page of GitHub in each theme.
export const PALETTES: readonly Palette[] = [
  { mode: 'light', c: '#18a0f5', m: '#ff3378', y: '#ffd23b', paper: '#ffffff', key: '#17161c', blend: 'multiply' },
  { mode: 'dark', c: '#3366ff', m: '#22dd5f', y: '#ff5f24', paper: '#0d1117', key: '#ffffff', blend: 'screen' },
]
