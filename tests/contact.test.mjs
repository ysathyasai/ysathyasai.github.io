import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

function fixture(values) {
    const listeners = {}
    let active = null
    const fields = Object.fromEntries(['name','email','message'].map(name => [name, {
        setAttribute(key, value) { this[key] = value },
        removeAttribute(key) { delete this[key] },
        focus() { active = name }
    }]))
    const form = {
        hidden: true, elements: {namedItem: name => fields[name]},
        addEventListener: (name, handler) => listeners[name] = handler
    }
    const draft = {hidden: true, removeAttribute: name => delete draft[name]}
    const status = {textContent: ''}
    const elements = {'contact-form': form, 'contact-draft-link': draft, 'contact-draft-status': status}
    vm.runInNewContext(read('contact.js'), {
        document: {getElementById: id => elements[id]},
        FormData: class {
            constructor(target) { assert.equal(target, form) }
            get(name) { return values[name] }
        }
    })
    return {form, draft, status, listeners, fields, active: () => active}
}

test('Contact uses a local draft and does not expose an inactive form without JavaScript', () => {
    const html = read('index.html')
    assert.match(html, /<form id="contact-form" method="post"[^>]*\bhidden>/)
    assert.match(html, /<script src="contact.js" defer><\/script>/)
    assert.match(html, /href="mailto:ysathyasai\.dev@gmail\.com"/)
    assert.doesNotMatch(html, /this\.reset\(\)|the form submission is not actually processed/)
    assert.doesNotMatch(read('contact.js'), /\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage)\b/)
})

test('Prepared contact draft preserves input and encodes characters as message text', () => {
    const f = fixture({name:' A & B ',email:'person@example.test',message:'Hi?\nNext line & more.'})
    let prevented = false
    f.listeners.submit({preventDefault(){ prevented = true }})
    assert.equal(prevented, true)
    assert.equal(f.form.hidden, false)
    assert.equal(f.draft.hidden, false)
    const url = new URL(f.draft.href)
    assert.equal(url.pathname, 'ysathyasai.dev@gmail.com')
    assert.deepEqual([...url.searchParams.keys()], ['subject','body'])
    assert.equal(url.searchParams.get('subject'), 'Portfolio message from A & B')
    assert.equal(url.searchParams.get('body'), 'Hi?\nNext line & more.\n\nFrom: A & B (person@example.test)')
    assert.equal(f.status.textContent, 'Draft ready. Nothing has been sent.')
    f.listeners.input({target: f.fields.name})
    assert.equal(f.draft.hidden, true)
    assert.equal(f.draft.href, undefined)
})

test('Blank contact text cannot prepare a draft', () => {
    const f = fixture({name:'A',email:'person@example.test',message:'   '})
    f.listeners.submit({preventDefault(){}})
    assert.equal(f.draft.hidden, true)
    assert.match(f.status.textContent, /Enter your message/)
})

test('Whitespace-only contact fields receive focus and clear errors when edited', () => {
    const values = {name:'  ',email:'person@example.test',message:'  '}
    const f = fixture(values)
    f.listeners.submit({preventDefault(){}})
    assert.equal(f.active(), 'name')
    assert.equal(f.fields.name['aria-invalid'], 'true')
    assert.match(f.status.textContent, /Enter your name/)
    f.listeners.input({target: f.fields.email})
    assert.match(f.status.textContent, /Enter your name/)
    values.name = 'Sample'
    f.listeners.input({target: f.fields.name})
    assert.equal(f.fields.name['aria-invalid'], undefined)
    assert.equal(f.status.textContent, '')
    f.listeners.submit({preventDefault(){}})
    assert.equal(f.active(), 'message')
    assert.equal(f.fields.message['aria-invalid'], 'true')
    values.message = 'Synthetic draft'
    f.listeners.input({target: f.fields.message})
    f.listeners.submit({preventDefault(){}})
    assert.equal(f.fields.message['aria-invalid'], undefined)
    assert.equal(f.draft.hidden, false)
})
