import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('Project and writing cards lift only when reduced motion is not requested', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    assert.match(html, /\.project-card:hover,\s*\.blog-card:hover\s*\{\s*box-shadow:[^}]+\}/)
    assert.match(html, /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.project-card,\s*\.blog-card\s*\{\s*transition: transform[^}]+\}\s*\.project-card:hover,\s*\.blog-card:hover\s*\{\s*transform: translateY\(-5px\);\s*\}/)
    assert.equal((html.match(/translateY\(-5px\)/g) || []).length, 1)
})
