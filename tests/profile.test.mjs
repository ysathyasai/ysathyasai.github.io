import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('The portfolio uses the full name and separates current and prior education', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    assert.match(html, /<title>Yejju Sathya Sai - Portfolio<\/title>/)
    assert.match(html, /class="logo">Yejju Sathya Sai<\/a>/)
    assert.match(html, /<h1>Yejju Sathya Sai<\/h1>/)
    assert.match(html, /&copy; 2025 Yejju Sathya Sai\./)
    assert.match(html, /id="home"[\s\S]*?B\.Tech CSE \(AI &amp; ML\) student at VNRVJIET\./)
    assert.match(html, /I'm pursuing a B\.Tech[^<]+\(VNRVJIET\)\. Before that, I studied AI &amp; ML at the Government Institute of Electronics, Secunderabad, for my diploma\./)
    assert.doesNotMatch(html, /third-year diploma student|Y\. Sathya Sai/i)
})
