// Fails if tracked files or commit messages contain internal references.
// Public patterns are below. Private terms come from the LEAK_TERMS environment
// variable (one per line) or a file passed with --terms <path>; a match reports
// only the term's number, never the term, because CI logs are public.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const PUBLIC_PATTERNS = [
  [/\b[A-Z]{2,5}-\d+\b/, 'ticket reference'],
  [/\bADR[- ]?\d+\b/i, 'design document reference'],
  [/(^|[\s"'(`])\/(home|Users|root)\//, 'local file path'],
  [/\.claude\//, 'local tool path'],
  [/\b(10\.\d{1,3}|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/, 'private IP address'],
  [/\blocalhost:\d+/, 'local address'],
];
const ALLOWED = [/\bsha256\b/i, /\bUTF-8\b/i, /\bCVE-\d+/, /\b(A|L)?GPL-\d/];
const SKIP = new Set(['package-lock.json', 'scripts/leak-check.mjs']);

function privateTerms() {
  const i = process.argv.indexOf('--terms');
  const raw = i > 0 ? fs.readFileSync(process.argv[i + 1], 'utf8') : (process.env.LEAK_TERMS ?? '');
  return raw.split('\n').map(t => t.trim().toLowerCase()).filter(t => t && !t.startsWith('#'));
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

const terms = privateTerms();
const findings = [];

function scan(label, text) {
  text.split('\n').forEach((line, n) => {
    const where = `${label}:${n + 1}`;
    const cleaned = ALLOWED.reduce((l, re) => l.replace(new RegExp(re, 'g'), ''), line);
    for (const [re, what] of PUBLIC_PATTERNS) {
      if (re.test(cleaned)) findings.push(`${where}: ${what}`);
    }
    const lower = line.toLowerCase();
    terms.forEach((t, k) => {
      if (lower.includes(t)) findings.push(`${where}: private term #${k + 1}`);
    });
  });
}

const files = git('ls-files', '--cached', '--others', '--exclude-standard')
  .split('\n')
  .filter(f => f && !SKIP.has(f) && fs.existsSync(f));
for (const f of files) {
  const buf = fs.readFileSync(f);
  if (!buf.includes(0)) scan(f, buf.toString('utf8'));
}

let commits = '';
try {
  commits = git('log', '--format=%H%n%B%x00');
} catch {
  // no commits yet
}
for (const entry of commits.split('\0')) {
  const [sha, ...body] = entry.trim().split('\n');
  if (sha) scan(`commit ${sha.slice(0, 7)}`, body.join('\n'));
}

if (!terms.length) console.log('note: no private term list given; checked public patterns only');
if (findings.length) {
  console.error('Possible internal references:');
  for (const f of findings) console.error(`  ${f}`);
  process.exit(1);
}
console.log(`ok: ${files.length} files and commit messages clean`);
