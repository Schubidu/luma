import {mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {presets,hex,palette} from './palette.js'
rmSync('dist',{recursive:true,force:true})
mkdirSync('dist/brands',{recursive:true})
const write=(name,body)=>writeFileSync('dist/'+name,body+'\n')
const roles=['background','surface','text','mutedText','accent','accentText','danger','focusRing']
const map=(obj,fn)=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,fn(v,k)]))
const cssValue=([l,c,h])=>'oklch('+l+'% '+c+' '+h+')'
const cssName=k=>'--luma-'+k.replace(/[A-Z]/g,x=>'-'+x.toLowerCase())
const tokens={}
let css=`@layer luma {
  :root, [data-luma-mode="system"] { color-scheme: light dark; }
  [data-luma-mode="light"] { color-scheme: light; }
  [data-luma-mode="dark"] { color-scheme: dark; }
`
for(const [brand,preset] of Object.entries(presets)){
  const modes={light:palette(preset,false),dark:palette(preset,true)}
  tokens[brand]=map(modes,p=>map(p,cssValue))
  const appearance=map(modes,p=>Object.fromEntries(roles.map(k=>[k,hex(p[k])])))
  write('brands/'+brand+'.json',JSON.stringify({contractVersion:1,appearance:{mode:'system',...appearance}},null,2))
  css+='  '+(brand==='aletsaf'?':root, ':'')+'[data-luma-brand="'+brand+'"] {\n'
  for(const key of Object.keys(modes.light)){
    const {light,dark}=tokens[brand]
    css+='    '+cssName(key)+': light-dark('+light[key]+', '+dark[key]+');\n'
  }
  css+='  }\n'
}
css+=`  @media (prefers-contrast: more) {
    :root, [data-luma-brand] {
      --luma-muted-text: var(--luma-text);
      --luma-rule: var(--luma-text);
    }
  }
}`
write('theme.css',css)
const names=map(tokens.aletsaf.light,(_,k)=>cssName(k))
write('index.js','export const variables = '+JSON.stringify(names,null,2)+';\nexport const themes = '+JSON.stringify(tokens,null,2)+';')
write('index.d.ts',`export declare const variables: ${JSON.stringify(names,null,2)};
export type Token = keyof typeof variables;
export type Brand = ${Object.keys(tokens).map(x=>JSON.stringify(x)).join(' | ')};
export type Mode = 'light' | 'dark' | 'system';
export declare const themes: Record<Brand, Record<Exclude<Mode,'system'>, Record<Token, string>>>;`)
