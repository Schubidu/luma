import {selectArtifact,verify,stage} from './bootstrap.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,copyFileSync,mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'

test('only current successful release attempts on main qualify',()=>{
  const artifact={id:1,name:'luma-0.1.1-'+'a'.repeat(128)+'-2',
    workflow_run:{head_branch:'main',id:7,head_sha:'b'.repeat(40)}}
  const run={...artifact.workflow_run,conclusion:'success',path:'.github/workflows/release.yml',
    run_attempt:2,event:'push',head_repository:{full_name:'Schubidu/luma'}}
  const get=path=>path.startsWith('compare/')?{status:'identical'}:
    path.startsWith('actions/runs/')?run:{artifacts:[artifact]}
  assert.equal(selectArtifact('0.1.1',get).artifact.id,1)
  assert.throws(()=>selectArtifact('0.1.2',get))
  run.run_attempt=3
  assert.throws(()=>selectArtifact('0.1.1',get))
  run.run_attempt=2
  artifact.expired=true
  assert.throws(()=>selectArtifact('0.1.1',get))
})

test('check real package archive, reject mismatched version or altered digest',()=>{
  const dir=mkdtempSync(join(tmpdir(),'luma-test-'))
  try {
    const file=join(dir,'luma.tgz')
    mkdirSync(join(dir,'package'))
    const files=['package.json','README.md','dist/index.d.ts','dist/index.js','dist/theme.css']
    mkdirSync(join(dir,'package','dist'))
    for(const path of files)copyFileSync(path,join(dir,'package',path))
    const pack=()=>execFileSync('tar',['-czf',file,'-C',dir,...files.map(p=>'package/'+p)])
    pack()
    const hash=createHash('sha512').update(readFileSync(file)).digest('hex')
    const {version}=JSON.parse(readFileSync('package.json'))
    verify(file,version,hash)
    assert.throws(()=>verify(file,"wrong",hash))
    assert.throws(()=>verify(file,version,"0".repeat(128)),/Archive digest mismatch/)
    files.push('dist/customer.json')
    copyFileSync('package.json',join(dir,'package','dist/customer.json'))
    pack()
    assert.throws(()=>verify(file,version,createHash('sha512').update(readFileSync(file)).digest('hex')),/Unexpected npm/)
  } finally {rmSync(dir,{recursive:true,force:true})}
})

test('no upload without consent, correct account and fresh registry checks',async()=>{
  const calls=[]
  let account='wrong'
  const npm=(...args)=>{calls.push(args[0]);return account}
  await stage(npm,()=>null,()=>false)
  await assert.rejects(stage(npm,()=>({}),()=>true))
  assert.deepEqual(calls,[])
  await assert.rejects(stage(npm,()=>null,()=>true))
  assert.deepEqual(calls.splice(0),['login','whoami','logout'])
  account='schubidu'
  const responses=[null,{}]
  await assert.rejects(stage(npm,()=>responses.shift(),()=>true))
  assert.deepEqual(calls.splice(0),['login','whoami','logout'])
  await stage(npm,()=>null,()=>true)
  assert.deepEqual(calls,['login','whoami','stage','logout'])
})
