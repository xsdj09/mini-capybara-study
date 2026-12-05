import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDeck, sampleDeck } from '../src/deck.js';

test('parses lines, trims, skips blanks, handles CRLF', () => {
  const r = parseDeck('  Q1 |  A1 \r\n\r\nQ2|A2\nQ3 | A3\nQ4 | A4\n');
  assert.equal(r.ok, true);
  assert.deepEqual(r.cards[0], { id: 'c1', question: 'Q1', answer: 'A1' });
  assert.equal(r.cards.length, 4);
  assert.deepEqual(r.errors, []);
});

test('says how many different answers are missing', () => {
  const r = parseDeck('a | Median\nb | median \nc | 56');
  assert.equal(r.ok, false);
  assert.equal(r.distinctAnswers, 2);
  assert.equal(r.missing, 2);
  assert.equal(r.message, 'Add 2 more different answers.');
  assert.equal(parseDeck('').missing, 4);
  assert.equal(parseDeck('a|1\nb|2\nc|3').message, 'Add 1 more different answer.');
});

test('reports bad lines with their line numbers', () => {
  const r = parseDeck('no separator\n | A\nQ | \na | b | c\nQ | A');
  assert.deepEqual(r.errors.map((e) => e.line), [1, 2, 3, 4]);
  assert.equal(r.cards.length, 1);
});

test('markup stays literal text', () => {
  assert.equal(parseDeck('<img src=x onerror=alert(1)> | <b>').cards[0].answer, '<b>');
});

test('sample deck', () => {
  assert.deepEqual(sampleDeck().map((c) => c.answer), ['Mitochondrion', 'Carbon dioxide', 'Median', '56']);
});
