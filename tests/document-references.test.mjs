import assert from 'node:assert/strict'
import {readFileSync, statSync} from 'node:fs'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const html = readFileSync(new URL('index.html', root), 'utf8')

// A source check for this hand-authored page's quoted attributes. It does not
// replace a browser DOM or a full HTML validator.
function elements(source) {
    const markup = source.replace(/<!--[\s\S]*?-->/g, '')
        .replace(/(<(?:script|style)\b[^>]*>)[\s\S]*?(<\/(?:script|style)>)/gi, '$1$2')
    return [...markup.matchAll(/<([a-z][\w-]*)\b((?:"[^"]*"|'[^']*'|[^"'<>])*)>/gi)].map(([,tag,body]) => ({
        tag: tag.toLowerCase(),
        attrs: Object.fromEntries([...body.matchAll(/\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
            .map(([,key,double,single]) => [key.toLowerCase(), double ?? single]))
    }))
}

function badReferences(records) {
    const ids = new Map()
    const errors = []
    for (const {attrs: {id}} of records) {
        if (id === undefined) continue
        if (ids.has(id)) errors.push('duplicate id: ' + id)
        ids.set(id, true)
    }
    for (const {tag,attrs} of records) {
        const references = ['for','aria-controls','aria-describedby','aria-labelledby']
            .flatMap(name => attrs[name] ? attrs[name].trim().split(/\s+/).map(id => [name,id]) : [])
        if (['a','use'].includes(tag) && attrs.href?.startsWith('#')) {
            references.push(['href',decodeURIComponent(attrs.href.slice(1))])
        }
        for (const [name,id] of references) {
            if (!ids.has(id)) errors.push(name + ' references missing id: ' + id)
        }
    }
    return errors
}

test('Portfolio anchors, form labels and ARIA references point to unique IDs', () => {
    const records = elements(html)
    assert.ok(records.some(({tag,attrs}) => tag === 'main' && attrs.id === 'main-content'))
    assert.deepEqual(badReferences(records), [])
    assert.deepEqual(badReferences(elements(`
        <!-- <p id="same"> -->
        <style>p::before { content: '<a href="#fake">'; }</style>
        <p id="same"></p><p id='same'></p><a href="#missing">Fixture</a>
        <label for="field">Fixture</label><button aria-controls="panel same"></button>
    `)), [
        'duplicate id: same',
        'href references missing id: missing',
        'for references missing id: field',
        'aria-controls references missing id: panel'
    ])
})

test('Each portfolio script resolves to a local source file', () => {
    const scripts = elements(html).filter(({tag,attrs}) => tag === 'script' && attrs.src)
    assert.ok(scripts.length >= 4)
    for (const {attrs: {src}} of scripts) {
        assert.match(src, /^[\w-]+\.js$/)
        assert.ok(statSync(new URL(src, root)).isFile(), src)
    }
})
