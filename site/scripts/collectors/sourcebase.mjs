import { readFile, realpath, mkdir, writeFile, rename, open, unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';

const digest = text => createHash('sha256').update(text).digest('hex');
const iso = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value ? value : null;

// Only files listed explicitly in the manifest are read. Output contains metadata, never article text.
export async function collectSourcebase(root, manifest, previous = {}) {
  if (!Array.isArray(manifest.articles) || new Set(manifest.articles.map(x => x.id)).size !== manifest.articles.length) throw new Error('Invalid manifest');
  const base = await realpath(root);
  const safeRead = async path => {
    const actual = await realpath(resolve(base, path));
    const rel = relative(base, actual);
    if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Path outside source root');
    return readFile(actual, 'utf8');
  };
  const ledger = await safeRead('index.md');
  const selected = new Set(manifest.articles.map(x => x.id));
  const entries = [...manifest.articles];
  if (manifest.discoverPublished === true) {
    const candidates = new Map();
    for (const match of ledger.matchAll(/\((published\/[^()\n]*-(B\d{3})-[^()\n]*\.md)\)/g)) {
      const [, path, id] = match;
      if (!candidates.has(id)) candidates.set(id, path);
      else if (candidates.get(id) !== path) candidates.set(id, null);
    }
    for (const [id, path] of candidates) {
      const row = ledger.split('\n').find(line => line.startsWith(`| ${id} |`));
      if (path && !selected.has(id) && row && /\bpublished\b/.test(row)) entries.push({ id, path });
    }
  }
  const state = { version: 1, articles: { ...(previous.articles || {}) }, discoveryBaseline: manifest.discoverPublished === true, discoveryKnown: manifest.discoverPublished === true ? entries.filter(x => !selected.has(x.id)).map(x => x.id) : (previous.discoveryKnown || []) };
  const results = [];
  for (const entry of entries) {
    if (!/^B\d{3}$/.test(entry.id) || !/^published\/[^/]+\.md$/.test(entry.path) || !entry.path.includes(`-${entry.id}-`)) throw new Error('Invalid article entry');
    try {
      const raw = await safeRead(entry.path);
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
      if (!match) throw new Error('Missing metadata');
      const data = parse(match[1]);
      const lines = ledger.split('\n');
      const row = lines.find(line => line.startsWith(`| ${entry.id} |`));
      const linked = lines.some(line => line.startsWith('|') && line.includes(`(${entry.path})`));
      if (!row || !linked || !/\bpublished\b/.test(row) || data.type !== 'published' || (data.status != null && !['published', 'final'].includes(data.status))) throw new Error('Publication not confirmed');
      const title = raw.slice(match[0].length).match(/^#\s+(.+)$/m)?.[1] || (typeof data.title === 'string' ? data.title : null);
      if (!title) throw new Error('Missing title');
      const old = state.articles[entry.id];
      const hash = digest(raw);
      const metadata = { id: entry.id, scope: selected.has(entry.id) ? 'selected' : 'candidate', title, authored: iso(data.created), published: iso(data.published_date), originalUrl: typeof data.url === 'string' && /^https?:\/\//.test(data.url) ? data.url : null };
      state.articles[entry.id] = { hash };
      results.push({ status: !old ? (selected.has(entry.id) ? (previous.version === 1 ? 'added' : 'baseline') : (previous.discoveryBaseline && !(previous.discoveryKnown || []).includes(entry.id) ? 'added' : 'baseline')) : old.hash === hash ? 'unchanged' : 'modified', ...metadata });
    } catch {
      results.push({ id: entry.id, scope: selected.has(entry.id) ? 'selected' : 'candidate', status: 'unavailable_or_unconfirmed' });
    }
  }
  return { state, results };
}

async function main() {
  const [root, manifestPath, statePath, reportPath] = process.argv.slice(2);
  if (!root || !manifestPath || !statePath || !reportPath || resolve(statePath) === resolve(reportPath)) throw new Error('Usage: sourcebase ROOT MANIFEST STATE REPORT');
  await mkdir(dirname(statePath), { recursive: true });
  await mkdir(dirname(reportPath), { recursive: true });
  const lockPath = `${statePath}.lock`;
  const lock = await open(lockPath, 'wx', 0o600);
  try {
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    let previous = {};
    try { previous = JSON.parse(await readFile(statePath, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    const result = await collectSourcebase(root, manifest, previous);
    await writeFile(reportPath, JSON.stringify({ generatedAt: new Date().toISOString(), results: result.results }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    const tmp = `${statePath}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(result.state, null, 2) + '\n', { mode: 0o600 });
    await rename(tmp, statePath);
    console.log(JSON.stringify(result.results.map(({ id, status }) => ({ id, status }))));
    if (result.results.some(x => x.status === 'unavailable_or_unconfirmed')) process.exitCode = 1;
  } finally { await lock.close(); await unlink(lockPath); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(() => { console.error('Sourcebase collection failed; check paths, manifest and lock.'); process.exitCode = 1; });
