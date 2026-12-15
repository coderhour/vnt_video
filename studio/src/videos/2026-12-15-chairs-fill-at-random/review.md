# Review: 2026-12-15-chairs-fill-at-random

Verdict: **FIXES 1 MUST + 5 NICE**

Math: re-solved blind (E1..E6 = 1, 1, 5/3, 2, 37/15, 26/9; distribution for 6 chairs = {2: 1/9, 3: 8/9}); verify.py passes.
Every spoken step is true as said: endings (1-3-5 max, 2-5 only-two, one kid never ends it), the tree, the 2/6 × 1/3 = 1/9 path,
the recursion table, all five trap stories (C = 2·1/3 + 3·2/3 = 8/3 is correctly worded "what you'd get if"), variant
1 + 37/15 = 52/15 on the 8-seat circle. No answer leak before try1 (only the one demo kid on chair 3); ✓ on D, 26/9 and 52/15
appear exactly on their reveal words, chimes at line end. Packaging OK: intro 7.0 s, card + choices at 7.0 s, title 60 chars, thumb
"Room for One More?" shares no word with the title and shows no answer, chapters all ≥ 10 s and match timeline, "(Level 5 of 5)",
pinned_comment present, meta.json valid, 4:58. Near-twins checked (four-couples-apart, reseat-not-next-door, chairs-beside-someone):
different problems, no copied scenes or wording. "Hazel" is unique in hooks.txt.

1. **MUST** — sol1-answer L2, `Answer1`: the green answer box is too short; the denominator "9" of `= 26/9` sits on / crosses the
   box's bottom border (box 580–810, the 9 ends at ≈ 812). Fix: `<Card x={600} y={570} w={720} h={265} …>` (bottom 835 < 860)
   and `<Eq x={960} y={592} …>`; keep size 88. Re-check the still of sol1-answer L2.

2. NICE — sol1-two L5, `Two`: "3 kids = 8/9" is placed at y=510, ABOVE "only 2 kids = 2/6 × 1/3" and "= 1/9", so it reads before
   the thing it is derived from. Move it after the 1/9: `<Label x={1250} y={725} center={false} … size={56} color={OK}>3 kids = 8/9</Label>`
   (right of "= 1/9", ends ≈ x 1580).

3. NICE — intro hook shares the frame "X's …: Can/Could you predict …" with `2026-12-15-ana-misses-her-hat` ("Can you predict how
   many students got their own?"). If the intro is re-voiced anyway: "Hazel's rule: nobody sits beside anybody. How many sit, on average?"
   (11 words; keep ≤ 8 s).

4. NICE — variant / try2 / variant-answer L1, `RoundTable`: the side-view chair icon rotated around the circle reads oddly (the left
   and right chairs look like sideways brackets, the diagonals like tilted boxes). Use a top-down seat for the round table: a
   rounded square seat (≈ 70×70 at s=0.55) with a thick arc back on the side AWAY from the table, rotated to face the centre; same
   taken / blocked states. Keep R and positions.

5. NICE — thumb (`Thumb`): blocked chairs (1, 3, 5) are very pale at phone size (opacity 1 − 0.55). In the Thumb only, raise the
   blocked chair opacity to ≈ 0.8 and darken the chair outline to `#9aa5b1` so the six-chair row reads at scale 0.25.

6. NICE — sol2-table L1: the 4-chair demo's "2 kids" tag appears on the last word ("two", frame 182) and its window ends at L[1]+6,
   so it is on screen < 1 s. Move the L1/L2 window boundary from `L[1] + 6` to `L[1] + 30` (both the L1 `Win` end and the L2 `Win`
   start; the three-chair row's first event is "the middle", well after that) so the tag holds ≈ 1.5 s; the table row "4 | 2" already stays.

## Fixed
1. MUST answer box: done (Card y=570 h=265, Eq y=592).
2. NICE "3 kids = 8/9" moved after 1/9 (x=1250 y=725): done.
3. NICE intro re-voiced "Hazel's rule: nobody sits beside anybody. How many sit, on average?" (intro 6.1 s; cue 'could you' -> 'how many'; hooks.txt row appended): done.
4. NICE round-table top-down seats (rounded square + outer arc back): done.
5. NICE thumb blocked chairs opacity 0.8 + outline #9aa5b1: done.
6. NICE sol2-table window boundary L[1]+30: done (not separately still-checked; window only).
Duration 4:57 (297.5 s); chapters re-copied to meta.json.
