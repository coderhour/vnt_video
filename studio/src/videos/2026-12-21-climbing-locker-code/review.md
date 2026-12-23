# Review: 2026-12-21-climbing-locker-code

Verdict: **FIXES 5 MUST + 6 NICE**. Math is correct (my own solution and verify.py both give 42; the variant gives 30).

Checked: C(9,4) = 126. The working mixes (0-group, 1-group, 2-group) are 2·1·1 = 27, 1·3·0 = 3, 1·0·3 = 3 and 0·2·2 = 9, total 42. Every other mix fails, as spoken.
The bump map d → d+1 (9 → 1) is a one-to-one map on 4-sets and adds 1 to the remainder (+4, or −5 when 9 wraps), so 126 / 3 = 42.
The variant is 3 + 27 = 30, and C(9,3) = 84 is not a multiple of 3, so "no bump trick here" is true.
The trap stories are true as spoken: A = 42 − 6, B = 42 − 3, D lets 1 4 7 take any of six fourth digits (+3 bad sets, so 45), E = 126.
The five-digit sign-off challenge also works: C(9,5) / 3 = 42.

Timing and packaging checks that passed:
- Card and choices are on screen at 7.4 s, and the intro is 7.2 s.
- 42 stays 3.5 s; 30 stays to the scene end. No answer leak: the 42 box fills at the start of L6, and the ✓ lands on L6.
- Chapters 0:00 / 0:50 / 2:57 / 3:46 / 4:20 / 5:04 match timeline.json (last one 13 s). The video runs 5:18.
- The description has "(Level 5 of 5)", the pinned comment is there and meta.json is valid.
- Thumb: "Narrow It Down?" shares no word with the title, reads at phone size and shows no answer.

## MUST

1. **sol1-sets L1: copied wording from the near-twin.** `2026-12-01-sofia-climbing-digits` sol1-key L1 is
   "Welcome back! Try four different digits: eight, two, five, one. How many ways can they climb?"; ours is almost the same.
   New line: "Welcome back! Say Grant's code uses seven, two, nine and four. In what order must they go?"
   Composition `Sets` updates:
   - `w(0, 'four', 0, 0, 1)` → `w(0, 'four')` (there is only one "four" now).
   - The "ways to climb?" label: anchor `w(0, 'what order')`, text "which order?".

2. **sol2 L1 "Here's a faster way.":** this is the flagged copy (climb-or-fall-digits; also sofia-climbing-digits sol2
   "Here's a faster way for the big total" and 3 other videos in this batch).
   New line: "No table this time. Put one to nine on a circle, and bump every digit one step forward."
   Keep the caption override in step: "No table this time. Put 1 to 9 on a circle, and bump every digit 1 step forward."
   The `put` / `bump` anchors still match.

