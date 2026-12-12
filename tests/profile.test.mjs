import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('The portfolio displays the full name in the title, header, hero and footer', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    assert.match(html, /<title>Yejju Sathya Sai - Portfolio<\/title>/)
    assert.match(html, /class="logo">Yejju Sathya Sai<\/a>/)
    assert.match(html, /<h1>Yejju Sathya Sai<\/h1>/)
    assert.match(html, /&copy; 2025 Yejju Sathya Sai\./)
    assert.doesNotMatch(html, /Y\. Sathya Sai/)
})
