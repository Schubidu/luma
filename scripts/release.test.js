import test from 'node:test'
import assert from 'node:assert/strict'
import {candidate,decide,trusted} from './policy.js'
import {finalize} from './finalize.js'
const digest='ab'.repeat(64)
const sha='a'.repeat(40)
const artifact={name:'luma-0.1.1-'+digest+'-1',workflow_run:{id:5,head_sha:sha,head_branch:'main'}}
const metadata={versions:{'0.1.1':{dist:{integrity:'sha512-'+Buffer.from(digest,'hex').toString('base64')}}}}
const run={id:5,head_sha:sha,head_branch:'main',head_repository:{full_name:'Schubidu/luma'},
  path:'.github/workflows/release.yml',conclusion:'success',event:'push'}
test('bootstrap, OIDC stage, already published',()=>{
  assert.equal(decide('0.1.0','0.1.1',false,null),'bootstrap')
  assert.equal(decide('0.1.0','0.1.1',false,{versions:{}}),'stage')
  assert.equal(decide('0.1.0','0.1.1',false,metadata),'none')
})
test('no downgrade, incomplete release or prerelease',()=>{
  for(const [v,p] of [['0.1.0',false],['0.1.1',true],['0.1.2-rc',false]])
    assert.throws(()=>decide('0.1.0',v,p,null))
})
test('unpublished, expired or changed bytes cannot create a release',()=>{
  assert(!candidate(artifact,{versions:{}}))
  assert(!candidate({...artifact,expired:true},metadata))
  assert(!candidate({...artifact,name:artifact.name.replace(digest,'f'.repeat(128))},metadata))
})
test('only successful main releases with identical SHA',()=>{
  for(const diff of [{head_sha:'b'.repeat(40)},{event:'pull_request'},{path:'other'},{conclusion:'failure'},{head_repository:{}},{head_branch:'feature'}])
    assert(!trusted({...run,...diff},artifact))
})
test('finalize once from exact source, reject tag collision',async()=>{
  const created=[]
  let tag=null,exists=false
  async function fake(path,body){
    if(path.startsWith('actions/artifacts'))return {artifacts:[artifact,artifact]}
    if(path==='actions/runs/5')return run
    if(path==='git/ref/tags/v0.1.1')return tag
    if(path==='releases/tags/v0.1.1')return exists
    assert.equal(path,'releases')
    created.push(body)
    return {html_url:'fixture'}
  }
  await finalize(fake,metadata)
  assert.equal(created.length,1)
  assert.equal(created[0].target_commitish,sha)
  tag={object:{sha:'wrong'}}
  await assert.rejects(finalize(fake,metadata),/Tag conflict/)
  exists=true
  await finalize(fake,metadata)
  assert.equal(created.length,1)
})
