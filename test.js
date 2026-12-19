import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hex,contrast,presets,palette} from './palette.js'
import {variables,themes} from '@schubidu/luma'
const css=readFileSync(new URL(import.meta.resolve('@schubidu/luma/theme.css')),'utf8')
test('reference colors and contrast',()=>{
  assert.equal(hex([0,0,0]),'#000000')
  assert.equal(hex([100,0,0]),'#ffffff')
  assert.equal(hex([62.7955,.25768,29.234]),'#ff0000')
  assert.equal(contrast('#ffffff','#000000'),21)
})
for(const [brand,preset] of Object.entries(presets)){
  const file=import.meta.resolve('@schubidu/luma/brands/'+brand+'.json')
  const manifest=JSON.parse(readFileSync(new URL(file),'utf8'))
  for(const mode of ['light','dark'])test(brand+' '+mode,()=>{
    const p=manifest.appearance[mode]
    assert.equal(manifest.contractVersion,1)
    assert.equal(manifest.appearance.mode,'system')
    assert.equal(Object.keys(p).length,8)
    const source=palette(preset,mode==='dark')
    for(const [role,value] of Object.entries(p))assert.equal(value,hex(source[role]))
    const hover=hex(source.hover)
    for(const bg of [p.surface,p.background]){
      for(const fg of [p.text,p.mutedText,p.danger,p.focusRing])assert.ok(contrast(fg,bg)>=4.5)
      for(const fg of [p.accent,hover])assert.ok(contrast(fg,bg)>=3)
    }
    for(const fill of [p.accent,hover])assert.ok(contrast(p.accentText,fill)>=4.5)
    const block=css.split('[data-luma-brand="'+brand+'"] {')[1].split('}')[0]
    for(const [key,name] of Object.entries(variables)){
      assert.ok(block.includes(name+': light-dark('+themes[brand].light[key]+', '+themes[brand].dark[key]+')'))
    }
  })
}
