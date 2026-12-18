# Security

## Reporting a vulnerability

Email **security@polycorp.ltd**. Please do not open a public issue for a
vulnerability. Include the app id, the version, and what you found or how to
reproduce it. This covers vulnerabilities in a community app's manifest or
packaging, and in the tooling in this repository.

For a flaw in the upstream software itself, report it to that project too.

## What the sandbox guarantees

Community apps run with no special privileges:

- they only see their own folder and the shared libraries they declare;
- they cannot use host networking or devices other than `/dev/dri`;
- images that start as root run with a minimal set of permissions;
- images are pinned by digest, so what was reviewed is what runs.

A sandbox limits damage. It does not make an app itself trustworthy: an app can
still use whatever it is given access to, including its own network access.

## The automated review and its limits

Each submission and update gets an automated review of the image's source and
the pinned image, followed by human review. This reduces risk but cannot prove
safety. A large codebase can hide problems, and an image built without
published build provenance may not match its source. Treat community apps as
software from a third party.
