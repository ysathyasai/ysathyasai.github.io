import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const html = readFileSync(new URL('index.html', root), 'utf8')

// Small source scanner for the quoted attributes used by this page. It
// deliberately leaves full HTML validation to a real parser.
function elements(source) {
    const lower = source.toLowerCase()
    const records = []
    const space = ch => ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n'
    const word = ch => ch !== undefined && /[a-z0-9_:-]/i.test(ch)
    let pos = 0
    while (pos < source.length) {
        if (source[pos++] !== '<') continue
        if (source.startsWith('!--', pos)) {
            const end = source.indexOf('-->', pos + 3)
            pos = end === -1 ? source.length : end + 3
            continue
        }
        if (!word(source[pos])) continue
        const tagStart = pos
        while (word(source[pos])) pos++
        const tag = lower.slice(tagStart, pos)
        const attrs = Object.create(null)
        while (pos < source.length && source[pos] !== '>') {
            if (!word(source[pos])) {
                pos++
                continue
            }
            const keyStart = pos
            while (word(source[pos])) pos++
            const key = lower.slice(keyStart, pos)
            while (space(source[pos])) pos++
            if (source[pos] !== '=') continue
            pos++
            while (space(source[pos])) pos++
            const quote = source[pos]
            if (quote !== '"' && quote !== "'") {
                while (pos < source.length && !space(source[pos]) && source[pos] !== '>') pos++
                continue
            }
            const valueStart = ++pos
            while (pos < source.length && source[pos] !== quote) pos++
            attrs[key] = source.slice(valueStart, pos)
            pos++
        }
        records.push({tag,attrs})
        pos++
        if (tag === 'script' || tag === 'style') {
            const end = lower.indexOf('</' + tag + '>', pos)
            pos = end === -1 ? source.length : end + tag.length + 3
        }
    }
    return records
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
            references.push(['href',attrs.href.slice(1)])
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
    const localScripts = new Set(readdirSync(root, {withFileTypes:true})
        .filter(entry => entry.isFile() && entry.name.endsWith('.js')).map(entry => entry.name))
    for (const {attrs: {src}} of scripts) assert.ok(localScripts.has(src), src)
})
