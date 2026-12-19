import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {deepEqual, equal} from 'node:assert/strict'
import {themes} from '@schubidu/luma'
const {validateBrandManifest,BRAND_CONTRACT_VERSION}=await import(pathToFileURL(process.argv[2]).href)
equal(BRAND_CONTRACT_VERSION,1)
for(const brand of Object.keys(themes)){
  const input=JSON.parse(readFileSync('dist/brands/'+brand+'.json','utf8'))
  const result=validateBrandManifest(input)
  deepEqual(result.appearance,input.appearance)
  console.log(brand,'OK')
}
