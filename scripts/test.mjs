import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = dir =>
  spawnSync('node', ['scripts/validate.mjs', dir], { cwd: root, encoding: 'utf8' });

const pass = run('apps/example-notes');
for (const [dir, reason] of [
  ['test/fixtures/other-app-folder', 'must be your app'],
  ['test/fixtures/sign-in-without-client', 'fromOidc without oidcClient'],
]) {
  const res = run(dir);
  if (res.status === 0 || !res.stderr.includes(reason)) {
    console.error(`${dir} should fail with "${reason}":\n` + res.stderr);
    process.exitCode = 1;
  }
}
const fail = run('test/fixtures/privileged');
let bad = false;
if (pass.status !== 0) { console.error('sample should pass:\n' + pass.stderr); bad = true; }
if (fail.status === 0) { console.error('privileged fixture should fail'); bad = true; }
else if (!fail.stderr.includes('host networking')) { console.error('fixture failed for the wrong reason:\n' + fail.stderr); bad = true; }
if (bad) process.exit(1);
console.log('ok: sample passes, privileged fixture is rejected');
