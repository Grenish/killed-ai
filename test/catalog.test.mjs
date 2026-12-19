import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../app/catalog.json', import.meta.url)));

test('records have unique IDs, usable sources and supported dates', () => {
  assert.equal(new Set(data.map(r => r.id)).size, data.length);
  for (const r of data) {
    assert.match(r.id, /^[a-z0-9-]+$/);
    for (const k of ['name', 'provider', 'scope', 'description', 'source']) assert.ok(r[k]?.trim(), r.id + ':' + k);
    assert.equal(new URL(r.source).protocol, 'https:');
    assert.ok(['retired','scheduled','announced'].includes(r.status));
    assert.ok(['model','product','feature'].includes(r.kind));
    assert.match(r.date, /^(|\d{4}(-\d{2}(-\d{2})?)?)$/);
    if (r.status === 'scheduled') assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/);
    if (r.date.length === 10) assert.equal(new Date(r.date).toISOString().slice(0,10), r.date);
  }
});

test('launch catalog includes the requested providers and distinct surfaces', () => {
  for (const p of ['OpenAI', 'Google', 'Anthropic', 'xAI']) assert.ok(data.some(r => r.provider === p));
  const four = data.filter(r => r.name === 'GPT-4o');
  assert.equal(four.length, 2);
  assert.notEqual(four[0].status, four[1].status);
  assert.notEqual(four[0].scope, four[1].scope);
  assert.ok(data.some(r => r.status === 'announced' && !r.date));
});

test('the Sora memorial keeps the app and API sunsets separate', () => {
  assert.equal(data.find(r => r.id === 'sora').date, '2026-04-26');
  assert.equal(data.find(r => r.id === 'sora-api').date, '2026-09-24');
});
