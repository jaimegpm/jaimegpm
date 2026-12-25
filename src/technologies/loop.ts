import { technologies } from '../content.ts'
import { GEAR_SECONDS } from '../sections/prints.ts'

// Each turn of the gears belongs to one row, and the agents are the last one.
export const LOOP = GEAR_SECONDS * (technologies.groups.length + 1)
