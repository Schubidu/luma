# Luma

Framework-independent OKLCH color themes for light, dark and system modes. The package exports CSS custom properties, typed JavaScript data and Aletsaf BrandBuilder v1 palettes. No runtime dependencies.

## Install

The package targets the public npm registry. Once the first version is approved on npm, install it with `npm install @schubidu/luma`. To try it locally, run `npm pack` after setup and install the resulting tarball in a consumer project.

```js
import '@schubidu/luma/theme.css'
```

```html
<html lang="en" data-luma-brand="aletsaf" data-luma-mode="system">
```

```css
body { background: var(--luma-background); color: var(--luma-text); }
main { background: var(--luma-surface); }
small { color: var(--luma-muted-text); }
button { background: var(--luma-accent); color: var(--luma-accent-text); }
button:hover { background: var(--luma-hover); }
:focus-visible { outline: 3px solid var(--luma-focus-ring); outline-offset: 3px; }
```

Set either attribute on a subtree to override the document default. Available brands are aletsaf (default), trackorbis, staysum, onceveil and ebike. Modes are system (default), light and dark. Consumers control persistence. The stylesheet uses the luma cascade layer, color-scheme, light-dark() and OKLCH. There is no legacy fallback. Use accent as a fill and rule for decorative separators.

```ts
import { themes, variables, type Brand } from '@schubidu/luma'
const brand: Brand = 'aletsaf'
const name = variables.accentText
const value = themes[brand].dark.accent
```

## Aletsaf integration

```js
import brand from '@schubidu/luma/brands/aletsaf.json' with { type: 'json' }
const draft = { ...existingManifest, appearance: brand.appearance }
```

The generated JSON includes contractVersion and appearance. Merge only appearance into an existing v1 manifest to keep its copy, typography, assets and layout. Preserve the existing mode if required. Validate the draft in Aletsaf before activation.

The build converts eight roles to opaque sRGB hex, clipping out-of-gamut channels. CSS may render differently on wide-gamut screens. The generator adjusts accent lightness for contrast against both surfaces and on hover. The tests check sRGB values. Always review the actual interface separately.

## Development

Use Node.js 24 and npm.

```sh
npm ci --ignore-scripts
npm run check
```

The check rebuilds dist, tests both palettes for every brand, checks the TypeScript exports and installs the tarball offline in an isolated consumer. Open demo.html after building. Compare sign-in and client rows for each preset in light and dark modes. Tab through the controls and check focus visibility at narrow widths. The sample never requests credentials.

To check the exported manifests against a trusted Aletsaf checkout, run the following optional command. The external validator is not distributed with Luma.

```sh
node --experimental-transform-types verify-aletsaf.js ../aletsaf/src/brand/contract.ts
```

## Versioning

Run `npm run changeset` for consumer-visible changes. Commit the generated Markdown file in the same PR. Documentation-only changes can omit a changeset. Run `npm run version-packages` on a release branch to update the version, lockfile and changelog, then check the diff and run `npm run check`. Versioning does not upload anything to npm.
