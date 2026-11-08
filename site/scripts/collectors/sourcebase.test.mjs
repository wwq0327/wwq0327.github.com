import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collectSourcebase } from './sourcebase.mjs';

test('baseline, unchanged, revision, and unavailable source remain distinct', async () => {
  const root = await mkdtemp(join(tmpdir(), 'site-sourcebase-'));
  try {
    await mkdir(join(root, 'published'));
    const file = 'published/2026-01-01-B001-example.md';
    const manifest = { articles: [{ id: 'B001', path: file }] };
    const body = '---\ntype: published\nstatus: published\ncreated: 2026-01-01\npublished_date: null\nurl: ""\n---\n# Example\n<!-- private note -->\nText';
    await writeFile(join(root, 'index.md'), `| [Example](${file}) |\n| B001 | Example | published |\n`);
    await writeFile(join(root, file), body);
    const a = await collectSourcebase(root, manifest);
    assert.equal(a.results[0].status, 'baseline'); assert.equal(a.results[0].published, null);
    assert.ok(!JSON.stringify(a.results).includes('private note'));
    const added = await collectSourcebase(root, manifest, { version: 1, articles: {} }); assert.equal(added.results[0].status, 'added');
    const b = await collectSourcebase(root, manifest, a.state); assert.equal(b.results[0].status, 'unchanged');
    await writeFile(join(root, file), body + ' changed');
    const c = await collectSourcebase(root, manifest, b.state); assert.equal(c.results[0].status, 'modified');
    await rm(join(root, file));
    const d = await collectSourcebase(root, manifest, c.state); assert.equal(d.results[0].status, 'unavailable_or_unconfirmed'); assert.deepEqual(d.state, c.state);
    await writeFile(join(root, file), '---\ntype: published\nstatus: final\ntitle: Example\n---\nText');
    const final = await collectSourcebase(root, manifest, c.state); assert.equal(final.results[0].status, 'modified');
    await writeFile(join(root, file), '# no metadata');
    const e = await collectSourcebase(root, manifest, c.state); assert.equal(e.results[0].status, 'unavailable_or_unconfirmed');
    await assert.rejects(collectSourcebase(root, { articles: [manifest.articles[0], manifest.articles[0]] }));
  } finally { await rm(root, { recursive: true, force: true }); }
});
test('first discovery baselines historical candidates and flags only later additions', async () => {
  const root = await mkdtemp(join(tmpdir(), 'site-sourcebase-discovery-'));
  try {
    await mkdir(join(root, 'published'));
    const file = id => `published/2026-01-01-${id}-example.md`;
    const manuscript = '---\ntype: published\nstatus: published\ncreated: 2026-01-01\n---\n# Example\nText';
    const row = id => `| [Example](${file(id)}) |\n| ${id} | Example | published |\n`;
    await writeFile(join(root, file('B001')), manuscript);
    await writeFile(join(root, 'index.md'), row('B001'));
    const manifest = { articles: [], discoverPublished: true };
    const a = await collectSourcebase(root, manifest, { version: 1, articles: {} });
    assert.equal(a.results[0].status, 'baseline'); assert.equal(a.results[0].scope, 'candidate');
    await writeFile(join(root, file('B002')), manuscript);
    await writeFile(join(root, 'index.md'), row('B001') + row('B002'));
    const b = await collectSourcebase(root, manifest, a.state);
    assert.equal(b.results.find(x => x.id === 'B001').status, 'unchanged');
    assert.equal(b.results.find(x => x.id === 'B002').status, 'added');
  } finally { await rm(root, { recursive: true, force: true }); }
});
