import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {variables,themes,createTheme} from '@schubidu/luma'
const css=readFileSync(new URL(import.meta.resolve('@schubidu/luma/theme.css')),'utf8')
function luminance(value){
  const [r,g,b]=value.slice(1).match(/../g).map(pair=>{
    const v=parseInt(pair,16)/255
    return v<=.04045?v/12.92:((v+.055)/1.055)**2.4
  })
  return .2126*r+.7152*g+.0722*b
}
function contrast(a,b){
  const x=luminance(a)+.05,y=luminance(b)+.05
  return Math.max(x,y)/Math.min(x,y)
}
test('validate generator inputs and sRGB references',()=>{
  for(const [hue,chroma] of [[-1,.1],[360,0],[1,NaN],[Infinity,0],[0,.41],[0,-1],['0',.1]])
    assert.throws(()=>createTheme({hue,chroma}),RangeError)
  assert.throws(()=>createTheme({hue:0,chroma:0,format:'url'}),RangeError)
  const theme=createTheme({hue:261,chroma:.19,format:'hex'})
  assert.equal(theme.light.accent,'#4183fa')
  assert.equal(theme.dark.accent,'#65aaff')
  assert.equal(contrast('#ffffff','#000000'),21)
})
const samples={blue:[261,.19],orange:[49,.18],green:[158,.14],violet:[303,.17],cyan:[216,.12]}
assert.deepEqual(Object.keys(themes),Object.keys(samples))
for(const [preset,[hue,chroma]] of Object.entries({...samples,custom:[205,.14],neutral:[0,0]})){
  const hex=createTheme({hue,chroma,format:'hex'})
  for(const mode of ['light','dark'])test(preset+' '+mode,()=>{
    const p=hex[mode]
    for(const color of Object.values(p))assert.match(color,/^#[a-f0-9]{6}$/)
    for(const bg of [p.surface,p.background]){
      for(const fg of [p.text,p.mutedText,p.danger,p.focusRing])assert.ok(contrast(fg,bg)>=4.5)
      for(const fg of [p.accent,p.hover])assert.ok(contrast(fg,bg)>=3)
    }
    for(const fill of [p.accent,p.hover])assert.ok(contrast(p.accentText,fill)>=4.5)
    if(!Object.hasOwn(samples,preset))return
    assert.deepEqual(themes[preset][mode],createTheme({hue,chroma})[mode])
    const block=css.split('[data-luma-preset="'+preset+'"] {')[1].split('}')[0]
    for(const [key,name] of Object.entries(variables)){
      assert.ok(block.includes(name+': light-dark('+themes[preset].light[key]+', '+themes[preset].dark[key]+')'))
    }
  })
}
