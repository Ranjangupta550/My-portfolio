import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resumeLink } from '../src/lib/resume.js'

test('every kind of Drive link becomes the same download link', () => {
  const id = '1AbC_dEfGhIjKlMnOpQrStUvWxYz-12345'
  const want = `https://drive.google.com/uc?export=download&id=${id}`
  for (const link of [`https://drive.google.com/file/d/${id}/view?usp=sharing`, `https://drive.google.com/open?id=${id}`, `https://drive.google.com/uc?id=${id}&export=view`]) assert.equal(resumeLink(link), want)
})
test('other links are left alone, and no link means no button', () => {
  assert.equal(resumeLink('/resume.pdf'), '/resume.pdf')
  assert.equal(resumeLink('https://example.com/d/short'), 'https://example.com/d/short')
  assert.equal(resumeLink(''), null)
})
