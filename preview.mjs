import {createServer} from 'node:http'
import {createReadStream, statSync} from 'node:fs'
import {join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'

// Optional HTTP preview of the same static files that open directly in Finder.
const out = fileURLToPath(new URL('.',import.meta.url))
const pages = /^\/(?:digital-twins\/|research\/|team\/|publications\/)?(?:index\.html)?$/
const assets = /^\/src\/(?:site\.(?:js|css)|(?:media|simulations|team)\/[\w-]+\.(?:png|jpg|webp|mp4)|fonts\/[\w-]+\/(?:[\w-]+\.ttf|OFL\.txt))$/

const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.ttf':'font/ttf','.mp4':'video/mp4','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.txt':'text/plain'}
const port = Number(process.env.PORT || 49627)
const server = createServer((req,res)=>{
  function fail(code) {
    res.writeHead(code)
    res.end()
  }
  const path = req.url.split('?')[0]
  if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host) ||
    !(pages.test(path) || assets.test(path))) return fail(403)
  const file = join(out,path,path.endsWith('/') ? 'index.html' : '')
  const info = statSync(file,{throwIfNoEntry:false})
  if (!info?.isFile()) return fail(404)
  const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  const start = Number(range?.[1] || 0)
  const end = Math.min(Number(range?.[2] || info.size-1),info.size-1)
  if (start > end) return fail(416)
  if (range) res.setHeader('Content-Range',`bytes ${start}-${end}/${info.size}`)
  res.writeHead(range ? 206 : 200, {
    'Content-Type': types[extname(file)] || 'application/octet-stream',
    'Content-Length': end-start+1, 'Accept-Ranges':'bytes',
    'Cache-Control':'no-store', 'Referrer-Policy':'no-referrer'
  })
  if (req.method === 'HEAD') return res.end()
  createReadStream(file,{start,end}).pipe(res)
})
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
