# Component and keyboard map

## Gate

| Component | Content | Keyboard / touch | State |
| --- | --- | --- | --- |
| Masthead | The Seerah Atlas · Arabic name · nine models live | Text only; skip link first | Always |
| Selected-field stage | Real model image for the current field, slow drift unless reduced motion | No interaction on image itself | Selected field |
| Field plate | Year, English name, place descriptor, plan mark | Text; not a control | Swaps with selection |
| Entry action | `enter the field` | Link, Enter opens the shown field, visible focus | Always on the selected field |
| Chronological register | Nine rows in historical order: year, English, Arabic, image | One Tab stop per field; hover/focus previews; Enter opens directly | One current row; direct links for all |
| Survey footer | Whole-road note + `the survey map` | Button opens the existing map dialog, Escape closes | Always |

The selected row and the entry action always resolve to the same generated route. A row remains a direct link; selection never traps the visitor in a two-step preview.

## Shared model shell

| Component | Content | Keyboard / touch | State |
| --- | --- | --- | --- |
| Instrument bar | Field wordmark, 3D survey (where supplied), battles, map, sound, walk/orbit, language | Tab order left to right; Escape closes dialogs | Sound/language/walk have pressed states |
| World labels | Existing scene labels only | Not interactive; kept out of reserved UI rectangles | During phases |
| Legend (where supplied) | Existing field key | Collapses on narrow screens | Hidden in walk |
| Transport | `play` at rest, timeline, 0.5×/1×/1.5×/2×, restart, elapsed time | Space toggles play, arrows scrub in reading direction, timeline uses pointer capture | Playing/paused; Urdu timeline runs RTL |
| Walk / orbit | One text-and-icon mode control | Enter: walk at safe spawn. Escape or the control: orbit. Pointer lock never required | `aria-pressed` true while walking |
| Walk hint | One-line keyboard/touch reminder | Not focusable; disappears when walking ends | Visible only in walk |
| Touch pad | Left-thumb movement on coarse pointers | Drag; release zeros movement | Visible only in walk on touch; never on desktop |
| Dialogs | Existing battles, map, 3D survey, speed | Traps focus, Escape/close restore focus | Closed by default |

## Strings (English / Urdu)

| Role | English | Urdu |
| --- | --- | --- |
| Mode action in orbit | walk | چلیں |
| Mode action in walk | orbit | گردش |
| Mode accessible name in orbit | walk through the field | میدان میں چل کر دیکھیں |
| Mode accessible name in walk | return to the model view | نمونے کے منظر پر واپس |
| Keyboard hint | WASD or arrows to walk · drag to look · shift to quicken · esc to return | چلنے کے لیے WASD یا تیر · دیکھنے کے لیے گھسیٹیں · تیز کے لیے شفٹ · واپسی کے لیے esc |
| Touch hint | left thumb to walk · drag the field to look · tap orbit to return | بائیں انگوٹھے سے چلیں · دیکھنے کے لیے میدان گھسیٹیں · واپسی کے لیے گردش دبائیں |
| Entry action | enter the field | میدان میں داخل ہوں |

Honorifics, existing phase names and ledger labels are reused unchanged. New copy is control language only: no article, narration, caption, information card or new historical claim.

## Focus order

1. Skip link.
2. Masthead wordmark (home).
3. Nine chronological register rows in order.
4. Survey map action.
5. On a field: wordmark, survey/teardown (if supplied), battles, map, sound, walk/orbit, language.
6. Transport: play, timeline, speed, restart.
7. Open dialog content, then return to its trigger on close.

## Walk state rules

- Enter pauses the reel. The visitor is anonymous; no avatar, weapon, reticle or interaction verb.
- Exit restores the current phase camera; phase clock does not advance while walking.
- A scrub or phase change while walking relocates the visitor to the new phase's safe spawn after rebuilding colliders.
- Play, atlas, map, teardown and mode controls remain usable; play exits walk before resuming the reel.
- Mobile portrait framing and safe areas are part of the component, not an afterthought.