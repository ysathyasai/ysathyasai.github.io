import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
test('Mobile menu initializes closed, restores focus on Escape, and resets across breakpoints', () => {
    const navEvents = {}, toggleEvents = {}, attributes = {}
    let onResize
    const document = {activeElement:null}
    const nav = {addEventListener: (type, callback) => navEvents[type] = callback, setAttribute() {}}
    const toggle = {
        closest: () => nav,
        addEventListener: (type, callback) => toggleEvents[type] = callback,
        setAttribute: (name, value) => attributes[name] = value,
        focus: () => document.activeElement = toggle
    }
    const link = {focus: () => document.activeElement = link}
    const links = {contains: el => el === link, querySelector: () => link}
    document.getElementById = id => id === 'hamburger' ? toggle : links
    const motion = {matches: true, addEventListener: (name, callback) => onResize = callback}
    vm.runInNewContext(read('navigation.js'), {document, matchMedia: () => motion})
    assert.equal(links.hidden, true)
    assert.equal(attributes['aria-expanded'], 'false')
    toggleEvents.click()
    assert.equal(links.hidden, false)
    assert.equal(attributes['aria-expanded'], 'true')
    link.focus()
    let stopped = false
    navEvents.keydown({key:'Escape', preventDefault: () => stopped = true})
    assert.equal(stopped, true)
    assert.equal(links.hidden, true)
    assert.equal(document.activeElement, toggle)
    motion.matches = false
    onResize()
    assert.equal(links.hidden, false)
    assert.equal(toggle.hidden, true)
    assert.equal(document.activeElement, link)
    motion.matches = true
    onResize()
    assert.equal(links.hidden, true)
    assert.equal(document.activeElement, toggle)
    const html = read('index.html')
    assert.match(html, /<nav class="nav-container" aria-label="Main navigation">/)
    assert.match(html, /aria-controls="navLinks" aria-expanded="false" hidden>\s*Menu/)
    assert.doesNotMatch(html, /id="navLinks"[^>]*\bhidden/)
    assert.match(html, /\.nav-links\[hidden\]\s*\{\s*display: none;/)
})
