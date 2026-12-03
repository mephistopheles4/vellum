# Security policy

## Reporting a security hole

Report a vulnerability in Vellum privately through the "Report a vulnerability"
button on this repository's
[Security tab](https://github.com/mephistopheles4/vellum/security).
GitHub keeps the report visible only to you, the maintainers, and anyone added
to the advisory.

Do not open a public issue, comment, or pull request for a vulnerability.
Leave keys, tokens, and personal details out of the report.

## What counts

Vellum bundles self-contained CSS and zero-dependency UI behaviour helpers for
single-file HTML tools (`dist/vellum.bundle.css`, `dist/tokens.css`,
`dist/vellum.behaviours.js`) designed to run offline under strict Content
Security Policies (`default-src 'none'`). A vulnerability in scope is a bypass
or regression in those boundaries — for example:

- An external URL (`http://`, `https://`, protocol-relative, or `data:image/svg+xml`)
  or network call emitted into `dist/`.
- An unsafe DOM/HTML sink or inline style injection introduced into `behaviours.js`.
- A gap in the repository workflows or release/distribution path.

## Supported version

`main`.

## What to expect

Vellum is one person's project. There is no promised response time and no bug
bounty. Reports are handled as time allows. Say in your report if you want
credit.
