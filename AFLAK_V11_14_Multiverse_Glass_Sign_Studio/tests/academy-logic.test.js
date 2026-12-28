const test = require('node:test');
const assert = require('node:assert/strict');
const { winner, bestMove } = require('../assets/js/academy-logic.js');

test('recognizes row wins', () => { assert.deepEqual(winner(['X','X','X','','','','','','']), {mark:'X',line:[0,1,2]}); });
test('recognizes column wins', () => { assert.equal(winner(['O','','','O','','','O','','']).mark,'O'); });
test('recognizes a full-board draw', () => { assert.equal(winner(['X','O','X','X','O','O','O','X','X']).mark,'draw'); });
test('returns null for an open board', () => { assert.equal(winner(Array(9).fill('')),null); });
test('takes an immediate AI win', () => { const b=['O','O','','X','X','','','','']; assert.equal(bestMove(b,'O','X'),2); });
test('blocks an immediate human win', () => { const b=['X','X','','O','','','','','']; assert.equal(bestMove(b,'O','X'),2); });
test('does not change the caller board', () => { const b=['X','','','','O','','','','']; const before=[...b]; bestMove(b); assert.deepEqual(b,before); });
test('returns -1 when the game is already finished', () => { assert.equal(bestMove(['X','X','X','O','O','','','','']),-1); });
