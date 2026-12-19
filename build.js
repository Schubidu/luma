import {copyFileSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {themes,variables} from './palette.js'

rmSync('dist',{recursive:true,force:true})
mkdirSync('dist')
copyFileSync('palette.js','dist/index.js')
let css=`@layer luma {
  :root, [data-luma-mode="system"] { color-scheme: light dark; }
  [data-luma-mode="light"] { color-scheme: light; }
  [data-luma-mode="dark"] { color-scheme: dark; }
`
for(const [preset,{light,dark}] of Object.entries(themes)){
  css+='  '+(preset==='blue'?':root, ':'')+'[data-luma-preset="'+preset+'"] {\n'
  for(const [key,name] of Object.entries(variables)){
    css+='    '+name+': light-dark('+light[key]+', '+dark[key]+');\n'
  }
  css+='  }\n'
}
css+=`  @media (prefers-contrast: more) {
    :root, [data-luma-preset] {
      --luma-muted-text: var(--luma-text);
      --luma-rule: var(--luma-text);
    }
  }
}
`
writeFileSync('dist/theme.css',css)
writeFileSync('dist/index.d.ts',`export declare const variables: ${JSON.stringify(variables,null,2)};
export type Token = keyof typeof variables;
export type Preset = ${Object.keys(themes).map(x=>JSON.stringify(x)).join(' | ')};
export type Mode = 'light' | 'dark' | 'system';
export type Theme = Record<Exclude<Mode,'system'>, Record<Token, string>>;
export type ThemeOptions = { hue: number; chroma: number; format?: 'oklch' | 'hex' };
export declare function createTheme(options: ThemeOptions): Theme;
export declare const themes: Record<Preset, Theme>;
`)
