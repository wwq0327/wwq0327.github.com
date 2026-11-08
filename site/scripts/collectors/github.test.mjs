import test from 'node:test';
import assert from 'node:assert/strict';
import { collect } from './github.mjs';

const config = { repositories: ['owner/repo'] };
const mock = (release = [], status = 200, sha = 'abc') => async url => ({ ok: status === 200, status, json: async () => url.includes('/readme') ? { sha, html_url: 'https://github.com/owner/repo/blob/main/README.md', encoding: 'base64', content: Buffer.from('README').toString('base64') } : url.includes('/releases') ? release : { id: 1, pushed_at: '2026-01-01T00:00:00Z' } });
const release = { id: 3, name: 'v1', tag_name: 'v1', body: 'notes', published_at: '2026-01-02T00:00:00Z', html_url: 'https://github.com/owner/repo/releases/tag/v1' };
test('baseline, additions, modifications and repeat are distinct', async () => {
  const a = await collect(config, {}, mock(), 'a');
  assert.equal(a.results[0].status, 'baseline'); assert.deepEqual(a.results[0].changes, []);
  const b = await collect(config, a.state, mock([release], 200, 'def'), 'b');
  assert.deepEqual(b.results[0].changes.map(x => x.type), ['modified', 'added']);
  const c = await collect(config, b.state, mock([release], 200, 'def'), 'c');
  assert.deepEqual(c.results[0].changes, []);
  const d = await collect(config, c.state, mock([{ ...release, body: 'changed' }], 200, 'def'), 'd');
  assert.equal(d.results[0].changes[0].type, 'modified');
});
test('404 and rate limits preserve successful snapshot', async () => {
  const a = await collect(config, {}, mock(), 'a');
  for (const status of [404, 403, 429]) {
    const b = await collect(config, a.state, mock([], status), 'b');
    assert.equal(b.results[0].error, `HTTP ${status}`); assert.deepEqual(b.state, a.state);
  }
});
test('missing releases are flagged, not deleted from the site', async () => {
  const a = await collect(config, {}, mock([release]), 'a');
  const b = await collect(config, a.state, mock(), 'b');
  assert.deepEqual(b.results[0].missing, ['github:1:release:3']);
});
test('reads all release pages', async () => {
  const many = Array.from({ length: 100 }, (_, i) => ({ ...release, id: i + 1 }));
  const fetcher = async url => url.includes('page=2') ? { ok: true, json: async () => [{ ...release, id: 101 }] } : mock(many)(url);
  const result = await collect(config, {}, fetcher, 'a');
  assert.equal(result.state.repositories['owner/repo'].items.length, 102);
});
