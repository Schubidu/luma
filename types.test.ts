import { themes, variables, type Preset, type Mode, type Token } from '@schubidu/luma'
const preset: Preset = 'blue'
const mode: Mode = 'dark'
const token: Token = 'accentText'
const name: '--luma-accent-text' = variables[token]
const value: string = themes[preset][mode][token]
// @ts-expect-error System resolves to one of the two palettes.
themes.blue.system
// @ts-expect-error Unknown token names are not accepted.
variables.unknown
import { createTheme, type Theme } from '@schubidu/luma'
const custom: Theme = createTheme({ hue: 123, chroma: 0.14, format: 'hex' })
// @ts-expect-error No arbitrary color syntax.
createTheme({ hue: 20, chroma: 0.1, format: 'url' })