3. **asked L1: near-copy of `2026-11-18-multiples-9-increasing`** ("Rising digits means no repeats. And no zero, because a zero
   could only sit in front.").
   New line: "Each digit beats the one before, so none repeat. Zero is out too: being smallest, it would have to go first."
   `Asked` anchors: `w(0, 'repeats')` → `w(0, 'repeat')`, and the "0 can't lead" label → `w(0, 'being')`.
   `sq(scene, 0, 'each digit beats before')` still matches.

4. **Title and hook words shared with sibling videos.**
   - The title "Lost Code: 4 **Rising Digits**, a Multiple of 3" copies the start of lionel-uphill-numbers' title "Rising Digits,
     Divisible by 8?" (and the 2026-11-18 title "Rising-Digit Multiples of 9"). New title:
     **"Lost Code: Increasing Digits, 3 Divides It | AMC 8 Counting"** (59 chars). Update `meta.json` `title` and the
     `narration.json` `title` prefix.
   - The hook's "**locker**" repeats ten-apart-lcm-gcf's hook ("Walter's two locker numbers…"). This video's figure is a
     padlock, so say that. New intro line (12 words): "Grant forgot his four-digit padlock code. It climbs, and three divides it."
     `Intro` anchors (`grant`, `four-digit`, `climbs`, `and three`) still match.
     Update the hooks.txt row and the description's first sentence: "Grant's four-digit padlock code has digits that rise…".

5. **recap L2 sign-off wraps "find!" alone onto a second line.** Don't touch lib: shorten the on-screen text only:
   `<SignOff … text="Try the bump trick on five climbing digits tonight!" />` (the voice line stays as is).

## NICE

6. **sol1-count L6 / variant-answer L4 chimes land late.** `<Chime start={end5} />` plays about 1.7 s after "Forty-two!" appears, and
   the variant chime about 0.5 s late. The brief says chime at the START of the answer line: `<Chime start={L5} />` in `Count`, and
   `<Chime start={L3} />` in `VarAnswer`.

7. **sol2 L4 example tiles are off-scheme.** 1 3 5 8 are grey and 2 4 6 9 all violet (`col={VIO}`), but the video's rule is "tiles
   are coloured by remainder group everywhere". Use `col={gcol(d)}` on both rows (after Solution 1 the colours are known), so
   the kid sees every tile change colour group after the bump.

8. **sol2 L4 "sum 17" / "sum 21" are shown but never spoken** (the line says only "has remainder two" / "a multiple of three").
   Either re-voice L4 as "One three five eight adds to seventeen, remainder two. Bump it: two four six nine, twenty-one!"
   (anchors: 'seventeen', 'twenty-one'), or drop the two "sum" labels. The first is better: it shows the "where from".

9. **sol1-mixes spacing.** The gaps inside rows are uneven ("1 + 1      or 2 + 2", "2   or 4", "1 + 1   + 2 + 2", "5  or 7").
   - Row 2: `COL[1] + 200` → `COL[1] + 150`, and `COL[2] + 70` → `COL[2] + 45`.
   - Row 6: `COL[1] + 170` → `COL[1] + 140`.
   - Row 7: `COL[2] + 60` → `COL[2] + 45`.
   The brief also planned to fade the ✗ rows after L6 ("leaving 4 green rows"), which would lead into sol1-count. Give each ✗ row
   (and its cells) an end of `at(scene, 5) + lineFrames − 10`, or dim it to 0.3.

10. **traps L1 (A 36): the 36 itself is never formed.** The card strikes two rows and leaves 27 and 9, but no total.
    Add `<EqSplit x={230} y={680} size={72} parts={[[T`27 + 9`, w(0,'dropped')+20], [T`= 36`, w(0,'mixes')]]} />` inside the A `Win`.
    The strikes themselves are fine: each stays inside its own row (rotate −2°, 600 px), clearing the row above and below.

11. **sol2 L7 chip** "Use it when the number of digits isn't a multiple of 3" runs to x = 1880 (40 px from the edge). Use `width: 780` (same
    52 px text, still two lines) to keep a safe margin.

No other issues:
- Nothing sits below y ≈ 860 outside the captions, and no text is under 48 px.
- Pause cards show the question card (there is no figure).
- No stray shapes.
- The 126 chip first appears after sol1-sets L3.

## Fixed
1. done: sol1-sets L1 reworded (Grant's code 7 2 9 4, "In what order must they go?"), anchors and "which order?" label updated.
2. done: sol2 L1 "No table this time..." (caption override key updated).
3. done: asked L1 reworded, anchors `repeat` / `being`.
4. done: title "Lost Code: Increasing Digits, 3 Divides It | AMC 8 Counting" (meta + narration), hook says padlock, hooks.txt corrected row appended, description updated, chapter times re-copied.
5. done: SignOff text shortened.
6. done: chimes at L5 (Count) and L3 (VarAnswer).
7. done: sol2 L4 tiles use gcol(d).
8. done: sol2 L4 re-voiced with seventeen / twenty-one; labels anchored to them.
9. partly: spacing fixed; fading the X rows skipped (would need per-row wrappers).
10. done: 27 + 9 = 36 added in trap A.
11. done: sol2 L7 chip width 780.
12. done: asked L1 (108 chars) split at the sentence break into "Each digit beats the one before, so none repeat." / "Zero is out too: being smallest, it would have to go first."; re-voiced, name_check, words.py re-run; Asked cues re-keyed (zero/being to line 1, test-for-3 labels to line 2); chapter times unchanged; verify.py passes.
