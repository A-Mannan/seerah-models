# Teardown: the legacy landing page

**Preserved at** branch `legacy-landing` / tag `legacy-landing-snapshot` (snapshot commit `b21dc9d`). The exact working tree was committed before any new work. Screenshots below were taken from a clean worktree of that branch at `http://127.0.0.1:8001/`.

**Evidence**
- Desktop 1440×900: `docs/landing/legacy/legacy-desktop-1440x900.jpg`
- Mobile 390×844: `docs/landing/legacy/legacy-mobile-390x844.jpg`
- Desktop, scrolled: `docs/landing/legacy/legacy-desktop-full.jpg`
- Mobile, scrolled: `docs/landing/legacy/legacy-mobile-full.jpg`
- JavaScript blocked: `docs/landing/legacy/legacy-no-js.jpg`
- Inspector JSON: `docs/landing/legacy/inspect-report.json`
- Inspector summary: 1 FAIL, 6 WARN (edge text, cream palette, no footage, side-scroll, nine ragged left anchors, off-centre tablet frame, 642px empty middle).

This is not a page that needs another pass. It is the wrong object.

---

## 1. There is no product on the first screen; there is a halo of screenshots

The hero is a ring of **20 tilted app screenshots** (`index.html:28–128`), each carrying the model's own chrome — yellow play buttons, legends, labels, timers, "drag to look around" hints. At 1440 the ring takes most of the viewport; at 390 it is clipped at both sides. There is **no live 3D teaser**, no terrain, no single authored image. The inspector records **hero media: none** despite 26 images on the page.

**Why it fails:** a visitor sees a contact sheet for an app they have not opened, not the thing itself. The screenshots compete with the title, expose the rejected low-poly look, and put named Companion labels (`Ḥamzah (RA)`, `ʻAlī (RA)`) in a decorative ring — a depiction risk the next landing must not repeat. The ring is also the entire visual language: crop it and there is no design.

## 2. The headline is a format label, not a promise

`Badr and Uhud in 3D` (`index.html:131`) says what the files are, not what the visitor gets. The only supporting line is `Seven phases each: scrub, pause, orbit.` (`index.html:132`) — three pieces of interface jargon. There is no audience, no why, no "seerah", no Khandaq, no scholar/ledger promise. The CTA is `open Badr` (`index.html:133`), lower-case and vague.

**Five-second test:** a 15-year-old cannot say whether this is a game, a documentary, a lesson, or a portfolio. A teacher cannot say whether it is safe to use. The page has **287 words across 4.8 screens**; the first screen spends its text budget on mechanics.

## 3. Accuracy is asserted, then contradicted by the project's own ledger

The record table (`index.html:224–239`) prints:
- **`17 Ramadan, 2 AH`** as a fixed date. Ledger `BADR-015` is **DISPUTED** and explicitly says: "Display 'Ramadan 2 AH' divider with 'commonly 17 Ramadan' caption; do not hard-brand Friday."
- **`313 against about 1,000`**. Ledger `BADR-010` is **DISPUTED**, with the default label "about 313 (sources range 310–319)". The landing hardens the range back into an exact number. The model page's own legend says "about 313"; the landing and the model disagree.
- **`About 700 against about 3,000, with 200 horse`** with no grade, no ledger ID, no source. The Uhud ledger (`UHUD-002`, `UHUD-008`) is `REPORTED` and `render_as: approx`.
- **`5 AH` / `The trench, and the confederates beyond it`** for Khandaq with **no ledger at all** in the repository.

The footnote says "Counts, dates and the phase list follow the Qur'an, Ibn Hisham and Al-Raheeq Al-Makhtum; every label standing on the field maps to a graded entry in the project ledger." That is a **trust claim without a single ID or link**. It is exactly the kind of claim the ledger method exists to prevent. There is no `data-ledger-id` anywhere on the page.

## 4. "Every figure, sourced" is typography, not evidence

The largest trust moment is a heading (`Every figure, sourced`) followed by a three-row table and a footnote. There is no grade key, no source list, no page references, no review status, and no "Report an inaccuracy" link. The page never shows a ledger entry, a disagreement, a range, or an UNKNOWN. "Sourced" is asserted at 72–78px and then abandoned. A scholar would object to the certainty; a student cannot check it.

## 5. The mobile first screen is clipped and the keyboard path is hostile

At 390 the ring is cut at both edges (`legacy-mobile-390x844.jpg`); `body { overflow-x: hidden }` hides the overflow instead of composing for the phone (`home.css:36`). The navigation hides `How it works` with no replacement menu (`home.css:263`), so a whole section is unreachable by nav.

