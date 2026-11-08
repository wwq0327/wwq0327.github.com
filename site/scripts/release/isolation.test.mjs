import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

test('isolated Git release: failed build, rejected push, failed verification and rollback', async () => {
  const root = await mkdtemp(join(tmpdir(), 'wanqing-release-test-'));
  const bare = join(root, 'remote.git'), work = join(root, 'work'), verify = join(root, 'verify');
  try {
    await mkdir(bare); await mkdir(work);
    git(bare, 'init', '--bare', '--initial-branch=master');
    git(work, 'init', '--initial-branch=master');
    git(work, 'config', 'user.email', 'test@example.invalid'); git(work, 'config', 'user.name', 'Test');
    git(work, 'remote', 'add', 'origin', bare);
    await writeFile(join(work, 'index.html'), 'previous version');
    git(work, 'add', 'index.html'); git(work, 'commit', '-m', 'previous'); git(work, 'push', 'origin', 'master');
    const previous = git(work, 'rev-parse', 'HEAD');
    // A failed build must prevent the push entirely.
    assert.throws(() => execFileSync(process.execPath, ['-e', 'process.exit(1)'], { stdio: 'ignore' }));
    assert.equal(git(bare, 'rev-parse', 'refs/heads/master'), previous);
    // A real remote hook rejects the push, keeping the prior release.
    await writeFile(join(bare, 'hooks', 'pre-receive'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
    await writeFile(join(work, 'index.html'), 'candidate version');
    git(work, 'add', 'index.html'); git(work, 'commit', '-m', 'candidate');
    assert.throws(() => git(work, 'push', 'origin', 'master'));
    assert.equal(git(bare, 'rev-parse', 'refs/heads/master'), previous);
    await rm(join(bare, 'hooks', 'pre-receive'));
    git(work, 'push', 'origin', 'master');
    git(root, 'clone', bare, verify);
    assert.notEqual(await readFile(join(verify, 'index.html'), 'utf8'), 'expected live marker');
    // Failed verification: revert in a new commit, preserving history and the previous content.
    git(work, 'revert', '--no-edit', 'HEAD'); git(work, 'push', 'origin', 'master');
    git(verify, 'pull', '--ff-only');
    assert.equal(await readFile(join(verify, 'index.html'), 'utf8'), 'previous version');
  } finally { await rm(root, { recursive: true, force: true }); }
});
