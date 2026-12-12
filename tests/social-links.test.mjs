import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

test('Social links have visible names and preserve destinations without icon fonts', () => {
    const html=readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    const groups=[...html.matchAll(/<div class="social-links" role="group"[^>]*>([\s\S]*?)<\/div>/g)]
    assert.equal(groups.length,2)
    const links=[
        ['https://github.com/ysathyasai','GitHub'],
        ['https://medium.com/@ysathyasai','Medium'],
        ['https://kaggle.com/yejjusathyasai','Kaggle'],
        ['https://x.com/ysathyasai','X']
    ]
    for (const [,group] of groups) {
        for (const [href,label] of links) {
            assert.ok(group.includes('<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+'</a>'))
        }
        assert.doesNotMatch(group, /<i\b/)
    }
    assert.match(html,/\.social-links\s*\{[^}]*flex-wrap: wrap/)
    assert.match(html,/\.social-links a\s*\{[^}]*min-height: 44px/)
})
