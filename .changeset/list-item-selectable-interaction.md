---
"@universal-material/web": minor
---

`selectable` on `u-list-item` now makes the row a control: it receives focus, dispatches `click` on Enter and Space, exposes `role="button"` and draws a focus ring. `role` and `tabindex` set by the author are kept (`role="link"` is activated by Enter only), and rows inside an `a`, `button` or `label` only get the ripple. Remove your own Enter/Space handlers from selectable rows, otherwise the action runs twice.
