# Arq community apps

Community-maintained apps for the [Arq](https://arq.house) app store. If you
run a self-hosted app that other Arq owners would want, you can submit it here
as a manifest and have it appear in the store.

> **Status:** the community store is not open yet. You can open pull requests
> now; they will be reviewed, signed and published once it launches.

## Two kinds of app in the store

- **Arq's own apps** are written, verified and supported by Arq. They carry the
  verified Arq badge.
- **Community-maintained apps** are described by manifests in this repository.
  They run sandboxed, with no special privileges, and are signed by Arq after
  review. The store shows each one with its maintainer and a
  "Community-maintained" label. Community apps are never featured.

A signature on a community app means it was checked to be sandboxed and pinned
to a specific image. It is not an endorsement.

## Submitting an app

Read [CONTRIBUTING.md](CONTRIBUTING.md). In short: fork, add
`apps/<app-id>/manifest.json`, open a pull request. The manifest format is in
[docs/manifest.md](docs/manifest.md) and storage access in
[docs/storage.md](docs/storage.md).

## After your pull request merges

Merged manifests are signed by Arq and published to the store, usually in
batches. Updates follow the same path.

## Support

- Arq supports the box and the install: getting an app installed, updated and
  rolled back.
- The **maintainer** supports the app's behaviour. Questions about how an app
  works go to its maintainer, whose contact is shown in the store.

## Policies

- [Submission policy](POLICY.md)
- [Security reports](SECURITY.md)
- [Takedown requests](TAKEDOWN.md)
- [Code of conduct](CODE_OF_CONDUCT.md)

## Licence

The manifests and tooling in this repository are MIT licensed
([LICENSE](LICENSE)). That licence covers only the files here. It does not
cover the apps and images the manifests refer to, which keep their own
licences.
