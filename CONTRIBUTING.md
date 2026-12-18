# Contributing

Thanks for adding an app. This page walks through the whole path, from fork to
store.

## 1. Submit

1. Fork this repository.
2. Create `apps/<app-id>/manifest.json`. The folder name must equal the
   manifest `id`. You can add `icon.png` and screenshots in the same folder.
3. Open a pull request and fill in the template.

## 2. Checks

Every pull request runs:

1. **Automated validation.** Your manifest is checked against the schema and the
   rules below. Run it yourself first with `npm ci && npm test && node scripts/validate.mjs`.
2. **Automated security review** of the app's source and the pinned image.
   Findings are posted on your pull request.
3. **Human review.** Every pull request needs an approving review from a member
   of the Polycorp reviewers team before it can merge, alongside passing checks.

The automated review reduces risk. It does not prove an app is safe, and a
human reviewer makes the final call.

## 3. Signing and publishing

After merge, Arq signs the manifest and publishes it to the store. You do not
sign anything.

## Updates

New versions (including image digest bumps) follow the same path: a pull
request that edits your manifest. Bump `version` when you change anything.

## Handing over maintenance

To hand an app to someone else, open a pull request that changes `author`. Both
the current and new maintainer should comment on it. If an app is abandoned,
see [POLICY.md](POLICY.md).

## Manifest requirements, in short

- `author` is required, written `Name <contact>`, where contact is an email
  address or a code-host handle. It names who maintains the manifest, not who
  wrote the software.
- `tier` must be `catalog`.
- Every image is pinned by `@sha256:` digest.
- No host networking.
- Devices: only `/dev/dri` (for hardware video acceleration).
- Storage is limited to the app's own folder and named shared libraries. Shared
  libraries are read-only unless the manifest declares write access, and the
  customer sees that declaration. See [docs/storage.md](docs/storage.md).
- Secrets are declared and generated, never written into the manifest.
- Prefer images that run as a non-root `user`. Images that start as root are
  allowed, but they run with minimal permissions.

Full details: [docs/manifest.md](docs/manifest.md). Please also read
[POLICY.md](POLICY.md) and the [code of conduct](CODE_OF_CONDUCT.md).
