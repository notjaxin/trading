# trading
Trading tools and guides.

## Contents

- `guides/10am-sweep-reclaim/`: visual guide to the 10AM sweep-and-reclaim setup on MNQ/NQ. Open `index.html` in a browser.
- `journal/tools/`: scripts that patch the single-file HTML trading journal.
  - `theme.py SRC OUT`: emerald and gold theme, plus an ivory light mode.
  - `v31.py FILE`: adds the v3.1 daily-limit rules to the playbook.
  - `prelog.py FILE`: pre-entry trade logging fields (time ET, planned R, R result, emotion 1–5, screenshot link, lesson). A trade won't save without a stop.
  - `t.js`, `shots.js`, `prelog-test.js`: Playwright checks. Run as `node journal/tools/t.js path/to/journal.html`.

The journal itself is not in this repository, because it holds account numbers and balances.
