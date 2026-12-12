import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('Decorative icons use local symbols and stay out of accessible link names', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    const symbols = [...html.matchAll(/<symbol id="(icon-[a-z-]+)"/g)].map(match => match[1])
    const uses = [...html.matchAll(/<svg class="icon" aria-hidden="true" focusable="false"><use href="#(icon-[a-z-]+)"\/><\/svg>/g)].map(match => match[1])
    assert.equal(symbols.length, 9)
    assert.equal(new Set(symbols).size, symbols.length)
    assert.equal(uses.length, 16)
    assert.deepEqual(new Set(uses), new Set(symbols))
    assert.doesNotMatch(html, /font-awesome|<i class="fa/)
})
