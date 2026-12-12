import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')

test('Section links keep native fragment history and offset the sticky header', () => {
    const html=read('index.html')
    assert.match(html, /scroll-padding-block-start: var\(--anchor-offset, 5rem\)/)
    assert.match(html, /prefers-reduced-motion: no-preference[\s\S]*scroll-behavior: smooth/)
    assert.match(html, /<script src="anchor-offset.js" defer><\/script>/)
    assert.doesNotMatch(html, /window\.scrollTo|anchor\.addEventListener\('click'/)
    for (const id of ['home','about','projects','blog','contact']) {
        assert.ok(html.includes('href="#'+id+'"'))
        assert.ok(html.includes('id="'+id+'"'))
    }
    const values = []
    let height=64.2, onResize
    const header={getBoundingClientRect: () => ({height})}
    const document={
        querySelector: () => header,
        documentElement: {style:{setProperty:(name,value)=>values.push([name,value])}}
    }
    vm.runInNewContext(read('anchor-offset.js'), {document,ResizeObserver:class{
        constructor(callback){onResize=callback}
        observe(element){assert.equal(element,header)}
    }})
    height=88.1
    onResize()
    assert.deepEqual(values,[['--anchor-offset','73px'],['--anchor-offset','97px']])
})
