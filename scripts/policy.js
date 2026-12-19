import assert from 'node:assert/strict'

export function parse(version){
  assert.match(version,/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
  const parts=version.split('.').map(Number)
  assert(parts.every(Number.isSafeInteger))
  return parts
}
export function decide(oldVersion,version,pending,metadata){
  const old=parse(oldVersion)
  assert(parse(version).map((v,i)=>v-old[i]).find(Boolean)>0,'Expected stable version increase')
  assert(!pending,'Resolve outstanding changesets before releasing')
  if(metadata===null)return 'bootstrap'
  if(Object.hasOwn(metadata.versions,version))return 'none'
  return 'stage'
}
export async function registry(){
  const res=await fetch('https://registry.npmjs.org/@schubidu%2fluma',{signal:AbortSignal.timeout(20000)})
  if(res.status===404)return null
  assert(res.ok,'npm HTTP '+res.status)
  const data=await res.json()
  assert.equal(data.name,'@schubidu/luma')
  assert(data.versions)
  return data
}

export function candidate(artifact,metadata){
  const match=/^luma-(\d+\.\d+\.\d+)-([a-f0-9]{128})-\d+$/.exec(artifact.name)
  if(!match||artifact.expired||artifact.workflow_run?.head_branch!=='main')return
  const [,version,hex]=match
  const published=metadata?.versions[version]
  if(!published)return
  const integrity='sha512-'+Buffer.from(hex,'hex').toString('base64')
  if(published.dist?.integrity!==integrity)return
  return {version,integrity,tag:'v'+version}
}
export function trusted(run,artifact){
  return run.path==='.github/workflows/release.yml' &&
    run.head_repository?.full_name==='Schubidu/luma' &&
    run.head_branch==='main' && run.conclusion==='success' &&
    ['push','workflow_dispatch'].includes(run.event) &&
    run.id===artifact.workflow_run.id && /^[a-f0-9]{40}$/.test(run.head_sha) &&
    run.head_sha===artifact.workflow_run.head_sha
}