In DOM order the **20 ring links come before the `<h1>` and the primary CTA** (`.ring` at `index.html:28`, `.core` at `index.html:130`). Each link's accessible name is a near-identical "Still from the Badr model…". Keyboard and screen-reader users must traverse 20 decorative links before reaching the page's purpose. There is no skip link. The inspector also records a **0px left margin** for body text (`Open a battle` at 0px) and **0px left / 18px right** margins at 768.

## 6. The page disappears if JavaScript fails

`home.css:242–248` sets every `.reveal > *` to `opacity: 0` under the `.js` class. The class is added by an inline script in `<head>` (`index.html:13`); the content is only revealed by `app/js/home.js`. Block that one file and the page becomes: hero ring, then **a blank dark screen for the rest of the document** (`legacy-no-js.jpg`). The five reveal blocks all measure `opacity: 0`. This is not graceful degradation; it is a single point of failure. It also explains the blank full-page screenshots taken without scrolling: the content does not exist until an observer fires.

## 7. Typography has eight sizes and no scale

The inspector counts **15 / 16 / 18 / 27 / 36 / 37 / 72 / 78px** — eight sizes, two near-duplicate pairs (36/37, 72/78). The `h1` is 77.8px at 1440 (5.4vw), so it is smaller than the section heading at 78px. Body is 16px everywhere; the "Every figure, sourced" heading is 72–78px but carries one table. The result is neither a clear display/text ratio nor a coherent rhythm. The typefaces (Cormorant Garamond + Archivo) are the right family for the product, but they are used as a skin over a screenshot ring, not as an editorial system.

## 8. The grid is ragged by accident, not by design

The inspector finds **nine different left anchors** for left-aligned text at 1440: 20px, 0px, 312px, 624px, 936px, 1248px, 1560px, and two more; the three most-used anchors hold only **41%** of the text. A 642px empty middle opens inside "Inside the model" at 768. The section paddings are 140/150px at desktop but 90/110px at mobile with no shared rhythm. The board mosaic is not a grid with intentional breaks; it is 24 equal square tiles with text dropped into whichever cells were free. The result reads as a template with holes.

## 9. "Inside the model" is a carousel of screenshots, not a demonstration

The section titled "Inside the model" (`index.html:175–222`) promises a way to read the model, but delivers six columns of instructions and five **app screenshots** in a horizontally scrolling row (`home.css:179–195`). On mobile the row is clipped at the screen edge (inspector: `side-scroll`); the arrows are hidden (`home.css:294`), so the content past the edge is effectively unreachable. There is no certainty language, no tap-a-label source card, no timeline demo, no actual interaction. It is a feature carousel with no feature.

## 10. The model path is missing; Khandaq is a table row

The page calls itself a series but shows **two models** in the hero and "The two models" section; Khandaq exists only as a row in the record table. There is no `models.json`, no status field, no ordered path, no unclickable in-progress card, no honest "not yet open" state. Uhud is a button inside a mosaic; Badr is a button; Khandaq is text. A visitor cannot tell what is live, what is next, or what to tap.

## 11. The routes are file paths, not routes

Every link points at `app/index.html` or `app/uhud.html` (`index.html:20–21`, `29–128`, `145`, `246–247`). There is no `/badr` or `/uhud`. The Khandaq row is not a link. The model pages themselves load Google Fonts from third-party origins and the landing loads **26 images / ~2.12 MB of image bytes** with no route-level caching contract. The page is not a series front door; it is a directory listing with a hero.

## 12. The footer has no sources, credits, or way to report an error

The footer (`index.html:243–251`) is three links and the year. No sources, no typeface credits, no license, no contact, no "Report an inaccuracy". Every model page also lacks a report link. For a project whose entire claim is source discipline, the closing screen offers no way to check or correct it.

## 13. Performance is spent on decoration

- **26 images**, ~2.12 MB of image bytes, most of them full app screenshots in the hero ring.
- Google Fonts CSS + font files are third-party, render-blocking, and uncached.
- The hero has no dominant LCP image; the ring's lazy images are the first visual payload.
- The 3D engine (603 KB Three.js) is not used on the landing at all.
- Every screenshot is a fixed 900×675 JPEG; the ring scales them down to 100–150px, wasting decode and bandwidth.
- No `preload` for the one image that matters, no `fetchpriority`, no responsive `srcset`.

The page is slow in the exact place it should be fast — the first screen — and static in the exact place it should be alive.

---

## Salvage list

Keep only:
- the real model destinations (`app/index.html`, `app/uhud.html`), which will become `/badr` and `/uhud`;
- the project's typographic family (Cormorant Garamond + Archivo) and the model shell's ink/bone/brass vocabulary;
- the Arabic/Urdu names and honorific treatment, once verified;
- the sourced ledger content, which the old page never actually used.

Reuse none of the layout, copy, ring, board, carousel, table styling, or reveal system. The new page starts from the ledger and the terrain.
