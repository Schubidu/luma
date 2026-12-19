import { themes, variables, type Brand, type Mode, type Token } from '@schubidu/luma'
const brand: Brand = 'aletsaf'
const mode: Mode = 'dark'
const token: Token = 'accentText'
const name: '--luma-accent-text' = variables[token]
const value: string = themes[brand][mode][token]
// @ts-expect-error System resolves to one of the two palettes.
themes.aletsaf.system
// @ts-expect-error Unknown token names are not accepted.
variables.unknown
