import {execFileSync} from 'node:child_process'
import {appendFileSync,readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {parse, decide, registry} from './policy.js'

const git=(...args)=>execFileSync('git',args,{encoding:'utf8'})
const pkg=JSON.parse(readFileSync('package.json'))
const {version}=pkg
assert.equal(pkg.name,'@schubidu/luma')
assert(!pkg.private)
parse(version)
const pending=readdirSync('.changeset').some(f=>f.endsWith('.md')&&f!=='README.md')
const previous=git("ls-tree","--name-only","HEAD^1","--","package.json").trim()
  ?JSON.parse(git("show","HEAD^1:package.json")).version:version
let action='none'
if(version!==previous){
  assert(readFileSync('CHANGELOG.md','utf8').split('\n').includes('## '+version))
  const removed=git('diff','--diff-filter=D','--name-only','HEAD^1','HEAD','--','.changeset')
  assert(/^\.changeset\/(?!README\.)[^/\n]+\.md$/m.test(removed),'Expected consumed changeset')
  action=decide(previous,version,pending,await registry())
}else if(pending) action='version'
const summary={bootstrap:'Download the artifact, verify SHA-512 and stage once as schubidu. See RELEASE.md.',
  stage:'Review Staged Packages on npm after the stage job succeeds.',
  none:'No pending release.',version:'Create or update the version PR.'}
appendFileSync(process.env.GITHUB_STEP_SUMMARY,version+' — '+summary[action]+'\n\n')
appendFileSync(process.env.GITHUB_OUTPUT,'action='+action+'\nversion='+version+'\n')
