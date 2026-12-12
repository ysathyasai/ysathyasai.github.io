import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('About and contact columns can shrink and wrap enlarged text', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    for (const name of ['about-container', 'contact-container']) {
        const rule = html.match(new RegExp('\\.' + name + '\\s*\\{([^}]+)\\}'))?.[1]
        assert.ok(rule, name)
        assert.match(rule, /grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\);/)
        assert.match(rule, /overflow-wrap:\s*anywhere;/)
    }
    assert.match(html, /\.about-container,\s*\.contact-container\s*\{\s*grid-template-columns:\s*minmax\(0, 1fr\);/)
})
