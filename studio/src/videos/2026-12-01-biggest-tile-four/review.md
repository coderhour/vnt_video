# Review: 2026-12-01-biggest-tile-four

Verdict: FIXES 2 MUST + 4 NICE. Math correct.

## Checks passed
- Math: re-solved blind. a = 4x, b = 4y, x ≤ y ≤ 5, gcd(x, y) = 1 gives (1,1)…(1,5), (2,3), (2,5), (3,4), (3,5), (4,5) = 10 (B).
  verify.py passes. Variant (side 3, b ≤ 18): y ≤ 6, φ-style column counts 1+1+2+2+4+2 = 12, correct. Every trap story is true
  as spoken (15 = all x ≤ y pairs; 25 = all ordered pairs; 19 = ordered coprime pairs = 9·2+1; 9 = leaving out 4×4).
- No answer leak: "10" / B ✓ appear only on sol1-list L7 (and sol2 L7); "12" only on variant-answer L4; reveal captions
  are just "10!" / "12!". Nothing before the pause labels 10/11/12; intro figure (8×16, 8 small tiles, 2 tiles) and the asked
  figure (7×4 tile strip) put nothing nearest 10.
- Reveal timing on the new whisper words.json: all reveals checked on the current stills (number line 4…20, row/column
  ticks, tags, sums, ✓/✗ cells, traps) land on their spoken words; nothing shows ahead of its word.
- Packaging: intro 7.7 s; question card + choice row up by ~8 s. Title 57 chars, hook first, ends "| AMC 8 Number Theory",
  no answer. Thumb "Which Rectangles Count?" shares no word with the title, reads at phone size, no answer. Description per
  §7 with "(Level 5 of 5)"; chapters 0:00 / 1:00 / 2:47 / 3:34 / 4:15 / 5:06 match timeline.json, each ≥ 10 s.
  pinned_comment present. Duration 5:26. Captions ≤ 2 lines, nothing below y ≈ 860, text ≥ 48 px.

## Fixes
1. **MUST** sol2 L7–L8 (Composition.tsx line ~496): the 72 px row `1 + 1 + 2 + 2 + 4 = 10` at (100, 260) runs to x ≈ 990
   and its "10" lands on top of the grid's row label "1" (row labels sit at x 910–990). Take `= 10` out of that EqSplit
   and put it on its own row:
   `<EqSplit x={100} y={370} size={72} parts={[[T\`= 10\`, at(scene, 6)]]} lastColor={OK} />` (the "Bigger limit?" card
   starts at y 500, so y 370 is free). Keep the sum row at (100, 260) without the last part.
2. **MUST** variant-answer L4 (line ~599): same collision: `1 + 1 + 2 + 2 + 4 + 2 = 12` at (100, 600), 58 px, ends at
   x ≈ 966 and "12" sits on the G6 row label "5" (x 914–994). Move `= 12` to its own row:
   `<EqSplit x={100} y={690} size={58} parts={[[T\`= 12\`, at(scene, 3)]]} lastColor={OK} />`, sum row stays at y 600.
3. **NICE** sol2 L5: the "prime" label at (1590, 460) sits beside ROW x = 3, so it reads as "row 3 is prime", not
   "y = 5 is prime". Move it to the left panel: `Label x={110} y={420} center={false}` with text "5 is prime" (5 and
   "prime" are both spoken on that line), same start.
4. **NICE** captions: caption_digits leaves some "one"s as words next to digits: sol2 L2 "When y is one or 2",
   sol2 L6 "One plus one plus 2 plus 2 plus 4", variant-answer L2 "gives one, 1, 2, 2, 4" (reads like a typo),
   variant-answer L3, sol1-list L1/L6, sol2 L4/L5. Add `"captions"` overrides in narration.json, e.g.
   "Counting by the letter y gives one, one, two, two, four. For six, only one and five work, so two." →
   "Counting by the letter y gives 1, 1, 2, 2, 4. For 6, only 1 and 5 work, so 2."; same pattern for the others
   (keep "One shares nothing" / "One pair" as words, they are not counts in a list).
5. **NICE** thumb: "Which Rectangles Count?" is close to tile-and-square-sides' "Which Rectangle?" (same batch, same
   tile theme). Swap to the brief's option 5 hook "Not Every Multiple!" (no shared word with the title, no answer).
6. **NICE** hook: "both sides multiples of four, yet its biggest tile isn't four" hands the viewer the key insight
   (multiples of 4 aren't enough), which steers them off choice C 15 before the pause. Accepted in the brief and it is a
   true, concrete claim, so optional; only worth changing if the intro is re-voiced anyway. A replacement must stay
   size-free and not mention multiples, e.g. "Asha swears her rectangle's biggest square tile has side four. Is she
   right?" (keep the 8 × 16 figure and its merge).

## Fixed
1. done: sol2 `= 10` on its own row (sum row moved up to y 190, `= 10` at y 290 so it clears the "fix y" chip).
2. done: variant-answer `= 12` on its own row at y 690.
3. done: "5 is prime" label moved to the left panel under the chip (y 530), ends when the sum appears.
4. done: caption overrides in narration.json for the "one" lines (sol1-list L1/L6, sol2 L2/L4/L5/L6, variant-answer L2/L3).
5. done: thumb hook now "Not Every / Multiple!".
6. skipped: intro not re-voiced (optional).
