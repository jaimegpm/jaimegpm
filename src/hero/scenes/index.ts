import type { Piece } from '../piece.ts'
import { browser } from './browser.ts'
import { chip } from './chip.ts'
import { desk } from './desk.ts'
import { eclipse } from './eclipse.ts'
import { servers } from './servers.ts'

export const SCENES: readonly (readonly Piece[])[] = [desk, browser, servers, chip, eclipse]
