# Review: 2026-12-14-two-power-tests (Opus, fresh eyes)

Verdict: **FIXES 2 MUST + 6 NICE**. Math is right: re-solved blind (2ⁿ mod 7 runs 2,4,1, a 3-loop; 3ⁿ mod 11 runs 3,9,5,4,1,
a 5-loop; n a multiple of 15, so 15…90 gives **6**). The variant also checks out (2ⁿ mod 5 is a 4-loop, 3ⁿ mod 13 is a 3-loop,
multiples of 12 give 12…96, so **8**). `verify.py` passes (48 lines, 6 / 8). Every trap story is true as spoken (33, 20, 7 with 0
counted, 3 from 30/60/90).

What passed:
- No answer leak: no 6, ✓, 15-list or "LCM" before sol1-both, and no 8 before variant-answer L5.
- Chimes land at line ends.
- Intro runs 6.7 s and the question card is fully up at about 7.5 s.
- Duration is 5:30.
- Chapters are 0:00, 0:57, 3:03, 3:41, 4:15, 4:39 and 5:10, each at least 10 s, and they match timeline.json.
- Title is 56 chars, hook first, ends "| AMC 8 Number Theory", no answer.
- Description matches §7 and includes "(Level 5 of 5)". pinned_comment is present. meta.json is valid.
- Hook and the name "Paz" are unique in hooks.txt.
- Thumb "No Calculator?" may stay. No other 2026-12-14 thumb uses it now (round-roots-even is "Nearer 4 or 5?").
  The thumb reads at phone size, shows no answer and shares no key word with the title.

## Fixes

1. **MUST: intro, `Calc` overlaps the exponent.** The crossed-calculator icon (`<Calc x={640} y={155}>`, 130×150) covers
   the top of the "100" in `2^{100}-1`; the red slash runs through the digits (exponent top ≈ y 260). Fix: move the
   whole Paz group up. Paz pill div `top: 175` → `top: 95`, and `<Calc x={640} y={155}` → `<Calc x={660} y={60}`.
   All three then end above y ≈ 215, clear of the exponent.

2. **MUST: sol1-seven L7, "So Paz is right!" has nothing to be right about, and the "99 → 2" step is skipped.**
   The hook never says what Paz concluded, so a kid asks "right about what?" Also, "one hundred is ninety-nine plus one, so
   the loop lands on two" skips why 99 matters (99 is a multiple of 3, so n = 99 leaves 1). Fix: replace L7 with two lines:
   - L7: "Now Paz's check. Ninety-nine is a multiple of three, so it leaves one."
     Screen: `2^{100}-1` row (keep), a chip "99: multiple of 3" (green), and the ring dot on node **1**.
     Numbers: 99, 3, 1.
   - L8: "One more step to one hundred, and the loop lands on two. Not a multiple!"
     Screen: `100 = 99 + 1` row (keep; the voice says "one more step" for the +1), dot steps to node **2**, red chip
     "remainder 2: not a multiple". Move the "Paz ✓" chip's `start` from `w(6,'right')` to the new L8's `'multiple'`.
     Numbers: 100, 2.

   Re-voice only these two lines.

3. **NICE: sol1-both L2, "Three and five share no factor" is not exactly true (they share 1).** New line: "Three and
   five share no factor except one, so n is a multiple of three times five, fifteen." (caption ≈ 78 chars, 2 lines).
   Same visuals.

4. **NICE: variant-answer L1 skips two steps.** "two, four, three, one" doesn't show where the 3 and the 1 come from (8
   leaves 3, 6 leaves 1). The 13 side does show "27 leaves 1". New line: "Double and take out fives: two, four, eight leaves
   three, six leaves one. Four long." Screen: two small KaTeX rows left of the green ring, at x ≈ 120, y 560 / 640, size
   56: `8 \to 3` and `6 \to 1`, each on its word. Keep the "4 long" chip.

5. **NICE: recap L1 is close to the same batch's `2026-12-14-self-powers-end-six` recap** ("The big idea: last digits of
   powers go round a short loop…"). Reword: "Remember this: divide the powers, and the remainders come back around.
   Measure each loop." Update the label `start` word from `'remainders'` (still present, so no change is needed).

6. **NICE: recap L2 introduces "least common multiple" without tying it to 15.** Add a small row under the LCM chip
   at y 760, size 56: `\text{LCM}(3, 5) = 15`. It is shown only. If you want it spoken, add "like fifteen for three and
   five" to the line, which stays ≤ 100 chars.

7. **NICE: Thumb, the calculator's red slash touches the green card's top-right corner.** In `Thumb`, change the SVG to
   `top: -50` → `top: -95`, `right: -10` → `right: -30`.

8. **NICE: the 1–30 strip (`Strip30`) cells look crowded.** Two-digit numbers at 48 px in 58-px cells nearly touch the
   borders ("10 11 12 13 14 15" runs together at half scale). Keep 48 px and give the cells more room:
   `SW = 62` → `SW = 66` (15 × 66 = 990, still ends at x ≈ 1050, clear of the ring at x ≥ 1285), `SH = 66` → `70`.

Publishing note: in the same batch, the title of `2026-12-14-eighteen-brackets-product` is "18 Brackets, No Calculator".
Space the two apart so the feed doesn't show "No Calculator" twice in a row.

## Fixed
1. done: intro Paz pill top 95, Calc at (660, 60); clear of the exponent.
2. done: sol1-seven L7/L8 split ("Now check one hundred. Ninety-nine is a multiple of three, so it leaves one." / "One more step to one hundred, and the loop lands on two. Not a multiple!"); the lead "Now Paz's check" / "back to Paz" was misheard by TTS ("pause"/"powers"), so Paz was dropped from L7. Chips, ring dot (node 1 then 2) and "Paz ✓" on L8 'multiple' done.
3. done: "share no factor except one".
4. done: variant-answer L1 reworded, `8 → 3` / `6 → 1` rows added.
5. done: recap L1 reworded.
6. done: `LCM(3, 5) = 15` row (shown only).
7. done: thumb calculator moved/shrunk to clear the card and the frame edge.
8. done: Strip30 SW 66, SH 70; L7/L8 elements shifted to x 1110 to clear it.
Meta chapters re-copied (3:09, 3:47, 4:21, 4:46, 5:18); duration 5:39. words.json rewritten.
