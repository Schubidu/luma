# Luma

Use Node 24 and npm. Read the current issue, main and relevant repository files before editing.
Run `npm ci --ignore-scripts` and `npm run check`. Review the diff against the current base and record verification against the actual head SHA in the PR. Repeat after any changes.

- Edit palette.js and build.js, never generated dist files. Keep runtime dependencies empty.
- Check every preset in light and dark. For visible changes, compare a focused sign-in and a dense list, including keyboard focus. Avoid decorative glow, template card grids and color-only states.
- Keep BrandBuilder-specific output separate from CSS. Check changes to that contract with the optional validator described in README.
- Include a changeset for consumer-visible changes. Do not publish packages from PR jobs.

Engineering baseline: Schubidu/engineering-standards v0.1 draft. The local verification workflow is read-only and advisory. Changes to checks, dependencies or workflows need independent review against main. A passing PR job alone does not authorize publishing.
