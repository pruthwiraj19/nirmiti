import { cp, mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { build } from 'esbuild'
import path from 'node:path'

const site = 'build/site'
await mkdir(site, { recursive: true })
for (const name of await readdir(site)) if (/^redesign-[a-f0-9]{12}\.(js|css)$/.test(name)) await unlink(`${site}/${name}`)
await cp('web', site, { recursive: true })
const translations = JSON.parse(await readFile('src/translations.json', 'utf8'))
const phrases = ['MADE FOR THE WAY YOU BUILD', 'A little planning.', 'A place of your own.', 'From the first sketch to the final detail, make your next decision with confidence.', 'YOUR HOME, YOUR JOURNEY', 'A HOME BEGINS WITH AN IDEA', 'Three dimensional model of a home. Use left and right arrow keys to rotate.']
const planLabels = { hi: 'मुफ्त में घर की योजना बनाएं', mr: 'मोफत घराची योजना करा', bn: 'বিনামূল্যে বাড়ির পরিকল্পনা করুন', te: 'ఉచితంగా ఇంటి ప్రణాళిక రూపొందించండి', ta: 'இலவசமாக வீட்டைத் திட்டமிடுங்கள்', gu: 'મફતમાં ઘરની યોજના બનાવો' }
for (const [language, values] of Object.entries(translations)) {
  const file = `${site}/locale/${language}.json`
  const dictionary = JSON.parse(await readFile(file, 'utf8'))
  phrases.forEach((phrase, index) => { dictionary[phrase] = values[index] })
  dictionary['Plan a home for free'] = planLabels[language]
  await writeFile(file, JSON.stringify(dictionary))
}
await build({
  entryPoints: ['src/redesign.jsx'], bundle: true, minify: true,
  format: 'esm', target: 'es2020', outfile: `${site}/redesign.js`,
  loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' },
  external: ['home.jpg'],
  assetNames: 'fonts/[name]-[hash]',
})
const fingerprint = async file => createHash('sha256').update(await readFile(file)).digest('hex').slice(0,12)
const jsName = `redesign-${await fingerprint(`${site}/redesign.js`)}.js`
const cssName = `redesign-${await fingerprint(`${site}/redesign.css`)}.css`
await rename(`${site}/redesign.js`, `${site}/${jsName}`)
await rename(`${site}/redesign.css`, `${site}/${cssName}`)
for (const file of ['index.html', 'home.html']) {
  const name = `${site}/${file}`
  let html = await readFile(name, 'utf8')
  if (file === 'index.html') html = html.replace('<div id=demo hidden>', '<div id=demo hidden><div id="nirmiti-feature"></div>')
  else html = html.replace(/<main>\s*<section>/, '<main>\n<div id="nirmiti-feature"></div>\n<section>')
  await writeFile(name, html.replace('</html>', `<link rel="stylesheet" href="${cssName}"><script type="module" src="${jsName}"></script></html>`))
}
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' }
const assets = {}
async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) await collect(file)
    else assets[path.relative(site, file).replaceAll('\\', '/')] = [mime[path.extname(file)] || 'application/octet-stream', (await readFile(file)).toString('base64')]
  }
}
await collect(site)
await mkdir('build/worker/.openai', { recursive: true })
await mkdir('build/worker/server', { recursive: true })
await writeFile('build/worker/server/index.js', (await readFile('worker.mjs', 'utf8')) + '\nconst assets=' + JSON.stringify(assets))
await cp('.openai/hosting.json', 'build/worker/.openai/hosting.json')
