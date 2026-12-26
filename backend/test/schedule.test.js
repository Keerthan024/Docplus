import test from 'node:test'
import assert from 'node:assert/strict'
import { calendar, normalizeTime } from '../services/schedule.js'

test('after closing in India the calendar still starts today and crosses a year boundary', () => {
  const days = calendar(Date.parse('2026-12-31T23:45:00+05:30'))
  assert.equal(days.length, 7)
  assert.deepEqual(days[0], { slotDate: '31_12_2026', times: [] })
  assert.equal(days[1].slotDate, '1_1_2027')
  assert.equal(days[1].times[0], '10:00')
  assert.equal(days[1].times.at(-1), '20:30')
  assert.equal(days[1].times.length, 22)
})
test('one hour notice and half-hour boundaries', () => {
  assert.equal(calendar(Date.parse('2026-12-26T11:30:00+05:30'))[0].times[0], '12:30')
  assert.equal(calendar(Date.parse('2026-12-26T11:30:01+05:30'))[0].times[0], '13:00')
})
test('legacy 12 and 24 hour slot labels refer to the same reservation', () => {
  for (const input of ['1:30 PM', '01:30 pm', '01:30\u202fpm', '13:30'])
    assert.equal(normalizeTime(input), '13:30')
  assert.equal(normalizeTime('12:00 pm'), '12:00')
  assert.equal(normalizeTime('12:00 am'), '00:00')
  for (const input of [null, 123, '15:00 PM', '25:00', '13:45']) assert.equal(normalizeTime(input), null)
})
