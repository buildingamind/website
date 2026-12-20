import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { prepareMedia } from './media.mjs'

const handoff = process.env.BAM_HANDOFF || join(homedir(), 'Downloads/Building_a_Mind_Codex_Handoff')
export const out = join(tmpdir(), 'building-a-mind-review')
const read = path => readFileSync(path, 'utf8')
const data = name => JSON.parse(read(join(handoff, 'data', name+'.json')))
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const team = data('team_source')
const papers = data('publications')
const routes = {
  '/': ['Building a Mind', 'Origins of intelligence in animals and machines. How do minds emerge?'],
  '/digital-twins/': ['Developmental Digital Twins', 'Recreating the conditions that give rise to intelligence through matched biological and artificial development.'],
  '/research/': ['Research', 'Research into the origins of object perception, social behavior, navigation and numerical cognition.'],
  '/team/': ['Team', 'Directors and graduate students at Building a Mind, Indiana University Bloomington.'],
  '/publications/': ['Publications', 'Search research papers on the developmental origins of intelligence by author, title, year or venue.']
}

function layout(route, content) {
  const [title, description] = routes[route]
  const links = Object.entries(routes).slice(1).map(([url,[label]]) =>
    `<a href="${url}"${url === route ? ' aria-current="page"' : ''}>${label}</a>`).join('\n')
  const brand = '<a class="brand" href="/">Building a Mind</a>'
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="description" content="${description}">
  <title>${title}${route === '/' ? '' : ' | Building a Mind'}</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="/site.css">
  <script defer src="/site.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
<header class="wrap">
  ${brand}
  <button hidden id="menu" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" aria-label="Main">${links}</nav>
</header>
<main id="main">${content}</main>
<footer>
  <div class="wrap directory">
    <div>${brand}<p>Indiana University Bloomington<br>Informatics · Cognitive Science · Neuroscience</p></div>
    <nav aria-label="Explore"><strong>Explore</strong>${links}</nav>
    <div><strong>Connect</strong><a href="https://github.com/buildingamind">GitHub ↗</a><a href="/team/#directors">Contact →</a></div>
  </div>
  <div class="wrap top"><a href="#top">Back to top ↑</a></div>
</footer>
</body></html>`
}

function roster() {
  const photos = join(out,'team/photos')
  mkdirSync(photos, {recursive:true})
  function person({name,position,email,affiliation}) {
    const file = name.toLowerCase().replaceAll(' ','-')+'.webp'
    copyFileSync(join('src/team',file), join(photos,file))
    const photo = `<img src="/team/photos/${file}" alt="${escape(name)}" loading="lazy">`
    return `<article>${photo}<div><h3>${escape(name)}</h3><p>${escape(position)}</p>
      ${email ? `<p>${escape(affiliation)}</p><a href="mailto:${escape(email)}">${escape(email)}</a>` : ''}</div></article>`
  }
  return `<div class="wrap">
    <div class="page-title"><h1>Team</h1><p>Meet the researchers investigating the developmental origins of intelligence.</p></div>
    <section class="people" id="directors"><h2>Lab directors</h2>
      <div class="columns">${team.filter(p=>p.email).map(person).join('')}</div></section>
    <section class="people"><h2>Graduate students</h2>
      <div class="students">${team.filter(p=>!p.email).map(person).join('')}</div></section>
  </div>`
}

function publications() {
  const groups = new Map()
  for (const {text, pdf_url} of papers) {
    const year = text.match(/\((\d{4})\)/)[1]
    const citation = escape(text.replace(/\s+(?:https?:\/\/|doi\.org\/|doi[: ]+10\.)\S+/ig,'').trim())
    if (!groups.has(year)) groups.set(year,[])
    groups.get(year).push(pdf_url ? `<a href="${escape(pdf_url)}">${citation}</a>` : citation)
  }
  const years = [...groups.keys()].sort().reverse()
  return `<div class="wrap bibliography">
    <div class="page-title"><h1>Publications</h1>
      <p>Research on the developmental origins of intelligence across biological and artificial systems.</p></div>
    <form hidden role="search">
      <label>Search publications<input type="search" name="q" placeholder="Search by author, title or venue"></label>
      <label>Year<select name="year"><option value="">All years</option>
        ${years.map(y=>`<option>${y}</option>`).join('')}</select></label>
      <button type="reset">Clear</button>
    </form>
    <p role="status"></p>
    ${years.map(y=>`<section><h2>${y}</h2><ul>${groups.get(y).map(c=>`<li>${c}</li>`).join('\n')}</ul></section>`).join('\n')}
  </div>`
}

// Keep the unpublished study in the private source. Read only the approved
// paragraphs into this local preview, never the prototype markup.
function research() {
  const source = read(join(handoff,'reference/prototypes/research/index.html'))
  const study = source.split('id="spatial">')[1].split('</article>')[0]
  const paragraphs = [...study.matchAll(/<p>([^<]+)<\/p>/g)].slice(1)
  if (paragraphs.length !== 2) throw Error('Review updated spatial study before importing')
  const details = paragraphs.map(([,p])=>`<p>${escape(p)}</p>`).join('\n')
  return read('src/research.html').replace('{{antParagraphs}}', details)
}

// Match by title so inserting or reordering bibliography records cannot redirect a study.
function linkStudies(html) {
  return html.replace(/{{paper:([^}]+)}}/g, (_,title)=>{
    const matches = papers.filter(p=>p.text.toLowerCase().includes(title))
    if (matches.length !== 1 || !matches[0].pdf_url) throw Error('Check paper link: '+title)
    return escape(matches[0].pdf_url)
  })
}

mkdirSync(out, {recursive:true})
const graph = read('src/graph.svg')
const content = [read('src/home.html'),read('src/ddt.html'),research(),roster(),publications()]
prepareMedia(handoff,out,content.join('\n'))
for (const [index,route] of Object.keys(routes).entries()) {
  mkdirSync(join(out,route), {recursive:true})
  writeFileSync(join(out,route,'index.html'),layout(route, linkStudies(content[index]).replace('{{graph}}',graph)))
}
for(const file of ['site.css','site.js']) copyFileSync('src/'+file,join(out,file))
console.log('Private review built in',out)
