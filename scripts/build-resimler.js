// Resimler galerisi: her resme küçük kopya + ölçü.
//   public/resimler/<ad>.jpg -> public/resimler/kucuk/<ad>.webp (720 px)
//   resimler.json kaydına w, h, thumb yazar; duvar küçük kopyayı, büyük görünüm aslını yükler.
// cwebp ve sips yerelde (macOS) var, Vercel'de yok: orada sessizce geçer, depodaki kopyalar kullanılır.
import { execFile, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const pub = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const listFile = join(pub, 'resimler.json')
const WIDTH = 720

try {
  execFileSync('cwebp', ['-version'], { stdio: 'ignore' })
  execFileSync('sips', ['--version'], { stdio: 'ignore' })
} catch {
  console.log('[resimler] cwebp/sips yok, var olan küçük kopyalar kullanılıyor')
  process.exit(0)
}

const items = JSON.parse(readFileSync(listFile, 'utf8'))
mkdirSync(join(pub, 'resimler', 'kucuk'), { recursive: true })

let made = 0
async function build(it) {
  const src = join(pub, 'resimler', it.file)
  const thumb = `kucuk/${parse(it.file).name}.webp`
  const out = join(pub, 'resimler', thumb)
  const fresh = existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs
  if (fresh && it.thumb === thumb && it.w && it.h) return
  const { stdout } = await run('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', src])
  const w = Number(/pixelWidth: (\d+)/.exec(stdout)?.[1])
  const h = Number(/pixelHeight: (\d+)/.exec(stdout)?.[1])
  if (!w || !h) throw new Error(`ölçü okunamadı: ${it.file}`)
  const resize = w > WIDTH ? ['-resize', String(WIDTH), '0'] : []
  await run('cwebp', ['-quiet', '-q', '78', ...resize, src, '-o', out])
  Object.assign(it, { w, h, thumb })
  made++
}

const queue = [...items]
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) await build(queue.shift())
  }),
)

const line = (it) =>
  `  { ${Object.entries(it).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')} }`
if (made) writeFileSync(listFile, `[\n${items.map(line).join(',\n')}\n]\n`)
console.log(`[resimler] ${items.length} resim, ${made} küçük kopya üretildi`)
