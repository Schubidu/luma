import {checkPackageFiles} from './scripts/package-files.js'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const cwd = mkdtempSync(join(tmpdir(),'luma-'))
const npm = (...args) => execFileSync(process.execPath,[process.env.npm_execpath,...args],{cwd,encoding:'utf8'})
try {
  writeFileSync(join(cwd,'package.json'),'{"private":true,"type":"module"}')
  const [pack] = JSON.parse(npm('pack',process.cwd(),'--json','--ignore-scripts','--offline'))
  checkPackageFiles(pack.files.map(f=>f.path))
  npm('install','./'+pack.filename,'--ignore-scripts','--offline','--no-fund','--no-audit')
  writeFileSync(join(cwd,'consumer.js'),`
    import {themes,createTheme} from '@schubidu/luma'
    import {readFileSync} from 'node:fs'
    import assert from 'node:assert/strict'
    const css = readFileSync(new URL(import.meta.resolve('@schubidu/luma/theme.css')),'utf8')
    assert.match(createTheme({hue:180,chroma:0.1,format:'hex'}).dark.accent,/^#[a-f0-9]{6}$/)
    for(const preset of Object.values(themes)) {
      assert(css.includes(preset.light.accent))
      assert(css.includes(preset.dark.accent))
    }
    await assert.rejects(import('@schubidu/luma/brands/example.json'),{code:'ERR_PACKAGE_PATH_NOT_EXPORTED'})
  `)
  execFileSync(process.execPath,['consumer.js'],{cwd,stdio:'inherit'})
  if(process.env.LUMA_ARCHIVE) copyFileSync(join(cwd,pack.filename), process.env.LUMA_ARCHIVE)
  console.log('Offline consumer passed:',pack.filename,pack.integrity)
} finally {
  rmSync(cwd,{recursive:true,force:true})
}
