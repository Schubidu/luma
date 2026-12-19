import {candidate, registry, trusted} from './policy.js'
import assert from 'node:assert/strict'

async function api(path,body,optional=false){
  const response=await fetch('https://api.github.com/repos/Schubidu/luma/'+path,{
    headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'},
    method:body?'POST':'GET',body:JSON.stringify(body),signal:AbortSignal.timeout(20000)
  })
  if(optional && response.status===404)return null
  assert(response.ok,path+' HTTP '+response.status)
  return response.json()
}
export async function finalize(request,metadata){
  if(!metadata)return
  const seen=new Set()
  for(let page=1;;page++){
    const {artifacts}=await request('actions/artifacts?per_page=100&page='+page)
    for(const artifact of artifacts){
      const item=candidate(artifact,metadata)
      if(!item||seen.has(item.tag))continue
      const {tag,version,integrity}=item
      if(await request('releases/tags/'+tag,undefined,true)){
        seen.add(tag)
        continue
      }
      const run=await request('actions/runs/'+artifact.workflow_run.id)
      if(!trusted(run,artifact))continue
      const existing=await request('git/ref/tags/'+tag,undefined,true)
      if(existing)assert.equal(existing.object.sha,run.head_sha,'Tag conflict: '+tag)
      const release=await request('releases',{
        tag_name:tag,target_commitish:run.head_sha,name:'Luma '+tag,
        body:'[@schubidu/luma@'+version+'](https://www.npmjs.com/package/@schubidu/luma/v/'+version+')\n\n'+integrity,
        generate_release_notes:true,make_latest:'legacy'
      })
      console.log(release.html_url)
      seen.add(tag)
    }
    if(artifacts.length<100)break
  }
}
if(import.meta.main)await finalize(api,await registry())
