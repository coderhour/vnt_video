# Review: 2026-11-29-grandma-candy-table (independent, SKILL §8)

**Verdict: FIXES, 3 MUST + 7 NICE. The math is correct.**

**Math.** I re-solved it without looking first. Kids are distinguishable by seat. Case 1, no zeros: C(7,3) = 35. Case 2, one zero:
4 × C(7,2) = 84. Case 3, two zeros across: 2 × 7 = 14. Total **133** (C). The complement gives the same result:
C(11,3) = 165, minus 4 × 7 = 28 (a neighbor pair of zeros), minus 4 (three zeros), = 133. Four zeros can't happen because the
total is 8. Variant, 6 candies: 10 + 40 + 10 = **60**, which is not one of the choices. `verify.py` passes. Every trap story is true as spoken:
165 ignores the rule, 119 = 35 + 84, 126 = 35 + 84 + 7, and 137 = 133 + 4, which breaks the rule as stated.

**Checks that passed:** No answer leaks. Before the pause there is no case split and no 35/84/14/133, and the choices pulse evenly. 133 and
the ✓ on C appear only on sol1-total L2. 60 appears only on variant-answer L5, and the chimes come at line ends. Nothing in the figure is measured.
Spoken numbers match the screen through sol1, sol2 and traps. Every caption fits in 2 lines, and nothing sits below y ≈ 860.
Text sizes: `Label` and `Chip` clamp to ≥ 48. The badges are 52. `EqSplit` word parts are ≥ 53 (smallest: sol2 L2 at size 68 gives 53). KaTeX is ≥ 56.
I found nothing under 48 outside the shared chrome.
Packaging: the title is 49 chars, leads with the hook and ends "| AMC 8 Counting", with no answer. The thumb hook "Zero Next to Zero?"
shares no word with the title, reads at phone size and shows no answer. Chapters run 62/110/51/47/21/35/20 s and match the timeline.
"(Level 5 of 5)" is present, `pinned_comment` is present, and the video runs 5:46.
The hook "Grandma's round-table rule: … Count the ways before I do!" is unique in hooks.txt. Zoe's hook is "Four red tiles…",
which is not a "'s rule:" opener, and no other hook uses "rule:" or "before I do". The hook makes no size claim and names no method.

## Fixes

1. **MUST: intro/question, the question card + choices arrive at frame 246 (8.2 s).** Show them in the intro's last
   second. In `Intro`, let `q0 = lineEnd(scene, 0)` (≈ frame 206, right after "…before I do").
   - Table: `const k = ease(f, q0, 26); t = { cx: 960 + (420 - 960) * k, cy: 470, s: 1 - 0.3 * k }` (the same move
     `Question` does now).
   - Wrap the rule card, both `disc`s, the ✗, the "2 neighbors" label and the "Count the ways!" chip in `<Win to={q0 + 8}>`.
   - Give `QCard` a `start` prop (default 0) used in `fadeUp(f, start, 8)`. Render `<QCard w={CARD_W} start={q0} />` and
     `<ChoiceRow x={RX} y={CHOICE_Y} start={q0 + 8} />` in `Intro`.
   - In `Question`: draw the table at `TB_Q` with no tween, `<QCard … start={-30} />` and `<ChoiceRow … start={-30} />`, so nothing
     re-animates at the cut.
   Result: the card is fully up by ≈ 7.1 s and the choices by ≈ 7.4 s.

2. **MUST: sol1-none L4, "divide by six" has no "where from".** A kid can't see why 6. Split L4 into two lines:
   - L4a: "Seven choices for a cut, then six, then five."
   - L4b: "But the same three cuts can come in three times two times one, six orders. So divide by six."
   On screen for L4b, replace the note "the order of the cuts doesn't matter" (y 360) with a row built as spoken:
   `\text{same 3 cuts: } 3 \times 2 \times 1 = 6 \text{ orders}` (size 56, VIO). `÷ 6` should appear on "divide by six" as it does now.
   Keep the scene's line indices in `None` in step (L5 becomes index 5).
   (NICE, same idea for sol1-one L3: end it "…now we pick two cuts. Two cuts come in two orders." and add a small "2 orders" label
   beside "2 cuts".)

3. **MUST: recap L3, the sign-off copies the sibling `ann-gets-most`.** Ann's is "Next time you split a snack, count the ways first." Ours is
   "Next time you share a snack around a table, check the neighbors first." Same bank, same candy-sharing topic, same batch.
   Reword it, for example: "Try Grandma's rule at your next snack time: no two empty neighbors! Enjoy the candy!" Keep `SignOff`
   `text="Enjoy the candy!"`.

