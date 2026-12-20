const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
const narrow = matchMedia('(max-width: 56rem)')
function disclose(open) {
  menu.hidden = !narrow.matches
  menu.setAttribute('aria-expanded',String(open))
  menu.textContent = open ? 'Close' : 'Menu'
  nav.hidden = narrow.matches && !open
}
disclose(false)
narrow.addEventListener('change', () => disclose(false))
menu.addEventListener('click', () => disclose(nav.hidden))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden && !nav.hidden) {
    disclose(false)
    menu.focus()
  }
})

const motion = document.querySelector('#motion')
if (motion) {
  const clips = [...document.querySelectorAll('#films video')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = false
  function pause() {
    playing = false
    clips.forEach(video => video.pause())
    motion.textContent = 'Play videos'
  }
  async function play() {
    playing = true
    motion.textContent = 'Pause videos'
    try {
      await Promise.all(clips.map(video => video.play()))
    } catch {
      pause()
    }
  }
  motion.hidden = false
  motion.addEventListener('click', () => playing ? pause() : play())
  reduced.addEventListener('change', pause)
  for (const clip of clips) clip.addEventListener('pause', () => {
    if (playing && clip.paused) pause()
  })
  if (!reduced.matches) play()
}

const form = document.querySelector('form[role=search]')
if (form) {
  const {q, year} = form.elements
  const status = document.querySelector('[role=status]')
  const groups = document.querySelectorAll('.bibliography section')
  // Local files can change the fragment without navigating away from the page.
  const localFile = location.protocol === 'file:'
  const params = new URLSearchParams(localFile ? location.hash.slice(1) : location.search)
  q.value = params.get('q') || ''
  year.value = params.get('year') || ''
  if (year.selectedIndex < 0) year.selectedIndex = 0
  function filter() {
    const words = q.value.toLowerCase().trim().split(/\s+/)
    let count = 0
    for (const group of groups) {
      const include = !year.value || group.querySelector('h2').textContent === year.value
      for (const item of group.querySelectorAll('li')) {
        item.hidden = !include || !words.every(word=>item.textContent.toLowerCase().includes(word))
        if (!item.hidden) count++
      }
      group.hidden = !group.querySelector('li:not([hidden])')
    }
    status.textContent = count ? count+' publication'+(count === 1 ? '' : 's') : 'No matching publications. Try a different search or clear the filters.'
    const query = new URLSearchParams()
    for (const field of [q,year]) {
      if (field.value) query.set(field.name,field.value)
    }
    const url = new URL(location.href)
    if (localFile) url.hash = query.toString()
    else url.search = query.toString()
    if (url.href !== location.href) history.replaceState(null,'',url)
  }
  form.hidden = false
  form.addEventListener('submit',event=>event.preventDefault())
  form.addEventListener('input',filter)
  form.addEventListener('reset',()=>setTimeout(()=>{filter(); q.focus()},0))
  filter()
}
