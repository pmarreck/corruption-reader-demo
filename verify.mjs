// Validate the shipped page directly, including the two bundled modules.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const html = readFileSync('index.html', 'utf8')
assert.doesNotMatch(html, /@@[A-Z]+@@|<script[^>]+src=/)
assert.match(html, /<meta property="og:image" content="https:\/\/pmarreck.github.io\/corruption-reader-demo\/preview.png">/)
for (const [name, width, height] of [['icon',180,180], ['preview',1200,630]]) {
  const png = readFileSync(name + '.png')
  assert.equal(png.subarray(0,8).toString('hex'), '89504e470d0a1a0a')
  assert.equal(png.readUInt32BE(16), width)
  assert.equal(png.readUInt32BE(20), height)
  if (name === 'icon') assert.ok(html.includes('data:image/png;base64,' + png.toString('base64')))
}

const catalog = JSON.parse(html.match(/<script id="catalog" type="application\/json">([\s\S]+?)<\/script>/)[1])
assert.equal(catalog.profiles.length, 9)
assert.equal(new Set(catalog.pb.glyphs).size, 256)
const binaries = [...html.matchAll(/'(AGFzbQ[A-Za-z0-9+/=]+)'/g)].map(m => Buffer.from(m[1], 'base64'))
assert.equal(binaries.length, 2)
const source = html.match(/<script type="module">([\s\S]+?)const flags = document/)[1]
const {reader, replay} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
const api = await reader(...binaries)
const first = replay(api, catalog.profiles[0], 42, catalog.source)
assert.deepEqual([...first.bytes], catalog.example)
assert.notDeepEqual(replay(api, catalog.profiles[0], 100, catalog.source).bytes, first.bytes)
const swap = catalog.profiles.find(p => p.name === 'swap_ends')
assert.equal(Buffer.from(replay(api, swap, 42, 'READ ME').bytes).toString(), 'DEAR EM')
