import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

function luminance(hex) {
    const rgb = hex.match(/[a-f0-9]{2}/gi).map(pair => {
        const value = parseInt(pair, 16) / 255
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722
}

test('Link and muted text tokens retain readable contrast on the light palette', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    for (const token of ['primary-color', 'secondary-color', 'gray-color']) {
        const foreground = html.match(new RegExp('--' + token + ':\\s*(#[a-f0-9]{6});', 'i'))?.[1]
        assert.ok(foreground, token)
        for (const background of ['#ffffff','#f8f9fa','#f0f4f8','#e9ecef']) {
            const a = luminance(foreground), b = luminance(background)
            const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
            assert.ok(ratio >= 4.5, token + ' on ' + background + ': ' + ratio.toFixed(2))
        }
    }
})
