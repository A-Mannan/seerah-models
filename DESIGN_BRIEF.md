# Design brief — The Seerah Atlas

**Idea.** The ledger's certainty grades become a surveyor's line language — solid where established, dashed where reported, a deliberate gap where unknown — drawn over the same terrain the models reconstruct.
**Palette.** Ink-green ground `#0D1311`, bone ink `#EDE6D4`, muted stone `#A8A18F`, oxide-red accent `#B5432F`, bone field `#D9D2C0`; terrain uses moss `#46584A` and sand `#C9B88E`; the accent belongs to the action and the correction, never decoration.
**Type.** Cormorant Garamond 500/600 for display and model names; Archivo 400/500 for text, labels and ledger data; Amiri for Arabic and the honorific ﷺ; Noto Nastaliq Urdu for Urdu. Four faces only because two are script-specific.
**Type scale.** Five steps: 14–16px small, 18–20px body, 24–32px lead, 40–64px section, 72–128px display; display tracking −0.045em, leading 0.9; text leading 1.5; no size within 15% of another.
**Motion.** 180ms feedback, 650ms section entrances rising 20px with a 70ms stagger, 900ms masked hero lines, 1.2s survey-line draw; one easing family `cubic-bezier(.16,1,.3,1)`; reduced motion removes all travel and leaves the still.
**Signature.** A slow drift over the Badr terrain with abstract unit blocks and a survey line that draws itself across the field; it starts only after first paint and never blocks the poster.
**Live thing.** The certainty scrubber: three real ledger entries, three line styles, a source card that changes under the thumb; the demo is the argument, not a decoration.
**Grid.** 12 columns, 24px outer margins at desktop and 16px on phones; the 42% axis from the printed-report direction; type holds two or three left edges; cards are a traverse, never a row of equal boxes.
**Not a template.** No stock imagery, no icon cards, no glass, no gradients, no numbered eyebrows; the line language, the terrain plates and the ledger specimen are drawn from this project's own evidence.
**Arabic / Urdu.** Arabic names and ﷺ are set in Amiri with `lang`/`dir`; Urdu in Nastaliq with RTL; U+FDFA is verified in the shipped subset; no tofu, no mismatched fallback.
**Imagery.** Rendered terrain plates from the project's own scene and drawn survey maps; no photographs of people, no AI-generated faces, no archival image presented as a battle photograph.
**Accessibility.** One h1, a skip link, visible focus, 44px targets, AA contrast, keyboard-operable demo, `aria-live` source card, no content hidden when JS fails.
**Reference principles.** Mapping Inequality: map as evidence, metadata beside the artifact; Cooper Hewitt: object-first, one accent, let the collection carry the page; NBC Detroit: full-bleed subject, restrained type, credit the image. Principles only; no layout, assets or code copied.
**Direction decision.** Chose the printed-report direction (seed 1449456521) over the gallery-wall direction: the report can hold live terrain, a traverse and a source card without breaking its calm; the gallery wall reduced the models to three plinths and could not carry the ledger.
**Model fit.** The landing and the model pages share Cormorant/Archivo, ink/bone, phase names, honorifics and the no-figure rule; the landing uses oxide as the annotation accent, while the models keep brass for playback controls.
**Non-negotiables.** Never depict the Prophet ﷺ or any Companion; no faces; every historical statement or number carries a ledger ID or is a non-factual question; no invented stats, testimonials, logos or scholar approval.
