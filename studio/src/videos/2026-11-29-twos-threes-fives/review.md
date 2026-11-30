# Review: 2026-11-29-twos-threes-fives (independent, SKILL §8)

Verdict: **FIXES 3 MUST + 8 NICE**. No math error.

Math (re-solved blind): n = 2^a 3^b 5^c < 1000 with (a+1)(b+1)(c+1) = 24 gives 864 (6×4), 480 (6×2×2), and 360, 600,
540 (4×3×2), so **5** (choice index 1, matches the bank). The variant with 20 factors gives 432, 648, 240, 810, so **4**.
`verify.py`: `OK: answer 5 [360, 480, 540, 600, 864] | variant 4 [240, 432, 648, 810]`. Every spoken number checked:
1152, 2¹¹×3, 1350/1500/2250, the sol2 lanes (72, 96, 108 have 12 factors; 24 is the only rest under 40 with 8; 5³×12 = 1500;
5⁴ = 625 has 5 factors), all four trap stories (360/480/540/600 = the 4 numbers using all three primes; 6 patterns; 6 orders + 2 = 8;
24 = the factor count) are true as spoken.
No answer leak: the limit bar stays empty until sol1-test; "= 5", the 5 ✓ chip and "1 + 1 + 3 =" come in order; the variant
card shows no choices and no 240/432/648/810 before variant-answer. Packaging: card + choices up by ~7.5 s, title 60 chars,
hook first, ends "| AMC 8 Number Theory", no answer; thumb "How Many Under 1000?" shares no key word with the title, reads at
phone size, no answer; chapters match the timeline (1:00, 3:36, 4:18, 4:48, 5:11, 6:00), all ≥ 10 s; "(Level 5 of 5)"
present; pinned_comment present; 6:19.

## Fixes

1. **MUST: sol1-rule, all 3 lines (near-duplicate of `2026-11-29-square-to-cube-divisors` sol1-rule, same batch).** Theirs:
   "Welcome back! First, the divisor rule. Take twelve: two squared times three." / "A divisor of twelve takes zero, one or two
   twos, and zero or one three. That's three times two choices." / "Six divisors: one, two, three, four, six, twelve. So add one
   to each exponent, then multiply!" Ours has the same three sentences with 18 in place of 12, ending on the same "Six…" and
   the same closing sentence. Two videos like this in one batch read as template content. Keep the 18 grid, and change the words:
   - L1: "Welcome back! Before the patterns, a counting trick. Eighteen is two times three squared."
     (caption "Welcome back! Before the patterns, a counting trick. 18 is 2 × 3².")
   - L2: "Build any factor by choosing how many twos, none or one, and how many threes, none, one or two."
     (caption "Build any factor by choosing how many 2s, none or 1, and how many 3s, none, 1 or 2.")
   - L3: "Two ways times three ways makes six: one, two, three, six, nine, eighteen. Each exponent plus one, multiplied!"
     (caption "2 ways × 3 ways makes 6: 1, 2, 3, 6, 9, 18. Each exponent plus 1, multiplied!")
   On screen: the row `2 × 3 choices` becomes `2 × 3 ways`; the rule chip becomes "each exponent + 1, multiplied"; re-cue
   `wf(scene, 1, 'zero or one')` / `'zero to two'` / `'two times three choices'` / `'add one'` / `'six factors'` to the new words
   ("none or one", "none, one or two", "two ways times three ways", "each exponent", "makes six").
   If square-to-cube's grid is the same 2-D exponent grid, ask its owner to vary theirs too (e.g. a tree) — not this video's fix.

2. **MUST: sol2 L4, the "three 5s" lane shows "625: only 5 factors".** 625 is four fives, but nothing says so, and it sits in a
   lane labelled "three 5s": an unexplained number with a wrong label. New line:
   "Three fives need at least one thousand five hundred. Four fives make six hundred twenty-five, with just five factors."
   (caption "3 fives need at least 1500. 4 fives make 625, with just 5 factors.") On screen: lane label "three 5s" →
   "3+ 5s"; side note "625: only 5 factors" → "5⁴ = 625: only 5 factors" (KaTeX `5^4 = 625`, keep red), cued on "six hundred
   twenty-five".

3. **MUST: sol2 L2–L3, the counts 12 and 8 have no "where from".** The kid hears "the rest … with twelve factors" with no
   reason (the single five multiplies the count by 2, two fives by 3). Replace L2 with two lines and reword L3:
   - L2a: "With a single five, the five doubles the factor count. So the rest needs twelve factors, under two hundred."
     (caption "With a single 5, the 5 doubles the factor count. So the rest needs 12 factors, under 200.")
   - L2b: "That's seventy-two, ninety-six and one hundred eight. Three numbers!"
   - L3: "With two fives, the count triples, so the rest needs eight factors, under forty. Only twenty-four works, for six hundred."
     (caption "With 2 fives, the count triples, so the rest needs 8 factors, under 40. Only 24 works, for 600.")
   On screen: a small "×2" tag (secondary, 48 px) after "one 5" on "doubles", "×3" after "two 5s" on "triples"; the
   "12 factors" chip on "twelve", the 72/96/108 chips + "3" on L2b. Adds ~4 s (6:23).

