// Lightness in percent, chroma, hue in degrees.
export const presets = {
  aletsaf: [261, .19], trackorbis: [49, .18], staysum: [158, .14],
  onceveil: [303, .17], ebike: [216, .12]
}

// OKLCH -> linear sRGB -> clipped 8-bit sRGB.
export function hex([L,C,H]) {
  const rad = H*Math.PI/180, a = C*Math.cos(rad), b = C*Math.sin(rad)
  const l = (L/100+.3963377774*a+.2158037573*b)**3
  const m = (L/100-.1055613458*a-.0638541728*b)**3
  const s = (L/100-.0894841775*a-1.291485548*b)**3
  const rgb = [
    4.0767416621*l-3.3077115913*m+.2309699292*s,
    -1.2684380046*l+2.6097574011*m-.3413193965*s,
    -.0041960863*l-.7034186147*m+1.707614701*s
  ]
  return '#'+rgb.map(x=>{
    const v = Math.max(0,Math.min(x,1))
    return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)).toString(16).padStart(2,'0')
  }).join('')
}
function luminance(value) {
  const [r,g,b] = value.slice(1).match(/../g).map(pair=>{
    const x = parseInt(pair,16)/255
    return x<=.04045?x/12.92:((x+.055)/1.055)**2.4
  })
  return .2126*r+.7152*g+.0722*b
}
export function contrast(a,b) {
  const x = luminance(a)+.05, y = luminance(b)+.05
  return Math.max(x,y)/Math.min(x,y)
}
export function palette([h,c], dark) {
  const p = dark ? {
    background:[16,.054,263], surface:[21,.053,263], text:[97,.01,263],
    mutedText:[79,.04,263], focusRing:[83,.12,215], danger:[77,.14,24],
    rule:[37,.05,263], water:[32,.12,263]
  } : {
    background:[95,.019,263], surface:[99,.004,263], text:[22,.05,263],
    mutedText:[43,.045,263], focusRing:[44,.2,263], danger:[47,.18,24],
    rule:[87,.024,263], water:[87,.07,263]
  }
  // Prefer the preview's brightness. Keep headroom after 8-bit rounding.
  const surfaces = [p.background,p.surface].map(hex)
  for(let L=dark?75:69;L>=35;L--) {
    const accent = [L,c,h], hover = [L+(dark?4:-4),c,h]
    const fills = [accent,hover].map(hex)
    if(!fills.every(fill=>surfaces.every(bg=>contrast(fill,bg)>=3.1))) continue
    for(const ink of [[13,.03,263],[100,0,0]]) {
      if(fills.every(fill=>contrast(fill,hex(ink))>=4.6))
        return {...p,accent,accentText:ink,hover}
    }
  }
  throw Error('No matching accent for hue '+h)
}
