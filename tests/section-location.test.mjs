import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
test('Section tracking marks one location and coalesces scroll updates', () => {
    const events = {}, frames = [], calls = []
    const tops = [0, 800, 1200]
    const ids = ['home','projects','contact']
    let queries = 0
    const links = ids.map(id => ({
        hash: '#'+id,
        setAttribute:(key,value)=>calls.push([id,key,value]),
        removeAttribute:key=>calls.push([id,key]),
        classList:{add() {},remove() {}}
    }))
    const header={
        querySelectorAll:()=>{queries++;return links},
        getBoundingClientRect:()=>({bottom:64})
    }
    const doc={
        querySelector:()=>header,
        getElementById:id=>({getBoundingClientRect:()=>({top:tops[ids.indexOf(id)]})}),
        documentElement:{scrollHeight:1800}
    }
    const win={scrollY:0,innerHeight:600,addEventListener:(name,listener)=>events[name]=listener}
    vm.runInNewContext(read('section-location.js'), {window:win,document:doc,requestAnimationFrame:cb=>frames.push(cb)})
    events.scroll()
    events.scroll()
    assert.equal(frames.length,1)
    frames.shift()()
    events.resize()
    frames.shift()()
    assert.deepEqual(calls,[['home','aria-current','location']])
    tops[0] = -730; tops[1]=70
    events.hashchange()
    frames.shift()()
    assert.deepEqual(calls.slice(1),[['home','aria-current'],['projects','aria-current','location']])
    win.scrollY=1200
    events.scroll()
    frames.shift()()
    assert.deepEqual(calls.slice(3),[['projects','aria-current'],['contact','aria-current','location']])
    assert.equal(queries,1)
    assert.match(read('index.html'), /<script src="section-location.js" defer><\/script>/)
})