4. **NICE: intro is 8.03 s (241 frames, rule ≤ 8 s).** Set the intro `hold` 0.3 → 0.25 in narration.json and rebuild the
   timeline (or cut "Felix's" → "These numbers…"; the hook is 14 words, over the ~12-word guide).

5. **NICE: variant-answer, the count "two plus two" has no ruling-out of the other orders** (Solution 1 says it; the variant
   doesn't). Start L5 with it: "Every other order passes one thousand. Two plus two, so the count is…"
   (caption "Every other order passes 1000. 2 + 2, so the count is…"); re-cue the `2 + 2 =` row on "two plus two".

6. **NICE: traps L3 (8), order cards read as numbers "321 312 231 213 132 123".** On a screen full of numbers a kid reads
   "three hundred twenty-one". Write them as "3,2,1", "3,1,2", … (or `(3, 2, 1)`), same colors.

7. **NICE: sol1-test L2–L3, flying chips cross the "biggest exponent → 2 / next → 3 / then → 5" card.** The red "too big"
   chip passes over "then" and "1152" over the card's bottom-left corner (`BarChip` from `[TX3 + 120, TY(k)]` to the wall
   at y ≈ 760). Make the flight drop first, then go right (ease y over the first ~8 frames, x after), so it passes below
   the card (card bottom y = 460).

8. **NICE: sol1-test, the green "1" status chips appear on "it's in" / "in" (L4, L5), but "one number each" is only said in L6.**
   Cue both `Status k={3}` and `k={4}` on `wf(scene, 5, 'one number')` (L6), staggered by 6 frames.

9. **NICE: sol1-split L3 shows the same idea twice**: "split 24 into ≤ 3 factors" (left, y 540) and "at most 3 factors"
   (right, y 450) appear together. Drop the right-hand "at most 3 factors" chip.

10. **NICE: reveal badges overlap the red over-1000 zone.** sol1-last L6 big "5" (center ≈ (1760, 400)) and variant-answer L6
    big "4" + "4 numbers" label (label y ≈ 495) sit on the pink zone's top edge (zone y ≈ 500–780), with confetti over
    the label. Move both badges up 60 px (or left to x ≈ 1500 where the stage is empty), keeping "4 numbers" above y 470.

11. **NICE: small layout.** sol2 one-5 lane: the "3" chip touches the lane card's right edge (≈ x 1880); shift the
    72/96/108/3 chips 30 px left. traps L4: the "≠" dangles after "24 factors" with "how many numbers?" wrapped below; put
    `24 factors  ≠  how many numbers?` on one row, or center "≠" between the two stacked pills. sol1-rule: "threes: 0, 1, 2"
    sits ~250 px left of the 3⁰/3¹/3² labels; move it to end ~30 px before them.

Not issues: the "Felix" hook (one story line, no leak, distinct from `hooks.txt` incl. square-to-cube and three-prime-products);
the thumb (current `Thumb` rendered: chip, hook, tiles, empty bar; no answer); the sol1-last "3" status arriving on "All three are under
one thousand" (spoken there).

## Fixed

1. done: sol1-rule reworded (all 3 lines, "counting trick", "ways", "each exponent + 1, multiplied"), cues re-keyed; "threes" label moved next to its 3^r labels.
2. done: sol2 625 line reworded; lane label "3+ 5s"; side note "5^4 = 625: only 5 factors".
3. done: sol2 now 6 lines (single five doubles / 72, 96, 108 / two fives triples); "x2" and "x3" tags, 72/96/108/3 chips shifted left.
4. done: intro hold 0.25 (239 frames, 7.97 s).
5. done: variant-answer L5 starts "Every other order passes one thousand."
6. done: order cards written "3,2,1" etc. (wider spacing).
7. done: Test flying chips drop first, then move right (BarChip `drop`), passing below the card.
8. done: both green "1" status chips cued on "one number" (L6), 6 frames apart.
9. done: removed the right-hand "at most 3 factors" chip.
10. done: Badge/Confetti moved up 60 px (sol1-last, variant-answer); "4 numbers" label at y 405.
11. done: sol2 chips shifted (12 factors chip/rest<200 also moved to stop touching 72); traps "24 factors / != how many numbers?" restacked.
New duration 6:30 (11719 frames); chapters in meta.json description re-copied (3:38, 4:27, 4:57, 5:20, 6:12).
