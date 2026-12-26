// Progressive enhancements. All text and source links are in the HTML.
;(() => {
  'use strict'
  const get = id => document.getElementById(id)
  const all = (selector, parent=document) => Array.from(parent.querySelectorAll(selector))
  const {root,page,lesson} = document.body.dataset
  const index = window.handbookIndex || []
  const normal = value => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim()
  const words = value => normal(value).split(' ').filter(Boolean)
  const pressed = button => button.getAttribute('aria-pressed')==='true'
  const toggle = (button, value) => button.setAttribute('aria-pressed',String(value))
  const key = 'ai-handbook.' + new URL(root, location.href).pathname + '.'
  let noticeTimer
  function notify(message) {
    clearTimeout(noticeTimer)
    get('notice').textContent=message
    noticeTimer=setTimeout(()=>{ get('notice').textContent='' },3100)
  }
  function readSet(name) {
    try {
      const saved=JSON.parse(localStorage.getItem(key+name))
      return new Set(Array.isArray(saved)?saved:[])
    } catch { return new Set() }
  }
  function persist(name,set) {
    try { localStorage.setItem(key+name,JSON.stringify([...set])) }
    catch { notify('Storage unavailable. Selections last until you leave this page.') }
  }
  function flip(set,value) {
    if(set.has(value))set.delete(value)
    else set.add(value)
  }
  const theme=get('theme')
  function themeState() { toggle(theme,document.documentElement.dataset.theme==='dark') }
  themeState()
  theme.onclick=()=>{
    const next=pressed(theme)?'light':'dark'
    document.documentElement.dataset.theme=next
    try{localStorage.setItem('ai-handbook.theme',next)}catch{}
    themeState()
  }
  function menuState(open) {
    get('menu').setAttribute('aria-expanded',String(open))
    get('navigation').classList.toggle('open',open)
  }
  get('menu').onclick=()=>menuState(get('menu').getAttribute('aria-expanded')!=='true')
  if(get('rail-toggle')) {
    const b=get('rail-toggle')
    b.onclick=()=>b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'))
  }

  // Search titles first, then the full lesson, prompt or tool text.
  const dialog=get('search-box'), input=get('query'), results=get('results')
  const searchable=index.map(item=>({...item, title:normal(item.name), hay:normal(item.type+' '+item.name+' '+item.text)}))
  let cursor=-1, links=[]
  function pick(i) {
    if(!links.length)return
    cursor=(i+links.length)%links.length
    links.forEach((a,n)=>a.classList.toggle('active',n===cursor))
    links[cursor].scrollIntoView({block:'nearest'})
  }
  function search() {
    const term=normal(input.value), parts=words(input.value)
    const score=x=>x.title===term?0:x.title.startsWith(term)?1:x.title.includes(term)?2:
      parts.every(w=>x.title.includes(w))?3:x.type==='Tool'?4:5
    const match=term ? searchable.filter(t=>parts.every(w=>t.hay.includes(w))).sort((a,b)=>score(a)-score(b)) :
      ['lessons/02.html','lessons/09.html','lessons/16.html','lessons/18.html','prompts.html#prompt-39-1','labs.html'].map(p=>searchable.find(t=>t.path===p)).filter(Boolean)
    results.replaceChildren()
    cursor=-1
    get('result-label').textContent=!term?'Suggested reading':match.length?match.length+' results':'No results. Try “skills”, “Graphify” or “Vue”.'
    links=match.map(item=>{
      const a=document.createElement('a')
      a.href=root+item.path
      const title=document.createElement('strong'),kind=document.createElement('span'),summary=document.createElement('p')
      title.textContent=item.name
      kind.textContent=item.type
      const pos=term?item.text.toLowerCase().indexOf(parts[0]):-1
      const from=Math.max(0,pos-36)
      summary.textContent=(from?'…':'')+item.text.slice(from,from+145)
      a.append(kind,title,summary)
      a.addEventListener('click',()=>{
        if(page==='toolbox')get('reset').click()
        if(page==='prompts'){
          get('prompt-search').value=''
          get('prompt-search').dispatchEvent(new Event('input'))
        }
        dialog.close()
      })
      results.append(a)
      return a
    })
    results.scrollTop=0
  }
  const openSearch=()=>{
    menuState(false)
    input.value=''
    search()
    dialog.showModal()
    input.focus()
  }
  get('open-search').onclick=openSearch
  get('close-search').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  input.oninput=search
  input.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      pick(cursor<0?(e.key==='ArrowDown'?0:links.length-1):cursor+(e.key==='ArrowDown'?1:-1))
    } else if(e.key==='Enter'&&links.length){
      e.preventDefault()
      links[Math.max(0,cursor)].click()
    }
  }
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault()
      if(dialog.open)dialog.close()
      else openSearch()
    }
    if(e.key==='Escape')menuState(false)
  })

  // Reading progress is explicit. Opening a page only updates the resume link.
  const read=readSet('completed'), numbered=index.filter(x=>x.type.startsWith('Lesson '))
  const mark=document.querySelector('.mark')
  const ids=numbered.map(x=>x.type.slice(7))
  function updateProgress() {
    if(get('read-num')){
      const count=ids.filter(id=>read.has(id)).length
      get('read-num').textContent=count+' / '+ids.length
      get('read-bar').value=count
    }
    for(const a of all('.toc-link'))a.classList.toggle('done',read.has(a.dataset.ref))
    if(mark){
      toggle(mark,read.has(lesson))
      mark.querySelector('span').textContent=read.has(lesson)?'Completed':'Mark complete'
    }
  }
  if(mark){
    try{localStorage.setItem(key+'last',lesson)}catch{}
    mark.onclick=()=>{flip(read,lesson);persist('completed',read);updateProgress()}
  }
  updateProgress()
  if(get('start')){
    let id
    try{id=localStorage.getItem(key+'last')}catch{}
    if(ids.includes(id)){
      const i=ids.indexOf(id)
      const next=read.has(id)?[...ids.slice(i+1),...ids.slice(0,i)].find(v=>!read.has(v)):id
      const a=get('start')
      a.href=next?root+numbered[ids.indexOf(next)].path:root+'handbook.html'
      a.querySelector('span').textContent=next?'Resume · '+next:'Review lessons'
    }
  }
  for(const button of all('.copy')){
    button.onclick=async()=>{
      const node=button.closest('.snippet, .prompt').querySelector('[data-copy]')
      try{
        await navigator.clipboard.writeText(node.textContent)
      }catch{
        const range=document.createRange()
        range.selectNodeContents(node)
        const selection=window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        let copied=false
        try{copied=document.execCommand('copy')}catch{}
        if(!copied){notify('Text selected. Press ⌘C or Ctrl+C to copy.');return}
        selection.removeAllRanges()
      }
      const label=button.querySelector('span')
      label.textContent='Copied'
      setTimeout(()=>{label.textContent='Copy'},1700)
    }
  }
  if(page==='prompts'){
    const filter=get('prompt-search'), cards=all('.library-card')
    function showPrompts(){
      const q=words(filter.value)
      let n=0
      for(const card of cards){
        const text=normal(card.textContent)
        card.hidden=!q.every(w=>text.includes(w))
        if(!card.hidden)n++
      }
      get('pcount').textContent=n+' / '+cards.length
      get('no-prompts').hidden=n!==0
    }
    filter.oninput=showPrompts
    showPrompts()
    window.addEventListener('hashchange',()=>{
      if(location.hash.startsWith('#prompt-')){
        filter.value=''
        showPrompts()
        get(location.hash.slice(1))?.scrollIntoView()
      }
    })
  }
  if(page==='toolbox'){
    const field=get('tools-search'),cat=get('category'),route=get('route'),saved=get('saved'),picks=get('picks')
    const groups=all('.tool-group').map(el=>({
      el,title:el.querySelector('h2').textContent,
      tools:all('.tool',el).map(card=>{
        const a=card.querySelector('a')
        return {card,url:a.href,title:a.textContent.trim(),button:card.querySelector('.save'),
          text:normal(card.textContent+' '+el.querySelector('h2').textContent),
          note:card.querySelector('.note').textContent,what:card.querySelector('.what').textContent}
      })
    }))
    const tools=groups.flatMap(g=>g.tools)
    const savedList=readSet('tools')
    const chosen=new Set(tools.filter(t=>savedList.has(t.url)).map(t=>t.url))
    function refresh(){
      const query=words(field.value)
      let count=0
      for(const g of groups){
        let n=0
        for(const t of g.tools){
          const has=chosen.has(t.url)
          const show=(!cat.value||cat.value===g.el.dataset.category)&&
            (!route.value||route.value===t.card.dataset.route)&&(!pressed(saved)||has)&&
            (!pressed(picks)||t.card.dataset.pick==='true')&&query.every(w=>t.text.includes(w))
          t.card.hidden=!show
          if(show)n++
          toggle(t.button,has)
          t.button.title=has?'Remove from shortlist':'Save to shortlist'
          t.button.setAttribute('aria-label',t.button.title+' · '+t.title)
        }
        g.el.hidden=!n
        count+=n
      }
      get('matches').textContent=count+' / '+tools.length+' tools'
      get('saved-count').textContent=chosen.size
      get('export').disabled=!chosen.size
      get('empty').hidden=!!count
    }
    function reset(){
      field.value=cat.value=route.value=''
      toggle(saved,false);toggle(picks,false)
      refresh()
    }
    for(const t of tools)t.button.onclick=()=>{
      flip(chosen,t.url)
      persist('tools',chosen)
      refresh()
      if(chosen.has(t.url))notify(t.title+' saved')
    }
    saved.onclick=()=>{
      const show=!pressed(saved)
      reset()
      toggle(saved,show)
      refresh()
    }
    picks.onclick=()=>{toggle(picks,!pressed(picks));refresh()}
    get('clear').onclick=get('reset').onclick=reset
    field.oninput=refresh
    cat.onchange=route.onchange=refresh
    get('export').onclick=()=>{
      if(!chosen.size)return
      const lines=['# My AI toolbox','']
      for(const g of groups){
        const selected=g.tools.filter(t=>chosen.has(t.url))
        if(!selected.length)continue
        lines.push('## '+g.title,'')
        for(const t of selected)lines.push('- ['+t.title+']('+t.url+') — '+t.what+' '+t.note,'')
      }
      const a=document.createElement('a')
      const href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'}))
      a.href=href
      a.download='ai-toolbox-shortlist.md'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(()=>URL.revokeObjectURL(href),2000)
    }
    function target(){
      const anchor=get(location.hash.slice(1))
      if(!anchor?.matches('.tool, .tool-group'))return
      reset()
      requestAnimationFrame(()=>anchor.scrollIntoView({block:'start'}))
    }
    window.addEventListener('hashchange',target)
    refresh()
    target()
  }
  document.documentElement.classList.add('ready')
})()
