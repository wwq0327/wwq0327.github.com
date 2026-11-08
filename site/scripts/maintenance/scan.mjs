import { mkdir, mkdtemp, open, realpath, unlink, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve, isAbsolute, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
const siteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const repoRoot = resolve(siteRoot, '..');

export async function scan(root, stateRoot) {
  await mkdir(stateRoot, { recursive: true, mode: 0o700 });
  const directory = await realpath(stateRoot);
  const rel = relative(await realpath(repoRoot), directory);
  if (rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))) throw new Error('State directory must be outside the repository');
  const lockPath = join(directory, 'scan.lock');
  const lock = await open(lockPath, 'wx', 0o600);
  try {
    const reports = await mkdtemp(join(directory, 'run-'));
    const collectors = resolve(siteRoot, 'scripts/collectors');
    const specs = [
      { name: 'github', args: [join(collectors, 'github.mjs'), join(collectors, 'github.example.json'), join(directory, 'github-state.json'), join(reports, 'github.json')] },
      { name: 'sourcebase', args: [join(collectors, 'sourcebase.mjs'), root, join(collectors, 'sourcebase.example.json'), join(directory, 'sourcebase-state.json'), join(reports, 'sourcebase.json')] },
    ];
    const results = [];
    let githubToken = process.env.GITHUB_TOKEN;
    if (!githubToken) {
      try { githubToken = (await run('gh', ['auth', 'token'], { timeout: 10000 })).stdout.trim(); } catch { /* Anonymous access remains available. */ }
    }
    for (const spec of specs) {
      try {
        await run(process.execPath, spec.args, { timeout: 120000, maxBuffer: 1024 * 1024, env: { ...process.env, ...(spec.name === 'github' && githubToken ? { GITHUB_TOKEN: githubToken } : {}) } });
        results.push({ source: spec.name, status: 'ok' });
      } catch (error) {
        results.push({ source: spec.name, status: 'attention', reason: error.killed ? 'timeout' : 'collector reported failure or exceptions' });
      }
    }
    const summary = { finishedAt: new Date().toISOString(), results, publishing: 'not_run', email: 'not_run' };
    await writeFile(join(reports, 'summary.json'), JSON.stringify(summary, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    return { reports, ...summary };
  } finally { await lock.close(); await unlink(lockPath); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [root, stateRoot] = process.argv.slice(2);
  if (!root || !stateRoot) { console.error('Usage: node scan.mjs SOURCEBASE_CONTENT PRIVATE_STATE_DIRECTORY'); process.exitCode = 1; }
  else scan(root, stateRoot).then(result => { console.log(JSON.stringify(result)); if (result.results.some(item => item.status !== 'ok')) process.exitCode = 1; }).catch(() => { console.error('Scan failed: check private state directory and lock.'); process.exitCode = 1; });
}
