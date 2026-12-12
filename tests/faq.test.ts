import assert from 'node:assert/strict'
import test from 'node:test'

import { getHomeFaqs, getListedFaqs, type FaqRow } from '../src/lib/faq-utils.ts'

function faq(id: string, overrides: Partial<FaqRow> = {}): FaqRow {
  return {
    id,
    question: `question ${id}`,
    answer: `answer ${id}`,
    case_id: null,
    is_global: true,
    case_studies: null,
    ...overrides,
  }
}

const published = { status: 'published' }

test('global FAQs linked to a published case are listed on /faq', () => {
  const rows = [
    faq('general'),
    faq('linked', { case_id: 'c1', case_studies: published }),
  ]

  assert.deepEqual(getListedFaqs(rows).map((row) => row.id), ['general', 'linked'])
})

test('case-only FAQs stay on their case page', () => {
  const rows = [faq('case-only', { case_id: 'c1', is_global: false, case_studies: published })]

  assert.deepEqual(getListedFaqs(rows), [])
})

test('general FAQs are listed even when not marked global', () => {
  assert.equal(getListedFaqs([faq('general', { is_global: false })]).length, 1)
})

test('FAQs of unpublished or hidden cases are never listed', () => {
  const rows = [
    faq('draft', { case_id: 'c1', case_studies: { status: 'draft' } }),
    // RLS hides the case row from anonymous visitors, so the relation is null.
    faq('hidden', { case_id: 'c2', case_studies: null }),
  ]

  assert.deepEqual(getListedFaqs(rows), [])
})

test('accepts the case relation returned as an array', () => {
  const rows = [faq('linked', { case_id: 'c1', case_studies: [published] })]

  assert.equal(getListedFaqs(rows).length, 1)
})

test('the home preview is a subset of /faq, so "view all" never hides one', () => {
  const rows = [
    faq('a', { is_global: false }),
    ...['b', 'c', 'd', 'e', 'f', 'g'].map((id) =>
      faq(id, { case_id: id, case_studies: published }),
    ),
  ]
  const listed = getListedFaqs(rows)
  const home = getHomeFaqs(listed)

  assert.deepEqual(home.map((row) => row.id), ['b', 'c', 'd', 'e', 'f'])
  assert.ok(home.every((row) => listed.includes(row)))
})
