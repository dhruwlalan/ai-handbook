import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {layout,icon,esc,inline,slug,num,copyButton,snippet,cap,download,sideLink} from './ui.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=path=>readFileSync('content/'+path,'utf8').trim()
const json=path=>JSON.parse(read(path+'.json'))
const save=(path,html)=>writeFileSync('docs/'+path,html+'\n')
mkdirSync('docs/lessons',{recursive:true})
const chapters=json('chapters'), sources=json('sources'), db=json('tools')
const tools=db.categories.flatMap(g=>g.tools)
const prompts=[],lessons=[],index=[]
const titleMap={
 '07':['Trace a button through the lab'],
 '08':['Restore keyboard focus','Plan a full-stack change'],
 '14':['Ask a specialist to inspect the API'],
 '20':['Review Vue 3 reactivity'],
 '25':['Compress a debugging session'],
 '26':['Resume work from a handoff'],
 '30':['Test out-of-order responses'],
 '32':['Plan a Prisma migration'],
 '33':['Isolate a bug before editing'],
 '35':['Review a change before release'],
 '36':['Reproduce the midnight bug'],
 '37':['Fix the boundary without changing tests'],
 '38':['Review the fix with a second agent']
}
const lessonURL=(id)=>'lessons/'+id.toLowerCase()+'.html'
const toolURL=t=>'toolbox.html#tool-'+t.id
const toolName=t=>t.url.split('github.com/')[1].split('/').slice(0,2).join('/')
const kitLink='downloads/daybook-practice-kit.zip'
const promptCard=(p,library=false)=>`<div id="${p.key}" class="prompt${library?' library-card':''}">
  <div class="ptop">${library?`<a href="${p.url}">Lesson ${p.id} ${icon('external',14)}</a>`:`<span>${icon('prompt',16)} Prompt</span>`}${copyButton}</div>
  ${library?`<h2>${esc(p.title)}</h2>`:''}<blockquote data-copy>${esc(p.text)}</blockquote>
</div>`

