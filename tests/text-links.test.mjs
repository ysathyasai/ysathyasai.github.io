import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('Writing and email action links are underlined with larger touch targets', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    const rule = html.match(/#blog \.text-center a,\s*\.contact-item a,\s*#contact-draft-link:not\(\[hidden\]\)\s*\{([^}]+)\}/)?.[1]
    assert.ok(rule)
    assert.match(rule, /min-height:\s*44px;/)
    assert.match(rule, /text-decoration:\s*underline;/)
    assert.match(rule, /overflow-wrap:\s*anywhere;/)
    assert.match(html, /<a id="contact-draft-link" hidden>/)
})
