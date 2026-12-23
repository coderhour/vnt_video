# Review: 2026-12-21-candy-fairness-rule

Verdict: **FIXES: 4 MUST + 4 NICE**. The math is correct.

**Math (checked).** I solved it blind: each share is at most 6, and C(14,2) − 3·C(7,2) = 91 − 63 = **28**. The table method gives
1+…+7 = 28. The variant with 11 candies: each share is at most 5, and 78 − 3·21 = **15**, which matches the table 0+1+…+5. `verify.py` passes.
Every trap story is true as spoken: E = 91 (no rule). D = 91 − 2·21 = 49. A = 7 sets with each part ≤ 6 (660, 651, 642, 633, 552, 543, 444).
B = 19 = the partitions of 12 into at most 3 parts. Two greedy kids at once would need 7 + 7 = 14 > 12, so nothing is removed twice.

**Packaging (checked).** The intro runs 7.2 s, and the question card and choices are up at 7.2 s. No number leaks before the pause: no 6, no cap, no 28.
In sol1 nothing that sums toward the answer shows before L8: no running sums, and the sum row has no "=". The variant's 15 shows only on
variant-answer L5. The chimes sit at line end. Chapters start at 0:54, 2:11, 3:19, 4:02 and 4:54, each ≥ 10 s, and the video runs 5:14.
The title is 58 characters, and the thumb ("Nobody Hogs It?") shares no word with it and reads at phone size. The description has
"(Level 5 of 5)" and the chapters. The pinned comment is present, and meta.json is valid.

## Fixes

1. **MUST: sol2-greedy L4, the ✗ and "two greedy kids? impossible" (Composition.tsx `Greedy`).** Both appear on "No!" (word frame 211)
   and are gone at `L(4)` = 231, so they show for **0.67 s**. Every result should stay on screen for at least 2 s. Also, the ✗ at `x=1560`
   overlaps the "12" of `7 + 7 = 14 > 12`. Fix:
   - change `end={L(4)}` to `end={L(5)}` on the `7 + 7` EqSplit, the `Cross` and the "two greedy kids? impossible" Label. They then stay
     through "So nothing is taken away twice", which is the line they justify. Nothing collides: `91 − 63` sits at y=200, and `C ✓` (y=360)
     only appears in L6.
   - move the Cross from `x={1560}` to `x={1650}`.

2. **MUST: traps, D card.** The Label "only 2 of 3 kids" at `y={ey + 100}` runs into the bottom of the "D · 49" chip (chip ≈ y 154–240,
   text from y 230). Fix: put it beside the chip: `<Label x={dx + 260} y={ey + 34} …>only 2 of 3 kids</Label>`. It ends at about
   x=1650 < 1860.

3. **MUST: traps, A card.** The set chips are about 78 px tall but stacked at 72 / 74 px steps, so their borders overlap ("6, 6, 0" over
   "5, 5, 2", and the same in the orders grid). Fix:
   - SETS `y={ay + 16 + Math.floor(i / 4) * 82}`
   - ORDERS `y={ay + 184 + Math.floor(i / 3) * 82}`
   - A card and B card `h={355}` (bottom 850 < 860)
   - "6 orders" Label `y={ay + 240}`

   The last orders row then ends at about ay+344 = 839, inside the card.

4. **MUST: asked L1 is copied word for word from the near-twin.** It matches `2026-11-16-candies-one-to-five`'s asked L1
   ("Identical candies means only HOW MANY each kid gets matters, not which ones."). L2 also opens with that video's "But the kids are
   different." New lines:
   - L1: "The candies are all alike, so we only count how many each kid gets."
   - L2: "The kids are not alike, though. Five, four, three is not the same way as three, four, five."

   In `Asked`, re-anchor `wf(scene, 0, 'identical')` → `wf(scene, 0, 'alike')` and `wf(scene, 0, 'only how many')` → `wf(scene, 0, 'how many')`.
   L2's `sq(...)` anchors ('five four three', 'same way as') still match. Re-voice both lines and re-run the name/word check.

5. **NICE: sol1-count L3/L4, spoken vs shown.** "Eleven are left" and "Ten are left" are spoken, but 11 and 10 never appear on screen.
   Add grey Labels (size 48, `MUT`): "11 left" at `x={1130} y={rowY(1) + 12}`, timed to `wf(scene, 2, 'eleven')`, and "10 left" at
   `x={1130} y={rowY(2) + 12}`, timed to `wf(scene, 3, 'ten')`. End both at `L(6)`. They sit right of the "+1" marks (x 1034–1100) and
   below the strip (y ≤ 308).

6. **NICE: sol1-count L5 strip.** The "→" arrows between the 6 / 5 / 4 chips render small and sit low, so they look like subscripts.
   Use `y={214}` and center them between the chips (`x={1180 + i * 150 - 22}`).

7. **NICE: hook pattern.** "Write down your number!" is the same number-prompt pattern as four other videos in today's batch:
   Lionel ("Pick a number!"), Victor ("Put a number on it!"), Patrice ("Pick a number before we start") and root-pairs ("What's your gut
   number?"). The wording and the name are distinct, so this isn't a blocker. If you want a different pattern (real-world setup, 12 words,
   no cap or method): "Bianca's family has one candy rule: nobody out-grabs the other two." The intro art stays as it is.

8. **NICE: recap sign-off.** "Next time you split a snack, …" opens the same way as `2026-11-29-ann-gets-most`'s sign-off ("Next time you
   split a snack, count the ways first."). Alternative: "Share your next snack the fair way. Bye for now!"

## Fixed
1. done: Greedy 7 + 7 EqSplit, Cross (now x=1650) and label end at L(5).
2. done: D card label beside the chip.
3. done: A/B cards h=355, set and order chips on 82 px steps, "6 orders" y moved.
4. done: asked L1/L2 reworded and re-voiced, anchors 'alike' / 'how many'; voice check and word timing re-run.
5. done: "11 left" / "10 left" grey labels.
6. done: arrows moved to y=214, centered between chips.
7. skipped: hook kept (non-blocker; intro art is keyed to its words). Row appended to hooks.txt with the new sign-off only.
8. done: sign-off now "Share your next snack the fair way. Bye for now!"; chapters in meta.json description updated (0:53, 2:10, 3:19, 4:02, 4:54).
