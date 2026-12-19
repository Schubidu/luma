import assert from 'node:assert/strict'

export function checkPackageFiles(paths) {
  const expected=['README.md','dist/index.d.ts','dist/index.js','dist/theme.css','package.json']
  assert.deepEqual([...paths].sort(),expected,'Unexpected npm package contents. Use a fresh release build.')
}
