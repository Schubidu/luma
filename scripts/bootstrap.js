import {checkPackageFiles} from './package-files.js'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createInterface} from 'node:readline/promises'
import {parse,registry,trusted} from './policy.js'

const repo='Schubidu/luma'
const name='@schubidu/luma'
const owner='schubidu'
const registryUrl='https://registry.npmjs.org/'
const api=path=>JSON.parse(execFileSync('gh',['api','repos/'+repo+'/'+path],{maxBuffer:8*1024*1024}))

export function selectArtifact(version,get){
  parse(version)
  const {artifacts}=get('actions/artifacts?per_page=100')
  for(const artifact of artifacts){
    const ref=artifact.workflow_run
    if(artifact.expired||ref?.head_branch!=='main'||!Number.isSafeInteger(ref.id))continue
    const match=/^luma-(\d+\.\d+\.\d+)-([a-f0-9]{128})-(\d+)$/.exec(artifact.name)
    if(!match||match[1]!==version)continue
    const run=get('actions/runs/'+ref.id)
    if(!trusted(run,artifact)||String(run.run_attempt)!==match[3])continue
    if(!['identical','ahead'].includes(get('compare/'+run.head_sha+'...main').status))continue
    return {artifact,run,digest:match[2]}
  }
  throw Error('No matching successful main release artifact. Check release.yml and artifact retention.')
}

export function verify(file,version,digest){
  assert.equal(createHash('sha512').update(readFileSync(file)).digest('hex'),digest,'Archive digest mismatch')
  const files=execFileSync('tar',['-tzf',file],{encoding:'utf8'}).trimEnd().split('\n')
  assert(files.every(path=>path.startsWith('package/')))
  checkPackageFiles(files.map(path=>path.slice('package/'.length)))
  const manifest=JSON.parse(execFileSync('tar',['-xOzf',file,'package/package.json']))
  assert.equal(manifest.name,name)
  assert.equal(manifest.version,version)
  assert.equal(manifest.publishConfig?.registry,registryUrl)
  assert.equal(manifest.publishConfig.access,'public')
  assert(!manifest.private)
}

export async function stage(npm,lookup,confirm){
  assert.equal(await lookup(),null,'Package or staging placeholder already exists. Check npm first.')
  if(!await confirm())return
  npm('login','--auth-type=web','--browser=false')
  try {
    assert.equal(npm('whoami'),owner,'Wrong npm account. Expected schubidu.')
    assert.equal(await lookup(),null,'The package now exists. Stopping.')
    npm('stage','publish','./luma.tgz','--access=public','--ignore-scripts')
    console.log('Review Staged Packages on npmjs.com and approve with 2FA or reject.')
  } finally {
    npm('logout')
  }
}

async function main(){
  assert(process.stdin.isTTY&&!process.env.CI,'Use an interactive terminal on a trusted main checkout.')
  const cwd=mkdtempSync(join(tmpdir(),'luma-bootstrap-'))
  try {
    const env={PATH:process.env.PATH,HOME:cwd,NPM_CONFIG_USERCONFIG:join(cwd,'.npmrc'),
      NPM_CONFIG_GLOBALCONFIG:join(cwd,'global.npmrc'),NPM_CONFIG_REGISTRY:registryUrl}
    const npm=(...args)=>execFileSync('npm',args,{cwd,env,encoding:'utf8',
      stdio:['whoami','--version'].includes(args[0])?'pipe':'inherit'})?.trim()
    const [major,minor]=parse(npm('--version'))
    assert(major>11||major===11&&minor>=15,'Use npm 11.15+')
    const {version}=JSON.parse(readFileSync('package.json'))
    assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
      api('commits/main').sha,'Open a fresh Codespace on the latest main commit.')
    const {run,artifact,digest}=selectArtifact(version,api)
    assert(Number.isSafeInteger(artifact.id))
    const archive=join(cwd,'artifact.zip')
    writeFileSync(archive,execFileSync('gh',['api','repos/'+repo+'/actions/artifacts/'+artifact.id+'/zip'],
      {maxBuffer:8*1024*1024}))
    const file=join(cwd,'luma.tgz')
    writeFileSync(file,execFileSync('unzip',['-p',archive,'luma.tgz'],{maxBuffer:8*1024*1024}))
    verify(file,version,digest)
    console.log('https://github.com/'+repo+'/actions/runs/'+run.id,'\nCommit:',run.head_sha,'\nSHA-512:',digest)
    execFileSync('tar',['-tzf',file],{stdio:'inherit'})
    await stage(npm,registry,async()=>{
      const rl=createInterface({input:process.stdin,output:process.stdout})
      try {
        const answer=await rl.question('Stage '+name+'@'+version+' and create a public npm placeholder? Type stage to continue: ')
        return answer.trim()==='stage'
      } finally {rl.close()}
    })
  } finally {
    rmSync(cwd,{recursive:true,force:true})
  }
}
if(import.meta.main)await main()
