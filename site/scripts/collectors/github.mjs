import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, rename, open, unlink } from 'node:fs/promises';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

// The API response is data only. It is never executed or published by this collector.
export async function collect(config, previous = {}, fetcher = fetch, now = new Date().toISOString()) {
  if (!Array.isArray(config.repositories) || !config.repositories.every(x => /^[\w.-]+\/[\w.-]+$/.test(x))) throw new Error('Invalid repository allowlist');
  const state = { version: 1, repositories: { ...(previous.repositories || {}) } };
  const results = [];
  for (const repo of [...new Set(config.repositories)]) {
    const prior = state.repositories[repo];
    try {
      const request = async suffix => {
        const response = await fetcher(`https://api.github.com/repos/${repo}${suffix}`, {
          headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'wanqing-site-collector', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      };
      const [info, readme] = await Promise.all([request(''), request('/readme')]);
      const releases = [];
      for (let page = 1; ; page++) {
        const batch = await request(`/releases?per_page=100&page=${page}`);
        if (!Array.isArray(batch) || page > 100) throw new Error('Invalid or incomplete API response');
        releases.push(...batch);
        if (batch.length < 100) break;
      }
      if (!info.id || !readme.sha || readme.encoding !== 'base64' || typeof readme.content !== 'string') throw new Error('Invalid API response');
      // GitHub's README blob SHA identifies its content; retain text only in internal state.
      const items = [
        { id: `github:${info.id}:readme`, kind: 'readme', hash: readme.sha, url: readme.html_url, sourceTime: null, body: Buffer.from(readme.content, 'base64').toString('utf8') },
        ...releases.filter(r => !r.draft).map(r => ({ id: `github:${info.id}:release:${r.id}`, kind: 'release', hash: hash([r.tag_name, r.name, r.body, r.prerelease, r.published_at]), url: r.html_url, sourceTime: r.published_at || null, title: r.name || r.tag_name, body: r.body || '', prerelease: !!r.prerelease })),
      ];
      const old = new Map((prior?.items || []).map(item => [item.id, item]));
      const changes = prior ? items.flatMap(item => !old.has(item.id) ? [{ type: 'added', item }] : old.get(item.id).hash !== item.hash ? [{ type: 'modified', item }] : []) : [];
      state.repositories[repo] = { repositoryId: info.id, lastSuccessAt: now, items };
      results.push({ repo, status: prior ? 'ok' : 'baseline', checkedAt: now, changes, missing: prior ? [...old.keys()].filter(id => !items.some(item => item.id === id)) : [] });
    } catch (error) {
      // Preserve last successful state and do not mistake failure for no changes.
      results.push({ repo, status: 'error', checkedAt: now, error: /^HTTP \d+$/.test(error.message) ? error.message : 'Request failed or invalid response', lastSuccessAt: prior?.lastSuccessAt || null });
    }
  }
  return { state, results };
}

async function main() {
  const [configPath, statePath, reportPath] = process.argv.slice(2);
  if (!configPath || !statePath || !reportPath || statePath === reportPath) throw new Error('Usage: node github.mjs CONFIG STATE REPORT');
  await mkdir(dirname(statePath), { recursive: true });
  await mkdir(dirname(reportPath), { recursive: true });
  const lockPath = `${statePath}.lock`;
  const lock = await open(lockPath, 'wx', 0o600);
  try {
    const config = JSON.parse(await readFile(configPath, 'utf8'));
    let previous = {};
    try { previous = JSON.parse(await readFile(statePath, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    const { state, results } = await collect(config, previous);
    // Reports are immutable and written first: a failed run cannot discard pending candidates.
    await writeFile(reportPath, JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    const tmp = `${statePath}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(state, null, 2) + '\n', { mode: 0o600 });
    await rename(tmp, statePath);
    console.log(JSON.stringify(results.map(({ repo, status, changes, error }) => ({ repo, status, changes: changes?.length, error }))));
    if (results.some(r => r.status === 'error')) process.exitCode = 1;
  } finally {
    await lock.close();
    await unlink(lockPath);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(() => { console.error('Collector failed; check configuration and file access.'); process.exitCode = 1; });
