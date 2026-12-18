# Storage

An app can only see the folders its manifest binds. Everything else on the
customer's box is out of reach.

## Your app's own folder

Each app gets its own folder, bound read-write:
`/var/lib/arq/apps/<app-id>/...` for app state, and
`/mnt/storage/<app-id>/...` for large data that belongs on the big storage
drive. Other apps cannot see it.

## Shared libraries

Customers keep replaceable media (things they could download or acquire again)
in shared libraries inside one folder called `Media`:

| Library | Path |
| --- | --- |
| Movies | `/mnt/storage/Media/Movies` |
| TV | `/mnt/storage/Media/TV` |
| Music | `/mnt/storage/Media/Music` |
| Books | `/mnt/storage/Media/Books` |
| Downloads | `/mnt/storage/Media/Downloads` |

- Libraries are **read-only** unless you set `"write": true` on that volume.
  The store shows the customer which libraries an app can write to.
- Library names are matched without regard to case.
- Libraries are **not backed up by default**, because the content is
  replaceable. Photos, documents and anything irreplaceable belong in your app's
  own folder instead.

## Binding the whole `Media` folder

An app that moves files between libraries (for example from `Downloads` into
`Movies`) needs one bind of `/mnt/storage/Media`, mounted at one container path.
Moving a file by hard link only works inside a single mount; two separate binds
force a slow copy that uses double the space. Declare `"write": true` if it needs
to write. Only bind the whole folder if you really move files between libraries.

## Bind classes

Every bind under `/mnt/storage` declares a `class`:

| Class | Meaning | Backed up |
| --- | --- | --- |
| `media` | The customer's own files that your app stores | Yes |
| `derived` | Can be rebuilt from the originals (thumbnails, transcodes) | No |
| `staging` | Import drop folders and temporary input | No, and cleared after a week |

Anything in your folder that no bind declares is treated as `media`, so it is
kept.

## What can never be bound

- The storage root itself (`/mnt/storage`)
- Another community app's folder
- Folders the customer made themselves
- Anything outside your app's own folder and the shared libraries
- Paths using `..` or symbolic links to escape the above
