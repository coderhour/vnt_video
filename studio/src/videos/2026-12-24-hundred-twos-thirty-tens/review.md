# Review: 2026-12-24-hundred-twos-thirty-tens

1. MUST sol2 L3-L4, variant-answer L2-L3 (table): "2⁶⁰ … = 8", "a = 2¹⁰⁰ … = 1024" stood for about 1 s before the exponent came: false equations. Fix: value first, "=" together with the exponent.
2. MUST sol1-tens L4, sol2 L3, traps L2: 1024 came 22 and 18 frames after its word, 1000 17 late, 100 9 late (words.json late; voice at line frames 57, 91, 251, 224 by waveform). Fix: fixed offsets.
3. MUST sol2 L4: "3⁶ = 729" up 1.7 s. Fix: hold it through L5, under the new row.
4. MUST captions with ⁶ or ⁴ (question L2, sol2 L4, variant L2, variant-answer L5): the font has no such glyph, so 3⁶⁰ showed a tiny thin 6 beside a big bold 0. Fix: captions in words; "6 threes: 729".
5. MUST sol1-tens L6: the pair c < b, b < a vanished 7 frames before the chain began (blink). Fix: straight cut on "c".
6. NICE try1: countdown ring 6 px from the caption, heading close to the choices, 10-tiles at the card edge. Fix: ring at 94 %, smaller tile gap.
7. NICE captions "all 3 the same exponent", "Put these 3 in order". Fix: "three".
8. NICE variant-answer L5: order row close to the now two-line caption. Fix: 8 px up.

Checked, no change needed: "thirty" at sol2 L2+44 is right by waveform; recap L2 is true (1024) and clear; every <, > and power on screen; "a > b ⇒ b < a" stays 1.9 s and b < a carries on over the cut; captions with only ⁰¹²³ are uneven but readable.

## Fixed

1. "=" keyed to the exponent.
2. Offsets changed, noted in brief.md.
3. Up until sol2 L6, 76 px, clear of the row above.
4. Four captions reworded (the question's no longer repeats "Here's today's AMC 8-style puzzle"); verify.py now checks those powers in the spoken lines.
5. Checked on consecutive frames 3870-3872.
6. Done.
7. Done.
8. Done.
