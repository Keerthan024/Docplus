import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import mongoose from 'mongoose'
import { requireDatabase } from '../config/mongodb.js'

test('a failed connection returns a retryable response and the next request reconnects', async (t) => {
  const connect = t.mock.method(mongoose, 'connect', async () => {
    throw new Error('Private connection details')
  })
  const app = express()
  app.get('/api/test', requireDatabase, (req, res) => res.json({ success: true }))
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port + '/api/test'
  const failed = await fetch(url)
  assert.equal(failed.status, 503)
  assert.equal(failed.headers.get('retry-after'), '10')
  assert.doesNotMatch(await failed.text(), /Private connection details/)
  connect.mock.mockImplementation(async () => mongoose)
  const retry = await fetch(url)
  assert.equal(retry.status, 200)
  assert.deepEqual(await retry.json(), { success: true })
  assert.equal(connect.mock.callCount(), 2)
})
