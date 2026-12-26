import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dateLabel, timeLabel, slotInstant } from './schedule.js'
import { matchesSpecialty } from './specialties.js'

test('appointment labels stay in IST and preserve the AM/PM boundary', () => {
  assert.equal(slotInstant('1_1_2027', '10:00'), Date.parse('2027-01-01T04:30Z'))
  assert.equal(slotInstant('31_12_2026', '12:30 pm'), slotInstant('31_12_2026', '12:30'))
  assert.match(dateLabel('31_12_2026'), /31 Dec.*2026/)
  assert.match(timeLabel('20:30'), /8:30\s*pm/i)
})
test('directory matches specialty labels, doctor titles and partial queries', () => {
  assert.equal(matchesSpecialty('Pediatricians', 'pediatrics'), true)
  assert.equal(matchesSpecialty('Dermatologist', 'DERMATOLOGY'), true)
  assert.equal(matchesSpecialty('General physician', 'general'), true)
  assert.equal(matchesSpecialty('Neurologist', 'derma'), false)
})