// The limited Markdown dialect keeps commands verbatim and escapes embedded HTML.
function parseLesson(id,chapter){
  const rows=read('lessons/'+id+'.md').split(/\r?\n/)
  const title=rows[0].slice(2), refs=rows[2].match(/^<!-- sources (.+) -->$/)[1].split(' ')
  const lead=rows[4], url=lessonURL(id)
  const html=[]
  let heading=title, pi=0, cursor=5, answer=false
  while(cursor<rows.length){
    const line=rows[cursor++]
    if(!line)continue
    if(line.startsWith('~~~')){
      const lines=[]
      while(cursor<rows.length&&rows[cursor]!=='~~~')lines.push(rows[cursor++])
      if(cursor===rows.length)throw new Error('Unclosed snippet in '+id)
      cursor++
      html.push(snippet(lines.join('\n'),line.slice(3)))
    }else if(line.startsWith('|')){
      const table=[line]
      while(rows[cursor]?.startsWith('|'))table.push(rows[cursor++])
      const cells=(r,tag)=>'<tr>'+r.slice(1,-1).split('|').map((x,i)=>`<${tag}${tag==='th'?' scope="col"':''}>${inline(x.trim())}</${tag}>`).join('')+'</tr>'
      html.push(`<div class="table-wrap" tabindex="0"><table><thead>${cells(table[0],'th')}</thead><tbody>${table.slice(2).map(r=>cells(r,'td')).join('')}</tbody></table></div>`)
    }else if(line.startsWith('> [!TIP] ')){
      html.push(`<aside class="tip"><h3>${icon('bulb')} ${esc(line.slice(9))}</h3><p>${inline(rows[cursor++].slice(2))}</p></aside>`)
    }else if(line.startsWith('> ')){
      const p={title:titleMap[id]?.[pi]||heading,key:'prompt-'+id+'-'+(++pi),text:line.slice(2),id,url}
      html.push(promptCard(p));prompts.push(p)
    }else if(line.startsWith('## ')){
      heading=line.slice(3)
      if(id==='37'&&heading==='Answer and rationale'){
        answer=true
        html.push('<details class="answer"><summary>Reveal the answer and rationale</summary>')
      }else html.push(`<h2 id="${slug(heading)}">${esc(heading)}</h2>`)
    }else html.push('<p>'+inline(line)+'</p>')
  }
  if(answer)html.push('</details>')
  const text=rows.slice(4).join(' ').replace(/[\s|#~*>`]+/g,' ')
  return {id,url,title,refs,lead,html:html.join('\n'),chapter,text,mins:Math.max(1, Math.ceil(text.split(' ').length/190))}
}
for(const [n,ch] of chapters.entries()){
  ch.items=ch.lessons.map(id=>parseLesson(id,n))
  lessons.push(...ch.items)
}
const regular=lessons.filter(l=>/^\d+$/.test(l.id))
const lesson=id=>lessons.find(l=>l.id===id)
const lessonKind=l=>regular.includes(l)?'Lesson '+l.id:'Reference '+l.id
const byChapter=(c,i)=>`<div class="chapter-icon tint-${i}">${icon(c.icon,23)}</div>`
const labels=chapters.map((ch,i)=>i===chapters.length-1?'Appendix':'Chapter '+num(i+1))
const toc=(l,root='',active='')=>`<a class="toc-link" data-ref="${l.id}" href="${root}${l.url}"${active===l.id?' aria-current="page"':''}><span>${l.id}</span> ${esc(l.title)}${icon('check',15)}</a>`
const progress=`<div class="progress enhanced"><div><b>Reading progress</b> <span id="read-num"></span></div><progress id="read-bar" max="${regular.length}" value="0"></progress></div>`
const kitBanner=`<div class="kit-banner">${icon('flask',22)}<div><strong>Daybook practice kit</strong><div>Node 22+ · Includes the lab, example skills and templates.</div></div><a class="text-link" href="../${kitLink}" download>${icon('download',16)} Download</a></div>`
const pairs={'02':[71,80],'09':[73,76],'13':[99,100],'16':[11,47],'17':[12,13,15],'18':[51,49],'19':[54,55,56],'20':[61,62,63,65],'21':[26,82,83],'23':[120],'24':[21,36,37],'25':[31,32],'26':[41,44],'27':[101,119],'28':[108,109],'29':[1,2,3,4],'30':[6,8,88],'31':[93,98],'32':[92,93],'33':[83,95],'34':[85,86,89],'35':[96,107]}
const neighbor=(l,back=false)=>`<a class="neighbor" href="${l?'../'+l.url:'../handbook.html'}"><small>${back?icon('back',16)+' Previous':'Next '+icon('arrow',16)}</small><strong>${esc(l?.title||'All lessons')}</strong></a>`
for(const [i,l] of lessons.entries()){
  const ch=chapters[l.chapter]
  const side=chapters.map((c,n)=>`<details${l.chapter===n?' open':''}><summary>${icon(c.icon,16)} <span>${esc(c.title)}</span> ${icon('down',15)}</summary>${c.items.map(t=>toc(t,'../',l.id)).join('')}</details>`).join('')
  const sourcesList=l.refs.map(k=>`<a href="${esc(sources[k].url)}" target="_blank" rel="noopener noreferrer">${esc(sources[k].name)} ${icon('external',14)}</a>`).join('')
  const related=(pairs[l.id]||[]).map(id=>tools.find(t=>t.id===id)).filter(Boolean)
  const content=`<div class="reader">
  <aside class="rail">
    <button id="rail-toggle" aria-expanded="false" aria-controls="contents" class="enhanced">${icon('list')} All chapters ${icon('down')}</button>
    <div id="contents"><a class="all-back" href="../handbook.html">${icon('back',16)} All lessons</a>${progress}${side}</div>
  </aside>
  <article class="article">
    <div class="article-top"><a href="../handbook.html#chapter-${l.chapter+1}">${esc(ch.title)}</a> ${icon('next',14)} ${lessonKind(l)}</div>
    <h1>${esc(l.title)}</h1>
    <p class="lead">${inline(l.lead)}</p>
    <div class="article-actions"><span>${icon('clock',15)} ${l.mins} min read</span>${regular.includes(l)?`<button class="mark enhanced" aria-pressed="false">${icon('check',16)} <span>Mark complete</span></button>`:''}</div>
${['36','37','38','22'].includes(l.id)?kitBanner:''}
    <div class="prose">${l.html}</div>
${['04','07','09','10','11','12','14','26','28','41'].includes(l.id)?kitBanner:''}
${related.length?`<section class="sources"><h2>Related tools</h2>${related.map(t=>`<a href="../${toolURL(t)}">${esc(t.title)} ${icon('arrow',15)}</a>`).join('')}</section>`:''}
    <section class="sources"><h2>Sources and further reading</h2>${sourcesList}</section>
    <nav aria-label="Lesson navigation" class="pager">${neighbor(lessons[i-1],true)}${neighbor(lessons[i+1])}</nav>
  </article></div>`
  save(l.url,layout('handbook',l.title,l.lead,content,l))
  index.push({type:lessonKind(l),name:l.title,path:l.url,text:l.text})
}
const chapterCards=chapters.slice(0,-1).map((c,i)=>`<a class="chapter-card" href="handbook.html#chapter-${i+1}">
  <div class="card-top">${byChapter(c,i)}<small>${labels[i]}</small>${icon('arrow',19)}</div>
  <h3>${esc(c.title)}</h3><p>${esc(c.description)}</p>
</a>`).join('')
const featured=[11,51,1,21].map(id=>tools.find(t=>t.id===id)).filter(Boolean)
const home=`<section class="hero">
  <div class="hero-title">${cap('JavaScript edition')}
    <h1>The full-stack<br>AI handbook<span>.</span></h1>
    <p>Use Antigravity and Claude Code to navigate a codebase, build features and verify changes across the stack.</p>
    <div class="cta"><a class="btn" id="start" href="${lessons[0].url}"><span>Start reading</span> ${icon('arrow')}</a><a class="btn secondary" href="toolbox.html">${icon('bag')} Explore ${tools.length} tools</a></div>
  </div>
  <img class="art" width="620" height="448" src="assets/stack.svg" alt="A stack of code layers connected to a terminal, a Git branch and a passing check">
</section>
<section class="home-section">
  <div class="section-head"><div><h2>Browse the handbook</h2><p>${regular.length} lessons across ${chapters.length-1} chapters, plus two quick references.</p></div>${sideLink('handbook.html','All lessons')}</div>
  <div class="chapter-grid">${chapterCards}</div>
</section>
<section class="home-section">
  <div class="section-head"><div><h2>Inside the toolbox</h2><p>Find a tool for the next task on your list.</p></div>${sideLink('toolbox.html','All tools')}</div>
  <div class="feature-list">${featured.map(t=>`<a href="${toolURL(t)}"><strong>${esc(t.title)}</strong><span>${esc(t.what)}</span>${icon('arrow')}</a>`).join('')}</div>
</section>
<section class="home-lab"><div>${cap('Hands-on lab')}<h2>Why does midnight appear twice?</h2><p>Debug a JavaScript date filter, write a regression test and ask a second assistant to review the fix.</p></div>${sideLink('labs.html','Try the lab')}</section>`
save('index.html',layout('index','Full-stack development','A practical JavaScript handbook for Antigravity and Claude Code. Read the lessons, explore the toolbox or try the Daybook debugging lab.',home))
const intro=(kicker,title,text)=>`<div class="intro">${cap(kicker)}<h1>${esc(title)}</h1><p>${esc(text)}</p></div>`
const course=`${intro('JavaScript edition','Full-stack AI handbook','Read in order, or start with project files, shared instructions and your first skill in lessons 02, 04 and 09.')}
<div class="course">
<aside class="rail">${progress}<nav class="jump" aria-label="Chapters">${chapters.map((ch,i)=>`<a href="#chapter-${i+1}">${icon(ch.icon,17)}${esc(ch.title)}</a>`).join('')}</nav>
<a class="btn" id="start" href="${lessons[0].url}"><span>Start reading</span>${icon('arrow')}</a></aside>
<div class="course-list">${chapters.map((c,i)=>`<section class="chapter" id="chapter-${i+1}"><div class="chapter-title">${byChapter(c,i)}<div><small>${labels[i]}</small><h2>${esc(c.title)}</h2></div></div>${c.items.map(l=>toc(l)).join('')}</section>`).join('')}</div></div>`
save('handbook.html',layout('handbook','Handbook','All chapters, lessons and quick references.',course))


const categories=db.categories.map((g,i)=>`<section class="tool-group" id="category-${i+1}" data-category="${i+1}">
  <div class="section-head"><div><small>Category ${num(i+1)}</small><h2>${esc(g.name)}</h2><p>${esc(g.desc)}</p></div></div>
  <div class="table-wrap tool-table-wrap" tabindex="0" role="region" aria-labelledby="category-caption-${i+1}">
    <table class="tool-table">
      <caption id="category-caption-${i+1}" class="visually-hidden">${esc(g.name)}</caption>
      <colgroup><col class="col-tool"><col class="col-route"><col class="col-what"><col class="col-note"><col class="col-save enhanced"></colgroup>
      <thead><tr><th scope="col">Tool</th><th scope="col">Integration</th><th scope="col">What it does</th><th scope="col">Note</th><th scope="col" class="col-save enhanced">Save</th></tr></thead>
      <tbody>${g.tools.map(t=>{
        index.push({type:'Tool',name:t.title,path:toolURL(t),text:[t.what,t.note,t.kind,t.route,toolName(t),g.short].join(' ')})
        return `<tr id="tool-${t.id}" class="tool" data-route="${esc(t.route)}" data-pick="${db.picks.includes(t.id)}">
          <th scope="row" class="tool-name"><a href="${esc(t.url)}" rel="noopener noreferrer" target="_blank">${esc(t.title)} ${icon('external',14)}</a><code>${esc(toolName(t))}</code>${db.picks.includes(t.id)?'<b class="pick">Starter pick</b>':''}</th>
          <td class="labels"><span>${esc(t.route)}</span><div class="tool-kind">${esc(t.kind)}</div></td>
          <td class="what">${esc(t.what)}</td>
          <td class="note">${esc(t.note)}</td>
          <td class="tool-save enhanced"><button class="save bare" aria-label="Save ${esc(t.title)}" aria-pressed="false" title="Save to shortlist">${icon('bookmark',18)}</button></td>
        </tr>`
      }).join('')}</tbody>
    </table>
  </div>
  <aside class="tip"><h3>${icon('bulb')} Try this</h3><p>${esc(g.example)}</p></aside></section>`).join('')
const field=(id,placeholder)=>`<label class="search-field">${icon('search')}<input type="search" id="${id}" placeholder="${placeholder}" aria-label="${placeholder}"></label>`
const toolbox=`${intro('GitHub directory','AI toolbox',tools.length+' projects across '+db.categories.length+' categories for Vue, React, Next.js and the work around them.')}
<details class="legend"><summary>How to read the integration labels</summary>
<dl>${Object.entries(db.legend).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
<p>Filters match exact labels. Check MCP, skills and standalone companions separately when looking for tools that can work with either assistant. AG refers to Antigravity.</p>
<p>These projects were selected from public GitHub repositories and documentation. They have not all been benchmarked. Review the linked code, permissions, pricing and data handling before installing. Bookmark a tool to save it in this browser. Export your full shortlist to keep a copy.</p>
</details>
<p class="stack-cta">${sideLink('stack.html','Build a tailored shortlist with the AI Stack Builder')} &nbsp;·&nbsp; ${sideLink('stack.html#reader','Read the 120-tool Field Guide')}</p>
<div class="filters enhanced">
  <div class="input-row">${field('tools-search','Search by name, task or repo')}
  <select id="category" aria-label="Filter by category"><option value="">All categories</option>${db.categories.map((g,i)=>`<option value="${i+1}">${esc(g.short)}</option>`).join('')}</select>
  <select id="route" aria-label="Filter by integration"><option value="">All integrations</option>${Object.keys(db.legend).map(k=>`<option>${esc(k)}</option>`).join('')}</select></div>
  <div class="flags"><div id="matches" role="status"></div>
  <button class="flag" id="picks" aria-pressed="false">Starter picks</button>
  <button class="flag" id="saved" aria-pressed="false">${icon('bookmark',15)} Saved (<span id="saved-count">0</span>)</button>
  <button class="text-link" id="reset">Reset</button>
  <button class="text-link" id="export" disabled>${icon('download',15)} Export shortlist</button></div>
</div>
<div class="empty" id="empty" hidden><h2>No matching tools</h2><p>Try another search or save a project using its bookmark.</p><button class="btn secondary" id="clear">Show all tools</button></div>
${categories}`
save('toolbox.html',layout('toolbox','AI toolbox','A searchable directory of GitHub tools for JavaScript, Antigravity and Claude Code.',toolbox))
const stack=`<div id="sg-intro">${intro('Interactive guide','Build your AI stack','Choose how you work. Get a focused shortlist, setup steps, 120-tool field guide and measurement sheet.')}</div>
<div id="stack-app">
<svg aria-hidden="true" class="defs" xmlns="http://www.w3.org/2000/svg"><defs>
<symbol id="i-stack" viewBox="0 0 24 24"><path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/></symbol>
<symbol id="i-guide" viewBox="0 0 24 24"><path d="M3 4q6-1 9 2 3-3 9-2v15q-5-1-9 2-4-3-9-2zM12 6v15"/></symbol>
<symbol id="i-grid" viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></symbol>
<symbol id="i-chart" viewBox="0 0 24 24"><path d="M3 3v18h18M7 16v-5m6 5V5m6 11V8"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></symbol>
<symbol id="i-ext" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12"/></symbol>
<symbol id="i-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/></symbol>
<symbol id="i-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
<symbol id="i-tune" viewBox="0 0 24 24"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/></symbol>
<symbol id="i-go" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></symbol>
<symbol id="i-vue" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M0 2h5l7 12 7-12h5L12 23Z"/><path fill="currentColor" opacity=".45" stroke="none" d="M5 2h4.5L12 6l2.5-4H19l-7 12Z"/></symbol>
<symbol id="i-react" viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.25"><ellipse cx="12" cy="12" rx="11" ry="4.3"/><ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(-60 12 12)"/><circle cx="12" cy="12" r="1.45" fill="currentColor"/></g></symbol>
<symbol id="i-next" viewBox="0 0 24 24"><circle fill="currentColor" stroke="none" cx="12" cy="12" r="11.5"/><path stroke="var(--panel)" stroke-width="1.65" d="M7 17V7l11 14M16 7v6"/></symbol>
</defs></svg>
<noscript><p class="sg-noscript">This interactive builder and field guide needs JavaScript to display individual pages and calculate recommendations. Browse the <a href="toolbox.html">AI toolbox</a> instead.</p></noscript>
<div class="sg-bar">
<nav class="sg-tabs" aria-label="Stack Builder sections">
<a href="#stack"><svg class="ic" aria-hidden="true"><use href="#i-tune"/></svg>Builder</a>
<a href="#setup"><svg class="ic" aria-hidden="true"><use href="#i-guide"/></svg>Setup</a>
<a href="#audit"><svg class="ic" aria-hidden="true"><use href="#i-grid"/></svg>Tool fit</a>
<a href="#measure"><svg class="ic" aria-hidden="true"><use href="#i-chart"/></svg>Measure</a>
<a id="bookTab" href="#reader"><svg class="ic" aria-hidden="true"><use href="#i-guide"/></svg>Field guide</a>
</nav>
<div class="sg-actions">
<button type="button" class="sg-solid" id="save"><svg class="ic" aria-hidden="true"><use href="#i-down"/></svg>Export <span class="sg-wide">setup</span></button>
<button type="button" id="printTool" class="sg-solid" hidden>Print page</button>
</div>
</div>
<section id="reader" data-host="both" aria-label="AI Tool Field Guide" hidden>
<div class="bookBar"><button type="button" id="findTool" aria-controls="library" aria-expanded="false"><svg class="ic" aria-hidden="true"><use href="#i-search"/></svg><span id="findText">Find a tool</span></button><small id="catMobile"></small></div>
<div id="library" role="search" aria-label="Search ${tools.length} tools">
<div class="bookTop"><div class="railTitle"><h2>Field guide</h2><small>${db.categories.length} categories</small></div>
<label class="search"><svg class="ic" aria-hidden="true"><use href="#i-search"/></svg><input id="bookSearch" type="search" placeholder="Name, task or page number" aria-label="Search by name, task or page number"></label>
<select id="bookCat" aria-label="Choose a category"><option value="">All categories</option>${db.categories.map(g=>`<option>${esc(g.name)}</option>`).join('')}</select>
<div class="railTitle"><span id="bookTotal" role="status">${tools.length} of ${tools.length} tools</span><button class="link" type="button" id="bookClear">Clear filters</button></div></div>
<div id="bookList"><p id="emptyBook" hidden>No matches. Try another keyword or clear the filters.</p></div>
</div>
<div id="reading">
<div id="leaf">
<div class="bookNav"><span id="position" aria-live="polite" tabindex="-1">001 / ${tools.length}</span><div class="twoway"><a id="goPrev"><svg class="ic" aria-hidden="true"><use href="#i-go"/></svg> Previous</a><a id="goNext">Next <svg class="ic" aria-hidden="true"><use href="#i-go"/></svg></a></div></div>
<div id="chooseHost">
<div class="guidePick"><b>Show instructions for</b>
<div class="guideSwitch" role="group" aria-label="Instruction view">
<button type="button" id="showBoth" aria-pressed="true">Both</button>
<button type="button" id="showAg" aria-pressed="false">Antigravity IDE</button>
<button type="button" id="showCc" aria-pressed="false">Claude Code</button>
</div></div>
<details id="firsttime">
<summary><span>Before you install <span class="optionalHelp">· Mac setup &amp; where to type</span></span><svg class="ic" aria-hidden="true"><use href="#i-chevron"/></svg></summary>
<div class="prepText">
<h3>Start with one tool</h3>
<p>The common install runs once. Then follow the box for your assistant. For a shared tool, you can reuse the same app or terminal setup in both. The switch only changes this reading view. Set your project separately in <a href="#stack">Builder</a>.</p>
<h3>Open the correct folder</h3>
<p>In Antigravity IDE open the project, then Terminal → New Terminal. In macOS Terminal type <code>cd </code> and drag the project folder in, then press Return. Use the app folder containing package.json for app dependencies. Use the repository root for project skills unless instructed otherwise.</p>
<div class="code"><div><span>Terminal · check your location and prerequisites</span><button type="button" data-copy><svg class="ic" aria-hidden="true"><use href="#i-copy"/></svg> Copy</button></div><pre>pwd
ls -a
git --version
node -v
npm -v</pre></div>
<h3>Install missing prerequisites only</h3>
<p><a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://brew.sh/">Homebrew ↗</a> installs Mac tools. If brew is missing, follow the official installer and its shell setup. Run <code>brew --version</code> in a new terminal. For missing Git, run <code>xcode-select --install</code> and complete the macOS prompts.</p>
<p><a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://nodejs.org/en/download">Node.js ↗</a> includes npm and npx. Keep the version pinned by your app. With Volta, use <code>volta run --node 24 npx PACKAGE --help</code> for a separate CLI needing Node 24, replacing PACKAGE with its real name. This leaves the project pin alone. Use the existing package manager for dependencies.</p>
<p>Use <code>brew install uv</code> for Python tools, <code>brew install oven-sh/bun/bun</code> for Bun and <code>brew install --cask docker-desktop</code> for Docker Desktop if required. Open Docker Desktop once. Review scripts, permissions and outbound data before running third-party tools.</p>
<h3>Antigravity IDE</h3>
<p>Download <a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://antigravity.google/download">Antigravity IDE ↗</a> for your Mac, open it, sign in and open the workspace. Use the agent panel for requests. Project skills live in <code>.agents/skills/name/SKILL.md</code> and plugins in <code>.agents/plugins/name/</code>. Reopen the workspace and check Customizations. If the installer chose a different folder, copy the complete reviewed skill folder into .agents/skills/ once.</p>
<p><code>agy</code> is the separate Antigravity CLI. Only install it for a route that calls it. On the <a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://antigravity.google/docs/getting-started/">official setup page ↗</a> choose CLI, review the macOS installer, then run <code>agy --version</code> and <code>agy</code> to sign in. For IDE plugins with a compatible manifest you may also put a reviewed plugin folder directly under .agents/plugins/.</p>
<h3>Claude Code</h3>
<p>For a new Mac setup, run <code>brew install --cask claude-code</code>, then <code>claude --version</code>. In the project run <code>claude</code> and sign in. Type commands beginning with / in the Claude Code chat, one line at a time. Commands beginning with claude, npm, npx or brew go in a regular terminal. Project skills belong under <code>.claude/skills/name/SKILL.md</code>.</p>
<h3>Reading the examples</h3>
<p>Copy code blocks to the file or chat named above each one. Replace sample names, paths, URLs and bracketed prompt text. Keep quotes around shell arguments. Run examples one command at a time. A trailing backslash continues a command on the next line. If a command is missing, check <code>command -v NAME</code>, restart your terminal and reopen the IDE.</p>
<p>For an IDE MCP entry, merge the named server into the existing mcpServers object. The raw settings view is under the agent panel’s … → MCP Servers → Manage MCP Servers → View raw config. Check the selected file’s scope before saving. In Claude Code check /mcp. If a local command is missing, use the full executable path and check that the host can see it. Do not commit secrets or paste them into chat.</p>
<div class="hostDocs"><a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://antigravity.google/docs/skills/">IDE skills ↗</a><a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://antigravity.google/docs/plugins/">IDE plugins ↗</a><a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://antigravity.google/docs/mcp/">IDE MCP ↗</a><a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://code.claude.com/docs/en/skills">Claude skills ↗</a><a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://code.claude.com/docs/en/plugins/install">Claude plugins ↗</a><a class="guideRef" target="_blank" rel="noopener noreferrer" href="https://code.claude.com/docs/en/mcp">Claude MCP ↗</a></div>
</div></details></div>
<div id="bookArticle"></div>
</div>
<details id="bookFit"><summary><span>Fit for your setup &nbsp; · &nbsp; <span id="fitLabel"></span></span><svg class="ic" aria-hidden="true"><use href="#i-chevron"/></svg></summary>
<div id="fitCopy"><p id="fitProfile" class="fitProfile"></p><p id="fitText"></p><a href="#stack">Change project settings →</a></div></details>
<details class="gloss"><summary>Quick glossary <svg class="ic" aria-hidden="true"><use href="#i-chevron"/></svg></summary>
<dl>
<dt>Skill</dt><dd>A reusable procedure an assistant can follow. A SKILL.md file describes when to use it and what to do.</dd>
<dt>Plugin</dt><dd>An extension installed in a particular app. It can bundle skills, commands and integrations.</dd>
<dt>CLI</dt><dd>A command-line interface. You type commands into a terminal, usually from the project folder.</dd>
<dt>MCP</dt><dd>The Model Context Protocol lets an assistant connect to a server that offers tools or data. The server can run on your Mac or at a remote address.</dd>
<dt>Hook</dt><dd>A command that runs when an event occurs, such as a commit or an assistant editing a file. Inspect the command before enabling it.</dd>
<dt>Context</dt><dd>The instructions, conversation, files and results the assistant can currently use. A token is a unit of content the model processes.</dd>
<dt>Index</dt><dd>A searchable map of code or documents. Check when it was built before trusting a result.</dd>
<dt>Diff</dt><dd>The lines added, removed or changed between two versions. A staged diff shows the changes selected for your next commit.</dd>
<dt>CI</dt><dd>Continuous integration. Automated checks run when changes are pushed or proposed for review.</dd>
</dl></details>
<div id="closing"><a class="back" id="bottomPrev"></a><a class="forward" id="bottomNext"></a></div>
<div id="bookMeta">Use ← and → to turn pages, or / to search. &nbsp; · &nbsp; December 2026<br>Examples follow project documentation. Check versions and permissions before running them.</div>
</div>
</section>
<div id="builderZone">
<div class="sg-frame">
<aside class="sg-aside" aria-labelledby="asideTitle">
<div class="sg-rail"><div class="railTitle"><h2 id="asideTitle">Your project</h2><button class="link" id="reset" type="button">Reset</button></div>
<form id="chooser" autocomplete="off">
<fieldset><legend>Framework</legend>
<div class="tiles" id="frameworks"></div>
<div id="versionBox" class="subpick"><label for="version">Next.js version</label><select name="version" id="version"></select></div>
</fieldset>
<fieldset><legend>Assistant</legend><div class="agents" id="assistants"></div></fieldset>
<div class="field"><label for="task">What are you working on?</label><select name="task" id="task"></select></div>
<fieldset><legend>Level of detail</legend>
<div class="seg" id="depths"></div>
<small id="depthText"></small>
</fieldset>
<details id="additional"><summary>Project details <svg class="ic" aria-hidden="true"><use href="#i-chevron"/></svg></summary>
<div id="additionalFields">
<div><label for="size">Codebase</label><select name="size" id="size"></select></div>
<div><label for="tests">Test suite</label><select name="tests" id="tests"></select></div>
<div><label for="data">Database tools</label><select name="data" id="data"></select></div>
<div id="browserBox"><label for="browser">Antigravity browser</label><select name="browser" id="browser"></select></div>
</div></details>
</form>
</div>
<p class="local" id="storage"></p>
</aside>
<div class="sg-main">
<div id="mobileNote" role="status" class="sr"></div>
<section id="stack" class="screen"><div id="picks"></div></section>
<section id="setup" class="screen" hidden><div id="instructions"></div></section>
<section id="audit" class="screen" hidden>
<div class="headline"><div class="eyebrow" id="auditScope"></div><h2>All ${tools.length} decisions</h2><p>Each verdict reflects the current selection. Expand any tool to read its field guide and setup notes.</p></div>
<div class="controls">
<div class="searchrow"><label class="search"><svg class="ic" aria-hidden="true"><use href="#i-search"/></svg><input type="search" id="q" placeholder="Search tools or problems" aria-label="Search tools or problems"></label>
<select id="category" aria-label="Filter by category"></select></div>
<div class="flags" aria-label="Filter by recommendation" role="group"></div>
<div class="railTitle"><span id="found" role="status"></span><button type="button" id="wipe" class="link">Clear filters</button></div>
</div>
<div id="list"></div>
<details class="info"><summary>How recommendations work<svg class="ic" aria-hidden="true"><use href="#i-chevron"/></svg></summary>
<p>Start here covers the immediate task. On demand items answer a specific follow-up question. Reuse means keep the tool if it is working. Later means reconsider when the problem repeats. Skip marks overlap or extra overhead. Outside setup means the selected project lacks a relevant framework, version, host or service. This is a fit decision, not a universal compatibility claim.</p>
<p>These rules prioritise an exact starting location, focused output and verifiable behaviour. They use the earlier ${tools.length}-project review and published documentation. No live benchmarks or local project scans are involved.</p></details>
</section>
<section id="measure" class="screen" hidden>
<div class="headline"><div class="eyebrow" id="usageScope"></div><h2>Measure a finished fix</h2><p>Try one change at a time. Compare similar tasks in the same assistant, model and effort level. Include retries, time reviewing and all sessions that contributed.</p></div>
<div id="track"></div>
<div class="calc">
<h2>Compare two groups</h2><p>Enter totals for equally sized groups. Entries stay with this selection until you reload the page. Compare the same token definition on both sides.</p>
<div class="calcgrid"><span>Group totals</span><b>Before</b><b>Trial</b><span>Accepted fixes</span><input id="adone" aria-label="Before accepted fixes" min="0" step="1" type="number" inputmode="decimal" placeholder="—"><input id="bdone" aria-label="Trial accepted fixes" min="0" step="1" type="number" inputmode="decimal" placeholder="—"><span>Reported tokens</span><input id="atok" aria-label="Before reported tokens" min="0" step="1" type="number" inputmode="decimal" placeholder="—"><input id="btok" aria-label="Trial reported tokens" min="0" step="1" type="number" inputmode="decimal" placeholder="—"><span>Elapsed minutes</span><input id="amin" aria-label="Before elapsed minutes" min="0" step="any" type="number" inputmode="decimal" placeholder="—"><input id="bmin" aria-label="Trial elapsed minutes" min="0" step="any" type="number" inputmode="decimal" placeholder="—"><span>Reopened fixes</span><input id="abug" aria-label="Before reopened fixes" min="0" step="1" type="number" inputmode="decimal" placeholder="—"><input id="bbug" aria-label="Trial reopened fixes" min="0" step="1" type="number" inputmode="decimal" placeholder="—">
<span>Tokens / fix</span><strong id="at">—</strong><strong id="bt">—</strong>
<span>Minutes / fix</span><strong id="am">—</strong><strong id="bm">—</strong>
</div><div class="result" id="result" role="status">Enter both groups to see the change per accepted fix.</div><button type="button" id="blank">Clear values</button></div>
<div class="info"><h3>Keep quality in the comparison</h3>
<p>Count a fix when it meets the requirement, passes the agreed checks and survives review. If more fixes reopen, inspect those failures before keeping a tool.</p>
<p>Use equivalent token fields and cache accounting. Compare the two assistants separately. Missing records are unknown. Token counts, command compression and subscription quotas measure different things.</p></div>
</section>
</div>
</div>
</div>
<div id="toast" role="status" hidden></div>
<dialog id="fallback"><div class="railTitle"><h3>Copy this text</h3><button type="button" class="link" id="closeDialog">Close</button></div><textarea readonly aria-label="Text to copy"></textarea></dialog>
</div>`
save('stack.html',layout('stack','AI Stack Builder','Choose your framework, assistant and task to get a tailored shortlist, setup guide, 120-tool field guide and measurement sheet.',stack))
index.push({type:'Builder',name:'AI Stack Builder',path:'stack.html',text:'Interactive shortlist builder for Vue, React, Next.js, Antigravity and Claude Code across 120 tools with setup instructions and measurement calculator.'})
index.push({type:'Guide',name:'AI Tool Field Guide',path:'stack.html#reader',text:'120 individual tool pages with plain-language guides, setup steps, code snippets, caveats, glossary and live fit verdicts.'})
prompts.sort((a,b)=>Number(b.id==='39')-Number(a.id==='39'))
for(const p of prompts)index.push({type:'Prompt',name:p.title,path:'prompts.html#'+p.key,text:p.text})
const library=`${intro('Copy and adapt','Prompt library',prompts.length+' examples from the handbook. Replace bracketed details with real paths, expected behavior and the checks you want to see.')}
<div class="prompt-filter enhanced">${field('prompt-search','Filter prompts')}<span id="pcount" role="status"></span></div>
<div class="prompt-grid">${prompts.map(p=>promptCard(p,true)).join('')}</div>
<div class="empty" hidden id="no-prompts">No prompts found. Try “review”, “handoff” or “test”.</div>`
save('prompts.html',layout('prompts','Prompt library','Reusable prompts for debugging, planning, reviewing and switching coding assistants.',library))
const lab=`${intro('Daybook · JavaScript lab','The midnight bug','One diary entry appears on two different days. Trace it from the UI to a Node server and decide where the first incorrect value appears.')}
<div class="lab-intro">${download}<span>ZIP · Node 22+ and npm · Synthetic data</span></div>
<div class="lab-cols">
<section><h2>Set up locally</h2><p>Extract the kit and open its <code>lab/</code> directory as your workspace. Run these commands one by one from inside that directory.</p>
${snippet('npm run check:skills\nnpm test\nnpm run challenge','Terminal')}
<p>Expect four passing baseline tests and two failing challenge tests. They reproduce the bug. Keep the original assertions intact.</p>
${snippet('npm start','Terminal')}
<p>Open <code>http://127.0.0.1:4173</code> on your computer. Compare the entries for May 10 and May 11, 2026. Stop the server with Ctrl+C and restart it after changes.</p></section>
<section><h2>Follow the investigation</h2><div class="lab-links">${['36','37','38'].map((id,i)=>{const l=lesson(id);return `<a data-ref="${id}" href="${l.url}"><small>Step ${num(i+1)}</small><h3>${esc(l.title.split(' · ').pop())} ${icon('arrow')}</h3><p>${['Is the API already returning the duplicate?','Change the comparison and run both test suites.','Ask the other assistant to find a counterexample.'][i]}</p></a>`}).join('')}</div></section>
</div>
<section class="kit-info"><h2>What’s in the kit?</h2><p>The app runs locally with the Node standard library. Inside you’ll find four skills for both assistants, a project guide, a handoff template, optional plugin and hook examples, and an answer key outside the lab. Read the kit’s README before enabling anything.</p>${sideLink('lessons/09.html','How skills work')}</section>`
save('labs.html',layout('labs','Daybook debugging lab','A hands-on three-part exercise with a local JavaScript app.',lab))
index.push({type:'Lab',name:'The midnight bug',path:'labs.html',text:'Download the Daybook practice kit and templates. Three hands-on JavaScript exercises.'})
save('assets/index-data.js','window.handbookIndex = '+JSON.stringify(index).replace(/</g,'\\u003c')+';')
writeFileSync('docs/.nojekyll','')
console.log(`Built ${lessons.length} reading pages, ${prompts.length} prompts and ${tools.length} tools.`)
