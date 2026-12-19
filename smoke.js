import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const cwd = mkdtempSync(join(tmpdir(),'luma-'))
const npm = (...args) => execFileSync(process.execPath,[process.env.npm_execpath,...args],{cwd,encoding:'utf8'})
try {
  writeFileSync(join(cwd,'package.json'),'{"private":true,"type":"module"}')
  const [pack] = JSON.parse(npm('pack',process.cwd(),'--json','--ignore-scripts','--offline'))
  assert(pack.files.every(({path})=>path.startsWith('dist/')||['README.md','package.json','LICENSE'].includes(path)))
  npm('install','./'+pack.filename,'--ignore-scripts','--offline','--no-fund','--no-audit')
  writeFileSync(join(cwd,'consumer.js'),`
    import {themes} from '@schubidu/luma'
    import {readFileSync} from 'node:fs'
    import assert from 'node:assert/strict'
    const css = readFileSync(new URL(import.meta.resolve('@schubidu/luma/theme.css')),'utf8')
    for(const brand of Object.keys(themes)) {
      const {default:manifest}=await import('@schubidu/luma/brands/'+brand+'.json',{with:{type:'json'}})
      assert.equal(manifest.contractVersion,1)
      assert(css.includes(themes[brand].light.accent))
    }
  `)
  execFileSync(process.execPath,['consumer.js'],{cwd,stdio:'inherit'})
  if(process.env.LUMA_ARCHIVE) copyFileSync(join(cwd,pack.filename), process.env.LUMA_ARCHIVE)
  console.log('Offline consumer passed:',pack.filename,pack.integrity)
} finally {
  rmSync(cwd,{recursive:true,force:true})
}
