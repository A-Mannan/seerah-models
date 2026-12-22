# Nine-route regression checkpoint

Date: 2026-12-09. Public routes only; no public file edited.

- `../.taste-skill/sweep-nine.mjs` completed 13 views before a CDP timeout under parallel worker load stopped the first run.
- `../.taste-skill/sweep-remaining.mjs` covered the remaining routes with longer timeouts: Khandaq phone/Urdu, all Muʿtah, Makkah, Ḥunayn and Masjid views are clean.
- **27 of 27 views clean:** no horizontal overflow, no clipped labels, zero console errors.
- Khandaq desktop passed when the same isolated probe was rerun after the parallel load dropped; the earlier `Runtime.evaluate` timeouts were harness contention, not a page failure.
- The route sweep uses public assets only; the private candidates are not integrated. Task 7.3 therefore remains open because the accepted set has not been integrated and rerun, not because of a current route failure.

Evidence: `remaining-nine.json`, `isolated-khandaq-desk.json`, `regression-27-sheet.jpg`, and the `remaining-*` plates.
