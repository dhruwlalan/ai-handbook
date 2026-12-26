// Small, self-contained SVG library for the navigation and chapter icons.
const shapes = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  down: 'm6 9 6 6 6-6',
  next: 'm9 6 6 6-6 6',
  external:'M6 18 18 6M7 6h11v11',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  stack:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  folder:'M3 18V6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  blocks:'M3 3h7v7H3zm11 11h7v7h-7zM3 14h7v7H3zM14 6l4-4 4 4-4 4z',
  branch:'M6 8v8m0-2c0-5 12 0 12-6M9 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0zm12 0a3 3 0 1 0-6 0 3 3 0 1 0 6 0zM9 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0z',
  flask:'M8 3h8M9.5 3v7L4 19a1.5 1.5 0 0 0 1.5 2h13A1.5 1.5 0 0 0 20 19l-5.5-9V3M7 14h10',
  bag:'M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 9q0-2 2-2h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2zM3 12q9 3 18 0M12 13v2',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  sun:'M17 12A5 5 0 1 1 7 12a5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon:'M21 13A9 9 0 1 1 11 3a7.5 7.5 0 0 0 10 10Z',
  check:'m4 12 5 5L20 6',
  copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 1',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
  bookmark:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z',
  x:'M5 5 19 19M19 5 5 19',
  menu:'M3 6h18M3 12h18M3 18h18',
  prompt:'m4 6 6 6-6 6m9 0h7',
  list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7v5l3 2',
  bulb:'M9 17h6c0-4 4-4 4-8a7 7 0 1 0-14 0c0 4 4 4 4 8Zm1 4h4',
  up:'M12 21V3m-7 7 7-7 7 7'
}
export const icon=(name,size=18)=>`<svg class="i i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${shapes[name]}"/></svg>`
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const num=n=>String(n).padStart(2,'0')
export const inline=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
export const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const nav=[['index','Overview'],['handbook','Handbook'],['toolbox','Toolbox'],['stack','Stack'],['prompts','Prompts'],['labs','Labs']]
export function layout(page,title,desc,body,lesson=null){
  const root=lesson?'../':'./'
  const brand=`<a href="${root}index.html" class="brand"><img src="${root}assets/logo.svg" width="34" height="34" alt="">AI Handbook</a>`
  return `<!doctype html>
<html lang="en" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · AI Handbook</title>
<meta name="description" content="${esc(desc)}">
<meta name="color-scheme" content="light dark">
<link rel="icon" type="image/svg+xml" href="${root}assets/logo.svg">
<script>try{if(localStorage.getItem('ai-handbook.theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}<\/script>
<link rel="stylesheet" href="${root}assets/style.css">
${page==='stack'?`<link rel="stylesheet" href="${root}assets/stack-guide.css">\n<script defer src="${root}assets/stack-guide.js"><\/script>\n`:''}<script defer src="${root}assets/index-data.js"><\/script>
<script defer src="${root}assets/site.js"><\/script>
</head>
<body data-root="${root}" data-page="${page}"${lesson?' data-lesson="'+lesson.id+'"':''}>
<a class="skip" href="#main">Skip to content</a>
<header class="topbar"><div class="wrap top-row">
${brand}
<nav id="navigation" aria-label="Primary">${nav.map(([path,label])=>`<a href="${root}${path}.html"${page===path?' aria-current="page"':''}>${label}</a>`).join('')}</nav>
<div class="actions enhanced">
<button id="open-search" class="search-trigger" aria-label="Search site">${icon('search')}<span>Search</span><kbd>⌘ K</kbd></button>
<button id="theme" class="bare" aria-label="Toggle dark mode" title="Toggle dark mode">${icon('moon',20)}${icon('sun',20)}</button>
<button id="menu" class="bare" aria-label="Toggle navigation" aria-expanded="false" aria-controls="navigation">${icon('menu',21)}</button>
</div></div></header>
<main id="main" class="wrap">${body}</main>
<footer><div class="wrap footer-row">${brand}<p>JavaScript edition <span>·</span> December 2026</p><a href="#top">Back to top ${icon('up',16)}</a></div></footer>
<dialog id="search-box" aria-label="Search the handbook">
<div class="query-line">${icon('search',22)}<input id="query" type="search" placeholder="Search lessons, prompts and tools" aria-label="Search lessons, prompts and tools" autocomplete="off" autofocus><button class="bare" id="close-search" aria-label="Close search">${icon('x')}</button></div>
<div id="result-label" role="status"></div><div id="results"></div>
<div class="hint">↑ ↓ Move <span>↵ Open</span><span>Esc Close</span></div>
</dialog>
<div id="notice" role="status" aria-live="polite"></div>
</body></html>`
}
export const copyButton=`<button class="copy enhanced">${icon('copy',15)}<span>Copy</span></button>`
export const snippet=(code,type)=>`<div class="snippet"><div class="snippet-bar"><span>${esc(type)}</span>${copyButton}</div><pre tabindex="0"><code data-copy>${esc(code)}</code></pre></div>`
export const download=`<a class="btn" href="downloads/daybook-practice-kit.zip" download>${icon('download')} Download practice kit</a>`
export const cap=(title,small)=>`<div class="eyebrow"><i></i>${esc(title)}${small?' <span> / </span> '+esc(small):''}</div>`
export const sideLink=(path,text)=>`<a class="text-link" href="${path}">${esc(text)} ${icon('arrow',17)}</a>`
