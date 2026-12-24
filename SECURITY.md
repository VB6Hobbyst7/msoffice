# Security policy

## Supported versions

Security fixes are applied to the latest release of **Office by bittuhere — Web Edition**.

## Reporting a vulnerability

Please report security issues privately by emailing the maintainer at
**anurag670singh@gmail.com** (see `NOTICE`) rather than opening a public issue.

Include:

- the affected app/page and a minimal reproduction,
- the browser and version,
- the impact you believe the issue has,
- any suggested fix or mitigation.

You should receive a response within a few business days. Please do not exploit a reported
issue against any live instance before it has been addressed.

## Security model

The suite is fully client-side by design:

- **No backend, no accounts, no analytics.** The only network requests are loading the
  site's own static files.
- **Documents never leave the browser.** Everything is stored in IndexedDB on the user's
  device.
- **Heavy OneNote assets** (speech model, wasm binaries) are fetched from the active GitHub
  Pages copy while the suite is hosted on its own domain; they are static binaries and no
  user content is ever sent with those requests.
- **User content is escaped.** App code renders user-supplied text through an `esc()` helper
  before inserting it into the DOM.

## Good hygiene for this codebase

- Prefer `textContent` over `innerHTML` for user data; use `esc()` when a template is
  unavoidable.
- Never build URLs from untrusted input without validation.
- Keep the zero-dependency rule — new libraries would expand the attack surface.
- When adding user-facing UI, check the app in both light and dark themes and confirm the
  behaviour is covered by the Playwright batteries (`pageerror` silence is mandatory).
