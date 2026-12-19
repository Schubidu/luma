# Luma

Framework-independent OKLCH color themes for light, dark and system modes. The package exports CSS custom properties, typed presets and a custom theme generator. No runtime dependencies.

## Install

The package targets the public npm registry. Once the first version is approved on npm, install it with `npm install @schubidu/luma`. To try it locally, run `npm pack` after setup and install the resulting tarball in a consumer project.

```js
import '@schubidu/luma/theme.css'
```

```html
<html lang="en" data-luma-preset="blue" data-luma-mode="system">
```

```css
body { background: var(--luma-background); color: var(--luma-text); }
main { background: var(--luma-surface); }
small { color: var(--luma-muted-text); }
button { background: var(--luma-accent); color: var(--luma-accent-text); }
button:hover { background: var(--luma-hover); }
:focus-visible { outline: 3px solid var(--luma-focus-ring); outline-offset: 3px; }
```

Set either attribute on a subtree to override the document default. The presets are blue (default), orange, green, violet and cyan. Modes are system (default), light and dark. Consumers control persistence. The stylesheet uses the luma cascade layer, color-scheme, light-dark() and OKLCH. There is no legacy fallback. Use accent as a fill and rule for decorative separators.

## Custom themes

Choose a preset or define a color in your application. Adding a product needs no package release. The generator returns data without changing the DOM.

```ts
import { createTheme, themes, variables, type Preset } from '@schubidu/luma'
const preset: Preset = 'blue'
const defaultAccent = themes[preset].dark.accent
const custom = createTheme({ hue: 205, chroma: 0.14 })
for (const [role, property] of Object.entries(variables)) {
  const key = role as keyof typeof variables
  document.documentElement.style.setProperty(property,
    `light-dark(${custom.light[key]}, ${custom.dark[key]})`)
}
```

Hue is in degrees from 0 up to but excluding 360. Chroma ranges from 0 to 0.4. Invalid values throw a RangeError. Use `format: 'hex'` for opaque sRGB output and map only the roles your application needs. Application-specific manifests and validation belong in the consumer.

The generator adjusts accent lightness for contrast against both surfaces and on hover. Hex output clips out-of-gamut channels. CSS may render differently on wide-gamut screens. Tests check sRGB values. Always review the actual interface separately.

## Development

Use Node.js 24 and npm.

```sh
npm ci --ignore-scripts
npm run check
```

The check rebuilds dist, tests both palettes for every preset, checks the TypeScript exports and installs the tarball offline in an isolated consumer. Open demo.html after building. Compare sign-in and client rows for each preset in light and dark modes. Tab through the controls and check focus visibility at narrow widths. The sample never requests credentials.

## Versioning

Run `npm run changeset` for consumer-visible changes. Commit the generated Markdown file in the same PR. Documentation-only changes can omit a changeset. After merges to main, Changesets maintains a single release PR. See [the release guide](RELEASE.md) for staging, npm approval and GitHub releases.
