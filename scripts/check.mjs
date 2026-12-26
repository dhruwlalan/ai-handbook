// Check the committed output without changing it or making network requests.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,existsSync,statSync} from 'node:fs'
import {dirname,join,normalize} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=file=>readFileSync(file,'utf8')
const json=file=>JSON.parse(read('content/'+file+'.json'))
const chapters=json('chapters'), db=json('tools'), sources=json('sources')
const ids=chapters.flatMap(ch=>ch.lessons)
const tools=db.categories.flatMap(g=>g.tools)
const unique=(items,type)=>assert.equal(new Set(items).size,items.length,'Duplicate '+type)
const matches=(s,pattern)=>[...s.matchAll(pattern)].map(x=>x[1])
unique(ids,'lesson ID')
unique(tools.map(t=>t.id),'tool ID')
unique(tools.map(t=>t.url.toLowerCase()),'tool URL')
for(const id of db.picks)assert.ok(tools.some(t=>t.id===id),'Unknown pick '+id)
for(const s of Object.values(sources))assert.equal(new URL(s.url).protocol,'https:')
const html=new Map()
for(const file of readdirSync('docs',{recursive:true}).filter(name=>name.endsWith('.html'))){
  const raw=read('docs/'+file)
  const anchors=matches(raw,/\sid="([^"]+)"/g)
  unique(anchors,'anchor in '+file)
  html.set(normalize(file),{raw,anchors})
  assert.equal((raw.match(/<h1>/g)||[]).length,1,file+' must have a single page title')
  assert.match(raw,/<meta name="viewport"/)
  assert.doesNotMatch(raw,/path d="undefined"|<iframe|<object|<embed|\bfile:\/\/|[.]pdf["#?]/i)
}
let links=0
function check(file,href) {
  if(href.startsWith('https://')){new URL(href);return}
  assert(!href.startsWith('/')&&!href.includes(':'),'Use a relative link in '+file+' for '+href)
  const [name,anchor]=href.split('#')
  const target=name?join(dirname(file),name):file
  assert(!target.startsWith('..')&&existsSync(join('docs',target)),file+' links to missing '+href)
  if(anchor)assert(html.get(target)?.anchors.includes(anchor),file+' links to missing fragment '+href)
  links++
}
for(const [file,{raw}] of html){
  for(const link of matches(raw,/\s(?:href|src)="([^"]+)"/g))check(file,link)
}
const css=read('docs/assets/style.css')
for(const file of matches(css,/url\(([^)]+)\)/g))check('assets/style.css',file)
assert.equal(css.split('{').length,css.split('}').length)
assert.equal(html.size,ids.length+6,'Unexpected page count. Check for stale docs/lessons pages.')
const index=JSON.parse(read('docs/assets/index-data.js').trim().replace('window.handbookIndex = ','').slice(0,-1))
unique(index.map(item=>item.path),'search path')
for(const r of index)check('index.html',r.path)
for(const t of tools){
  assert(Object.hasOwn(db.legend,t.route),'Unknown route '+t.route)
  assert.equal(new URL(t.url).hostname,'github.com')
  assert(html.get('toolbox.html').raw.includes('href="'+t.url+'"'),'Missing '+t.title)
  assert(index.some(x=>x.path==='toolbox.html#tool-'+t.id&&x.name===t.title),'Missing tool in index')
}
for(const id of ids){
  const md=read('content/lessons/'+id+'.md')
  const page=html.get(join('lessons',id.toLowerCase()+'.html'))
  assert.ok(page,'Missing '+id)
  for(const ref of md.match(/<!-- sources (.+) -->/)[1].split(' ')){
    assert(page.raw.includes(sources[ref].url),'Missing '+ref+' in '+id)
  }
  assert.equal((page.raw.match(/<pre /g)||[]).length,(md.match(/^~~~[a-z]+/gm)||[]).length)
}
assert(statSync('docs/downloads/daybook-practice-kit.zip').size>1000)
assert(existsSync('docs/.nojekyll'))
console.log(`Checked ${html.size} HTML pages, ${links} local references, ${index.length} search entries and ${tools.length} GitHub projects.`)
