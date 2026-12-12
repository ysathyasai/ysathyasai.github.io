import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('With JavaScript off the visible navigation scrolls out of the way', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    assert.match(html, /<head>[\s\S]*?<noscript>\s*<style>\s*header\s*\{\s*position: static;\s*\}\s*html\s*\{\s*scroll-padding-block-start: 0;\s*\}\s*<\/style>\s*<\/noscript>\s*<\/head>/)
    assert.match(html, /header\s*\{[^}]*position: sticky;/)
    assert.doesNotMatch(html, /id="navLinks"[^>]*\bhidden/)
})
