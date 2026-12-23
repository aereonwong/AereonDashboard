// The Instagram page's headline: it names a winning hook only when one really wins.
import test from 'node:test'
import assert from 'node:assert/strict'
import { verdict, HOOKS } from '../lib/v3/lab-math.ts'

const hook = HOOKS.find(h => h.key !== 'plain').key
const posts = (hookReach, plainReach) =>
  [...Array(12)].map((_, i) => ({ id: String(i), reach: i % 2 ? hookReach : plainReach, hookType: i % 2 ? hook : 'plain' }))

test('a clear winner is headlined with its multiple', () => assert.match(verdict(posts(3000, 1000)).lead, /3\.0× further/))
test('a tie is not called a win', () => {
  assert.equal(verdict(posts(1000, 1000)).lead, 'No hook clearly wins')
  assert.match(verdict(posts(500, 1000)).detail, /less far than/)
})
