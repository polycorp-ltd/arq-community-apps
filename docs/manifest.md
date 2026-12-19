# Manifest reference

A manifest is one JSON file, `apps/<app-id>/manifest.json`, describing one
version of one app. It is checked against
[`schema/manifest.schema.json`](../schema/manifest.schema.json); unknown fields
are rejected.

## Top-level fields

| Field | Required | Notes |
| --- | --- | --- |
| `apiVersion` | yes | Always `"arq.app/v1"`. |
| `id` | yes | Lowercase letters, digits and `-`, up to 63 characters. Must match the folder name. Not `Media`, `Movies`, `TV`, `Music`, `Books` or `Downloads` (any case), and must not start with `arq-` or `polycorp-`. |
| `tier` | yes | Always `"catalog"`. |
| `version` | yes | Your version string, for example `1.4.2-1` (app version, then your own revision). Change it with every edit. |
| `author` | yes | `Name <contact>`: email or code-host handle. Must not claim to be Arq or Polycorp. |
| `store` | yes | How the app looks in the store (below). |
| `services` | yes | One entry per container (below). |
| `secrets` | no | Generated secrets (below). |
| `authMode` | no | `app-native` (the app has its own login), `public`, or `arq-oidc` (people sign in with their Arq account; needs `oidcClient`). |
| `oidcClient` | no | Sign in with Arq (below). Only with `authMode: "arq-oidc"`. |
| `expose` | no | Make the app reachable on its own address (below). |

Fields not described on this page are rejected.

## `store`

`name` and `category` are required. Optional: `tagline`, `description`, `icon`,
`screenshots` (file names in your app folder), `pricing` (`free`, `included` or
`paid`) and `requires` (`memory_mb`, `disk_gb`, `devices`), which hides the app
from boxes that cannot run it.

## `services`

An object of service name to definition. Fields:

- `image` (required): `registry/name@sha256:<64 hex>`. Tags alone are rejected.
- `command`, `entrypoint`: override the image's start command.
- `user`: for example `"1000:1000"`. Prefer setting it.
- `ports`: list of `{ host, container, protocol }`.
- `volumes`: list of `{ type, source, target, read_only, class, write }`. See
  [storage.md](storage.md). `type` is `bind` or `named`.
- `resources`: `shm_size`, `memory_mb`.
- `network_mode`: `bridge` only (the default). `host` is rejected.
- `devices`: only `/dev/dri` paths.
- `env`: name to value. A value is a string, `{ "secret": "<name>" }` for a
  declared secret, or `{ "fromNode": "appUid" | "appGid" | "timezone" }` for
  images that read `PUID`, `PGID` or `TZ`.
- `health`: `{ probe, timeout_secs, consecutive_passes, depends_on }`. A probe
  is `{ "kind": "http", "url", "expect_status" }` or `{ "kind": "cli", "argv" }`.
  HTTP probes connect through a published port; use `cli` for services
  without one.

## `secrets`

Each entry is `{ "generate": { "bytes": 16-256, "encoding": "base64" | "hex" } }`.
The value is generated on the customer's box and handed to the container
through `env`. Never put a real secret in a manifest.

## Sign in with Arq

If your app supports OpenID Connect and reads its settings from environment
variables, people can sign in to it with their Arq account. Set
`authMode: "arq-oidc"`, declare `oidcClient`, and pass the four values to the
container through `env`:

```json
"authMode": "arq-oidc",
"oidcClient": {
  "name": "Example Notes",
  "redirectUris": ["https://notes.{{SLUG}}.arq.house/auth/callback"]
},
"services": {
  "app": {
    "env": {
      "OIDC_ISSUER": { "fromOidc": "issuer" },
      "OIDC_CLIENT_ID": { "fromOidc": "clientId" },
      "OIDC_CLIENT_SECRET": { "fromOidc": "clientSecret" },
      "OIDC_REDIRECT_URI": { "fromOidc": "redirectUri" }
    }
  }
}
```

- `name` is what people see when they sign in.
- `redirectUris` are the addresses your app's sign-in callback is served at.
  Write `{{SLUG}}` where the customer's box name goes; it is filled in on the
  box. Use your `expose.subdomain`.
- `issuer` is the OpenID Connect issuer URL. Your app finds the other endpoints
  from its discovery document.
- `clientId` and `clientSecret` are your app's credentials. The secret is made
  on the customer's box; never put one in a manifest.
- `redirectUri` is the first entry of `redirectUris`, filled in.

Use whatever variable names your app reads. Request the `openid`, `email` and
`profile` scopes.

## `expose`

`{ "subdomain": "<name>", "port": <container-facing port on the box>, "lan": true|false }`.
`lan: false` opts out of local-network access if your app breaks on a second
hostname.

## Example

```json
{
  "apiVersion": "arq.app/v1",
  "id": "example-notes",
  "tier": "catalog",
  "version": "1.4.2-1",
  "author": "Example Maintainer <@example-maintainer>",
  "store": {
    "name": "Example Notes",
    "tagline": "Simple self-hosted notes",
    "description": "A small notes app with markdown support.",
    "category": "productivity",
    "pricing": "free",
    "requires": { "memory_mb": 256, "disk_gb": 1 }
  },
  "secrets": {
    "session-key": { "generate": { "bytes": 32, "encoding": "hex" } }
  },
  "authMode": "app-native",
  "expose": { "subdomain": "notes", "port": 8080 },
  "services": {
    "app": {
      "image": "ghcr.io/example/notes@sha256:0000000000000000000000000000000000000000000000000000000000000000",
      "user": "1000:1000",
      "ports": [{ "host": 8080, "container": 8080, "protocol": "tcp" }],
      "volumes": [
        { "type": "bind", "source": "/var/lib/arq/apps/example-notes/data", "target": "/data" }
      ],
      "resources": { "memory_mb": 512 },
      "env": {
        "SESSION_KEY": { "secret": "session-key" },
        "TZ": { "fromNode": "timezone" },
        "LOG_LEVEL": "info"
      },
      "health": {
        "probe": { "kind": "http", "url": "http://127.0.0.1:8080/health", "expect_status": 200 },
        "timeout_secs": 120
      }
    }
  }
}
```

The same file lives at [`apps/example-notes/manifest.json`](../apps/example-notes/manifest.json).
