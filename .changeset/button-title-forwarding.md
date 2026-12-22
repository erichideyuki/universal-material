---
"@universal-material/web": patch
---

Forward `title` from the host to the inner `<button>`/`<a>` of every `ButtonWrapper` component (e.g. `u-icon-button`, `u-fab`, `u-button`), and re-render when it changes. The browser then computes the accessible name as it does for a native button: `aria-label`, then the visible text, then `title`. An icon-only button with just a `title` is no longer nameless for screen readers, and a different `aria-label` can still be set, in which case the `title` becomes the description.
