# MAK-026 portrait fix — mak-action2 pledge addendum

Change (candidate only, from 68293b0c…): portrait pledge shot pulled west/back
(p0 [−6,24,14] → p1 [−16,30,28]; look [33,7,−27.5]→[35,7.5,−29]) and the
existing city crowd restaged 3 m east at the pledge cut ([14,−30]→[17,−30];
same instances, 300 desktop / 180 portrait, no new persons). Desktop shot and
geometry unchanged.

Result at t=0.80:
- Portrait plate: crowd band legible along Ṣafā's foot from the left edge to
  the hill base (~40 figures in frame), hill + standard centre-right, labels
  "the pledge at Ṣafā…" and "THE PEOPLE OF MAKKAH" visible. Kaʿbah roof
  corner enters the lower frame (context, no label clash).
- Desktop plate: crowd band along the foot, east end at the hill base with no
  burial/clipping visible; labels visible. Desktop pass retained.
- Bounds: portrait x[−6.9,32.0] z[−32.5,−27.7]; desktop x[2.0,32.3]
  z[−30.6,−25.9] — east edge at the hill skirt, figures stand on the paving.

Validation (`mak-action2-pledge-validation.json`, zero errors): same camera
at 0.5/1/1.5/2 both viewports, replay equal both, reduced-motion held both,
geometry signature 5a4e816b (61 meshes, 162390 verts) unchanged.

Verdict: MAK-026 PASS desktop + portrait. MAK-019 remains owner-blocked.
