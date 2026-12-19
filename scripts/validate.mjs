// Validates community app manifests against the JSON Schema and the
// community rules. Usage: node scripts/validate.mjs [dir ...]
// With no arguments it checks every apps/*/manifest.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schema = JSON.parse(
  fs.readFileSync(path.join(root, 'schema/manifest.schema.json'), 'utf8'),
);
const ajv = new Ajv({ allErrors: true, strict: false });
const check = ajv.compile(schema);

const RESERVED_IDS = ['media', 'movies', 'tv', 'music', 'books', 'downloads'];
const LIBRARIES = ['movies', 'tv', 'music', 'books', 'downloads'];
const DIGEST = /^[^\s@]+@sha256:[0-9a-f]{64}$/;

function under(p, base) {
  return p === base || p.startsWith(`${base}/`);
}

// Own state folder, own pool folder, the whole Media folder, or one library in it.
function bindAllowed(source, id) {
  if (under(source, `/var/lib/arq/apps/${id}`) || under(source, `/mnt/storage/${id}`)) return true;
  const parts = source.split('/').slice(3); // after /mnt/storage
  if (!under(source, '/mnt/storage') || parts[0]?.toLowerCase() !== 'media') return false;
  return parts.length === 1 || LIBRARIES.includes(parts[1].toLowerCase());
}

export function validateManifest(manifest, folderName) {
  const errors = [];
  if (!check(manifest)) {
    for (const e of check.errors) {
      errors.push(`schema: ${e.instancePath || '/'} ${e.message}`);
    }
    return errors;
  }

  if (manifest.tier !== 'catalog') errors.push('tier must be "catalog"');
  if (folderName !== undefined && manifest.id !== folderName) {
    errors.push(`id "${manifest.id}" must match its folder name "${folderName}"`);
  }
  if (RESERVED_IDS.includes(manifest.id.toLowerCase())) {
    errors.push(`id "${manifest.id}" is a reserved name`);
  }
  if (/\b(arq|polycorp)\b/i.test(manifest.author)) {
    errors.push('author may not claim to be Arq or Polycorp');
  }
  if (/^(arq|polycorp)-/i.test(manifest.id)) {
    errors.push('id may not start with "arq-" or "polycorp-"');
  }
  if (manifest.expose?.apex) errors.push('expose.apex is not available to community apps');
  if (manifest.expose && !!manifest.expose.subdomain === !!manifest.expose.apex) {
    errors.push('expose takes exactly one of subdomain or apex');
  }

  if (manifest.oidcClient && manifest.authMode !== 'arq-oidc') {
    errors.push('oidcClient needs authMode "arq-oidc"');
  }
  if (manifest.authMode === 'arq-oidc' && !manifest.oidcClient) {
    errors.push('authMode "arq-oidc" needs oidcClient');
  }

  const declared = new Set(Object.keys(manifest.secrets ?? {}));
  if (Object.keys(manifest.services).length === 0) errors.push('at least one service is required');

  for (const [name, svc] of Object.entries(manifest.services)) {
    const at = `service "${name}"`;
    if (!DIGEST.test(svc.image)) errors.push(`${at}: image must be pinned by @sha256: digest`);
    if (svc.network_mode === 'host') errors.push(`${at}: host networking is not allowed`);
    for (const dev of svc.devices ?? []) {
      if (!under(dev, '/dev/dri')) errors.push(`${at}: device "${dev}" not allowed (only /dev/dri)`);
    }
    for (const [k, v] of Object.entries(svc.env ?? {})) {
      if (v && typeof v === 'object' && 'secret' in v && !declared.has(v.secret)) {
        errors.push(`${at}: env ${k} references undeclared secret "${v.secret}"`);
      }
      if (v && typeof v === 'object' && 'fromOidc' in v && !manifest.oidcClient) {
        errors.push(`${at}: env ${k} uses fromOidc without oidcClient`);
      }
    }
    for (const vol of svc.volumes ?? []) {
      if (vol.type !== 'bind') continue;
      if (!path.posix.isAbsolute(vol.source) || path.posix.normalize(vol.source) !== vol.source) {
        errors.push(`${at}: bind source "${vol.source}" must be a clean absolute path`);
        continue;
      }
      if (!bindAllowed(vol.source, manifest.id)) {
        errors.push(`${at}: bind "${vol.source}" must be your app's own folder, the Media folder or a shared library`);
      }
    }
  }
  return errors;
}

function main() {
  const args = process.argv.slice(2);
  const dirs = args.length
    ? args
    : fs.existsSync(path.join(root, 'apps'))
      ? fs.readdirSync(path.join(root, 'apps'), { withFileTypes: true })
          .filter(d => d.isDirectory())
          .map(d => path.join(root, 'apps', d.name))
      : [];
  let failed = 0;
  for (const dir of dirs) {
    const file = path.join(dir, 'manifest.json');
    let errors;
    try {
      const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
      errors = validateManifest(manifest, args.length ? undefined : path.basename(dir));
    } catch (e) {
      errors = [`cannot read manifest: ${e.message}`];
    }
    if (errors.length) {
      failed++;
      console.error(`FAIL ${path.relative(root, file)}`);
      for (const e of errors) console.error(`  - ${e}`);
    } else {
      console.log(`ok   ${path.relative(root, file)}`);
    }
  }
  if (failed) process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
