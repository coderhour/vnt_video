# Review: 2026-12-24-spinner-four-paints

Maths, narration vs screen, leaks and timing: checked on every line at its end and at its middle; verify.py passes (240, variant 260). No parent leftovers.

1. MUST: sol2-row and variant-answer, "Cut it open … straighten it into a row": the pieces fly straight to their places, so section 5 (4) crosses over 1 and all pile up with
   numbers hidden. It doesn't show a circle being cut and straightened. Fix: open the ring at the cut, the pieces staying in order and side by side.
2. MUST: sol2-glue and variant-answer, the row closing into a smaller circle: the same pile-up (section 3 hides 2, 4 covers 1). Fix: the same bend run backwards.
3. NICE: same moments: the rim and arrow fade while the pieces are already elsewhere (an empty ghost circle). Fix: rim only when the circle is closed.
4. NICE: glue slide: the last square runs over square 2 on its way to square 1. Fix: keep it under the row until it reaches square 1.
5. NICE: sol2-chain, circle(5): "324" has no "where from" on screen, while 108 is labelled row(4). Fix: small "row(5)" over 324 and "circle(4)" over 84.
6. NICE: thumb: the "?" marks huddle at the hub, one near the arrow. Fix: centre them in their sections.

## Fixed

1. Fixed: the ring opens at the red cut and flattens into the row, pieces in order, no overlap (`chain` / `bend` / `outline`).
2. Fixed: the row bends back into the circle of 4 (variant: 3) the same way.
3. Fixed: rim and arrow show only while the circle is closed.
4. Fixed: the last square travels below the row, then rises onto square 1.
5. Fixed: "row(5)" and "circle(4)" stand over 324 and 84, on their words.
6. Fixed: "?" marks centred in their sections.
