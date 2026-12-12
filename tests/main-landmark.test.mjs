import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('An early keyboard skip link targets a focusable main landmark', () => {
    const html=readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    assert.match(html, /<body>\s*<a class="skip-link" href="#main-content">Skip to main content<\/a>/)
    assert.match(html, /\.skip-link:focus\s*\{[\s\S]*?transform: none/)
    assert.equal((html.match(/<main\b/g) ?? []).length, 1)
    const content=html.match(/<\/header>\s*<main id="main-content" tabindex="-1">([\s\S]+?)<\/main>\s*(?:<!-- Footer -->\s*)?<footer>/)?.[1]
    assert.ok(content)
    for (const id of ['home','about','projects','blog','contact']) {
        assert.match(content, new RegExp('<section id="'+id+'"'))
    }
})
