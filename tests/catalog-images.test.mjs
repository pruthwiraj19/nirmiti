import { test } from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import vm from 'node:vm'

test('every catalogue option has an available and appropriately labelled image', async () => {
  const source = await readFile(new URL('../web/app.js', import.meta.url), 'utf8')
  const code = source.slice(0, source.indexOf('let cart='))
  const catalog = vm.runInNewContext(`${code}\n({ data, brands, productImage, guide, cover })`)
  for (let i = 0; i < catalog.data.length; i++) {
    const image = catalog.productImage(i)
    await access(new URL('../web/' + image.url, import.meta.url))
    assert.match(catalog.guide(i), /<img /)
    if (image.illustrative) assert.match(catalog.guide(i), /Illustrative image/)
    else assert.ok(image.source, `Missing manufacturer source for ${catalog.data[i][1]}`)
  }
  for (const brand of catalog.brands) assert.match(catalog.cover(brand.ids, brand), /<img /)
  assert.equal(catalog.productImage(50).url, 'products/illustration-socket.png')
  assert.equal(catalog.productImage(51).url, 'p4.jpg')
  assert.equal(catalog.productImage(55).url, 'products/illustration-breaker.png')
})
