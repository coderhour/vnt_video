# Review: 2026-12-14-twice-the-inside-dots (Opus, independent)

**Verdict: FIXES, 2 MUST + 4 NICE.** The maths is correct.

## Math (checked)
- Solved blind: Pick's rule gives 9 = I + 4 − 1, so I = 6 for ANY Nora shape. Leo has I = 12 and area 12 + 4 − 1 = **15 (A)**. Every step holds.
- `verify.py` runs ALL OK (Pick's rule brute-forced on lattice triangles, both example triangles counted, traps, variant).
- **Builder's recount of Leo's inside dots (12) is right.** The brief's list was wrong. Triangle (0,0),(6,0),(2,5):
  row y=1 has x=1..5 (5 dots), y=2 has x=1..4 (4), y=3 has x=2,3 (2), y=4 has x=2 (1), which makes 12. The code uses `cls()`,
  so the drawn dots are correct (checked on the L6 still: 5/4/2/1).
- Variant: 10 edge dots and area 12 give I = 8. Then 3 × 8 = 24, and 24 + 5 − 1 = **28**. Correct, and verify.py finds both shapes.
- Traps as spoken: C 9×2=18, B 12+4=16, D 12+8−1=19, E (9 inside) 18+4−1=21. All true, and all are phrased "what you'd get if".

## Fixes

1. **MUST: sol1-shapes L5–L6, "The slanted sides still miss every dot" while a dot visibly sits on the side.** At U=90 the
   right side (6,0)→(2,5) passes 0.156 units (14 px) from the dots (5,1) (inside) and (3,4) (outside). A grey dot has
   r=9 and the line is 9 px wide, so the gap is about 0 px. Once (5,1) turns green in L6 (r=18), it sits right on the line. The still
   for L6 shows it as a 9th edge dot, and a kid recounting would get 9 edge dots and 11 inside.
   This can't be avoided on any lattice triangle with sides this long, so make the gap visible:
   - In `Shapes`, draw this grid with smaller dots and a thinner outline: grey `r = 6`, green/violet paint `r = 0.11 * U`
     (≈10), `Poly width = 5`. This needs a `dotR` prop on `Lat`/`Fig`; leave the other scenes as they are.
   - At L5, from `w(4,'slanted')` to L6 (the tallies are hidden then), add a zoom inset: a white circle, r=150, centred
     (1500, 560), showing the 3× magnified neighbourhood of maths point (5,1) with the right side, so the gap
     between the dot and the line is obvious. Add a thin amber connector from the inset to GP([5,1]), and a 52 px label "just misses!" under the
     inset at y≈730. It needs no new narration, because the line already says it.
2. **MUST: sol1-shapes L4 and L7, the chip covers the fraction.** `EqSplit` y=470 with `\dfrac{1}{2}` reaches y≈610. The
   "✓ It fits!" chip (y=590) and the "✓ Leo's kind of shape" chip (y=590) sit on the denominator "2"; in the L7 still the 2 is
   hidden. Move both `Chip`s to `y={650}`. Nothing else in the scene is at x 1130–1700, y 650–730.
3. NICE: traps, card E. Its second row `18 + 4 − 1 = 21` (card-relative y=274) touches the card's bottom border. Use `h={380}`
   (the bottom moves to y=830, still above 860).
4. NICE: variant-answer L1. The `\dfrac{1}{2} × 10 = 5` row (y=200) and the `5 − 1 = 4` row (y=335) nearly touch: the
   denominator ends at about y=330. Move the second row to `y={360}` and the "edge part = 4" chip to `y={490}`.
5. NICE: near-twin wording. sol1 L3 "Area equals the inside dots, plus half the edge dots, minus one." is word for word
   the same as `2026-11-18-tilted-square-9-dots` (sol2 L2), and sol1 L4–L5 repeats its "test it on a square … It works!" beat.
   The formula line can stay (it is the rule). For variety, change sol1 L5's ending to "And two times two is four. The rule
   checks out!" and update `wf(scene, 4, 'works')` to `'checks'` and the chip to "✓ It checks out!". The visuals are already different (no
   tilted square, no box-minus-triangles). `2026-12-14-pegboard-area-six` shares nothing (it uses a parallel-line method).
6. NICE (no change needed, for the record): the builder's note on the SignOff. The `SignOff` covers the recap bars from 0.1 into
   recap L2, which is the sign-off line itself ("Grab some dot paper… Happy dot counting!"). That follows SKILL §3 step 9. Recap L1
   keeps the bars and both text rows on screen for its whole 4.6 s, so nothing is lost.

## Checked and fine
- No leaks: 15, "6 inside", "12 inside" and the ✓ on A first appear at sol1-nora L3/L4/L6, as the narration reaches them. "= 15" comes in at L6+16
  (the word "fifteen" is at +18). The caption of L5 ends "That makes" (no number). The variant card shows no 8, 24 or 28, and "= 28"
  and the badge come at variant-answer L4. Before the pause, Leo is only a "?" card, and Nora's inside dots stay plain grey.
- Packaging: the intro is 6.9 s (one line, guess-first, leaves 18 open). The question card and choices are up at 7.2 s. The title is 57 chars,
  hook first, ends "| AMC 8 Geometry", with no answer. The thumb hook "Twice as Big?" shares no key word with the title (Double/Inside/Dots/Area),
  reads at phone size, and shows no answer or Leo shape. Chapters are 0:00/0:53/2:39/3:14/3:52/4:14/4:37 and each lasts ≥ 10 s (the recap is 11.7 s).
  "(Level 5 of 5)" is present (a period is missing after it, trivial), and so are pinned_comment and `"mp4": "pending"`. Duration is 4:49. Query test passes
  ("Pick's theorem" and "dot paper"/"dots inside" are in description line 3).
- Hook wording and the Nora/Leo/Fern names don't clash with the other 2026-12-14 entries in hooks.txt.
- Captions are ≤ 2 lines. Text is ≥ 48 px. Nothing sits below y≈860. The pause cards show the question, the choices, Nora's figure and the countdown (5 = hold).

## Fixed
1. MUST sol1-shapes inset: done (dotR/lineW props on Lat/Fig, smaller dots + thin outline, 3x zoom inset with amber connector and "just misses!" label from 'slanted' to L6).
2. MUST chips L4/L7 moved to y=650: done.
3. NICE traps card E h=380: done.
4. NICE variant-answer rows y=360 / chip y=490: done.
5. NICE sol1 L5 reworded "The rule checks out!", cue 'checks', chip "It checks out!": done (voice check passed, words.json rebuilt, chapters re-copied; duration 290.4 s).
6. NICE SignOff note: no change needed.