4. **NICE: sol1-two L2, the seven pair chips overlap.** They are about 85 px tall on a 64 px pitch (x 1060, y 385 + k·64), so each one covers the one above.
   Lay them out in two rows: `x = RX + (k % 4) * 190`, `y = k < 4 ? 400 : 490`. Nothing else uses y 400–560 during L2, and
   "other 2 share all 8" sits at y 270.

5. **NICE: sol2 L2, the candies-and-dividers row isn't linked to a share.** Nothing shows why a row with 3 dividers is one way to share.
   With no narration change, from "spots" (L2) color the four groups with `SCD` in seat order (top, right, bottom, left), add the
   same colored underline bars `CandyLine` uses, and set small seat-colored count badges on the mini table (2, 1, 3, 2).
   Better still: make the example `●●||●●●|●●●`, where two dividers side by side give one kid 0. It shows why zeros are counted here.

6. **NICE: sol2 L4, "seven ways each" has no "where from".** Add a soft chip `like Case 3: 1 + 7 … 7 + 1` (AMB, size 48) at
   (RX, 600) from `w(3, 'seven')` until L5.

7. **NICE: variant-answer L1/L2, "five gaps, three cuts" and "five gaps, two cuts" are spoken but not labelled.** Add the main
   case's labels over the candy line: `5 gaps` at (cx + 200, y − 130) from `w(0,'gaps')` / `w(1,'gaps')`, and `3 cuts` / `2 cuts` at
   (cx − 200, y − 130) from `w(0,'cuts')` / `w(1,'cuts')`. Each should end with its candy line.

8. **NICE: traps L2 (A 119), the dashed "two zeros across" chip overhangs the card's bottom border.** It sits at Y(1)+96 and is about 80 px tall,
   while the card ends at Y(1)+164. Move it to `y={Y(1) + 84}` and the "skipped" label to `y={Y(1) + 90}`.

9. **NICE: traps, the strikes sit high and run past the row.** In the B row (w 600), the strike ends about 50 px right of "= 126" and crosses the top of the digits.
   Use `y={Y(2) + 52}`, `w={540}` for B, and `y={Y(3) + 52}`, `w={400}` for D.

10. **NICE: sol1-none L3, the cut line disappears early.** The pieces fly to the seats at "kids" (≈ 1.4 s after the cuts land). For the rest of the line,
    "3 cuts / 4 pieces" float over empty space. Fly at `w(2, 'table')` instead of `w(2, 'kids')`, so the cut line stays
    up while "to the kids, in order around the table" is said.

Other wording close to the sibling (no change needed): asked L1 "only the amounts matter: how many each kid gets" vs Ann's
"all that matters is how many each kid gets". The chip text "identical: only the amounts matter" also echoes Ann's "only the AMOUNTS
matter". Optional: change the chip to "identical: count how many, not which".
The figure (round table with avatar seats) and the solution method (cases on zeros, gaps and cuts) are distinct from Ann's piles and cases on Ann's amount.

## Fixed

1. MUST intro/question: done. Question card and choices now start at the end of the intro line; the table slides to TB_Q in the intro; Question draws everything static. QCard got a local `start` prop (QCard is local to Composition.tsx).
2. MUST sol1-none L4: done. Split into two lines (L4a "Seven choices…", L4b "…six orders. So divide by six."), "same 3 cuts: 3 × 2 × 1 = 6 orders" row built word by word; indices shifted (210/6 is now line 5). sol1-one L3 also ends "Two cuts come in two orders." with a "2 cuts: 2 orders" label.
3. MUST recap sign-off: done. "Try Grandma's rule at your next snack time: no two empty neighbors! Enjoy the candy!" (SignOff text unchanged); hooks.txt line updated.
4. NICE sol1-two chips: done (two rows, pitch 200).
5. NICE sol2 L2: done, with the `●●||●●●|●●●` example (shares 2, 0, 3, 3), seat-coloured candies, underline bars and seat count badges from "spots".
6. NICE sol2 L4 "like Case 3" chip: done.
7. NICE variant-answer labels (5 gaps / 3 cuts / 2 cuts): done.
8. NICE traps A chip overhang: done.
9. NICE traps strikes: done.
10. NICE sol1-none fly at "table": done.
Optional: asked chip changed to "identical: count how many, not which". meta.json chapter times re-copied (5:33 recap start; no render, mp4 stays pending).
