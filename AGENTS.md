# Working in this repository

This repository is **public**. Everything in it, including commit messages, pull
request text and CI logs, can be read by anyone. Read this before you change
anything, whether you are a person or an AI agent.

## The rule

Publish only what a contributor needs to write a valid manifest, and what a
customer needs to trust a community app. Never describe how Arq works behind
that.

- **Describe the contract, not the implementation.** Say which fields exist,
  which values are allowed and what a contributor must do. Don't explain how
  Arq checks, enforces, signs, stores or runs anything.
- **No internal references.** No names of Arq's internal services, hosting
  providers, machines, people, ticket numbers, design documents or private
  repositories. No file paths from anywhere outside this repository.
- **No review internals.** Say that every submission is reviewed. Don't list
  what the review looks for or how it works.
- **No new manifest features ahead of time.** Document a field only once it is
  open to community apps. Fields not documented in `docs/manifest.md` are
  rejected by the schema.
- **No secrets**, keys, tokens or private URLs, ever.
- **Examples use made-up apps** (like `example-notes`) and placeholder images
  and digests.

If you are unsure whether something is internal, leave it out and ask a
maintainer.

## Before you commit

Run `npm test`, `npm run validate` and `npm run leak-check`. The leak check
fails on common internal patterns. Maintainers also check against a private
term list in CI; if it flags your change, the log names the file and line but
not the term, and a maintainer will tell you what to change.
