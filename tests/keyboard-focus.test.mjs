import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('Keyboard focus is visible on links, buttons and fields including forced colors', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    assert.match(html, /:is\(a, button, input, textarea\):focus-visible\s*\{\s*outline:\s*3px solid #164583;\s*outline-offset:\s*2px;\s*box-shadow:\s*0 0 0 2px white;/)
    assert.match(html, /@media \(forced-colors: active\)\s*\{\s*:is\(a, button, input, textarea\):focus-visible\s*\{\s*outline-color:\s*Highlight;/)
    assert.match(html, /\.skip-link:focus\s*\{\s*transform:\s*none;/)
})
