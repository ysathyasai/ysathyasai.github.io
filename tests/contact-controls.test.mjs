import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('Contact controls inherit text size and provide at least 44 pixels of height', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    assert.match(html, /#contact-form :is\(input, textarea, button\)\s*\{\s*width: 100%;\s*min-height: 44px;\s*font: inherit;/)
    assert.match(html, /#contact-form :is\(input, textarea\)\s*\{[^}]*border: 1px solid var\(--gray-color\);/)
    assert.match(html, /<button type="submit" class="btn">Prepare email draft<\/button>/)
})
