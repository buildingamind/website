import { existsSync, copyFileSync, mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

// Only stage files used by the rendered pages. Originals stay in the lab package.
export function prepareMedia(root, out, html) {
  const source = join(root, 'assets')
  mkdirSync(join(out, 'media'), {recursive: true})
  for (const family of ['lora', 'ibm-plex-sans']) {
    const dir = join(out, 'fonts', family)
    mkdirSync(dir, {recursive: true})
    const prefix = family === 'lora' ? 'Lora' : 'IBMPlexSans'
    for (const file of ['OFL.txt', ...['400Regular','400Regular_Italic','700Bold','700Bold_Italic'].map(face => prefix+'_'+face+'.ttf')]) {
      copyFileSync(join(source, 'fonts', family, file), join(dir, file))
    }
  }
  const cache = new Set()
  function transcode(input, file, options) {
    if (existsSync(file) && statSync(file).mtimeMs > Math.max(statSync(input).mtimeMs, statSync(new URL(import.meta.url)).mtimeMs)) return
    execFileSync('ffmpeg', ['-loglevel','error','-y','-i',input,'-an','-map_metadata','-1',...options,file])
  }
  for (const [,name] of html.matchAll(/\/media\/([\w.-]+)/g)) {
    if(cache.has(name)) continue
    cache.add(name)
    const file = join(out, 'media', name)
    const simulation = join('src/simulations',name)
    if (existsSync(simulation)) {
      copyFileSync(simulation,file)
    } else if(name === 'chicks.mp4') {
      transcode(join(source,'home/biological-cuddling-source.mp4'), file,
        ['-vf','scale=960:-2,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709','-c:v','libx264','-crf','24','-movflags','+faststart'])
    } else if(['record-chick.webp','build-robo-chick.webp','infant-headcam-recreation.webp'].includes(name)) {
      const folder = name.startsWith('infant') ? 'research/images' : 'home'
      transcode(join(source,folder,name.replace('.webp','.png')),file,['-vf','scale=1000:-1','-quality','90'])
    } else {
      const input = ['home','ddt/images','ddt/video','research/images','research/video']
        .map(folder => join(source,folder,name)).find(existsSync)
      if (!input) throw Error('Missing media: '+name)
      copyFileSync(input,file)
    }
  }
}
