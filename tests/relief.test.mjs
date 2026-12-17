import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDepthGeometry } from '../src/relief.js'

test('photo relief preserves image orientation and separates near and far points', () => {
  const pixels = new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255])
  const geometry = createDepthGeometry(pixels, 2, 2)
  const positions = geometry.attributes.position
  assert.ok(positions.getZ(0) > positions.getZ(320))
  assert.equal(positions.getZ(320), 0)
  assert.equal(positions.getZ(216 * 321), 0)
  geometry.dispose()
})
