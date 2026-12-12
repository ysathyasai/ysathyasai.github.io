import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('Project and writing card columns can shrink below 300 pixels', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    for (const selector of ['projects-grid', 'blog-posts']) {
        const rule = html.match(new RegExp('\\.' + selector + '\\s*\\{([^}]*)\\}'))
        assert.ok(rule, selector)
        assert.match(rule[1], /grid-template-columns:\s*repeat\(auto-fill, minmax\(min\(100%, 300px\), 1fr\)\);/)
    }
})
