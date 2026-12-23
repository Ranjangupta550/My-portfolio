import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resumeDownload, resumeView } from '../src/lib/resume.js'

test('every kind of Drive link shows and downloads the same file', () => {
  const id = '1AbC_dEfGhIjKlMnOpQrStUvWxYz-12345'
  for (const link of [`https://drive.google.com/file/d/${id}/view?usp=sharing`, `https://drive.google.com/open?id=${id}`, `https://drive.google.com/uc?id=${id}&export=view`]) {
    assert.equal(resumeDownload(link), `https://drive.google.com/uc?export=download&id=${id}`)
    assert.equal(resumeView(link), `https://drive.google.com/file/d/${id}/preview`)
  }
})
test('other links are left alone, and no link means no button', () => {
  for (const f of [resumeDownload, resumeView]) {
    assert.equal(f('/resume.pdf'), '/resume.pdf')
    assert.equal(f('https://example.com/d/short'), 'https://example.com/d/short')
    assert.equal(f(''), null)
  }
})
