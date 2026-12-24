const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { JSDOM } = require('jsdom')
const { setTimeout: delay } = require('node:timers/promises')

test('standalone demo filters projects, updates progress and resets', async () => {
  const { window } = new JSDOM(readFileSync('netlify-demo/index.html', 'utf8'), {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
  })
  const doc = window.document
  const check = async (assertion) => {
    for (let i = 0; i < 100; i++) {
      try {
        return assertion()
      } catch (error) {
        if (i === 99) throw error
        await delay(20)
      }
    }
  }
  const rows = () => doc.querySelectorAll('button.row')
  try {
    await check(() => assert.equal(rows().length, 6))
    assert.equal(doc.querySelector('nav b').textContent, 'StudioK')
    const review = [...doc.querySelectorAll('.tabs button')].find((b) =>
      b.textContent.includes('Review'),
    )
    review.click()
    await check(() => assert.equal(rows().length, 1))
    assert.equal(doc.querySelector('h2').textContent, 'Booking platform')
    doc.querySelector('button.task[aria-pressed="false"]').click()
    await check(() => assert.match(doc.querySelector('aside .line').textContent, /5\s*\/\s*5/))
    doc.querySelector('nav button').click()
    await check(() => assert.equal(rows().length, 6))
    const input = doc.querySelector('input')
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(
      input,
      'kota',
    )
    input.dispatchEvent(new window.Event('input', { bubbles: true }))
    await check(() => assert.equal(rows().length, 2))
  } finally {
    window.close()
  }
})
