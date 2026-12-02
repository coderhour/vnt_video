# Review: 2026-12-01-divisor-product-fourth

Verdict: FIXES 1 MUST + 4 NICE. Math is correct.

## Math (checked)
- Re-solved blind: the product of divisors is n^(d/2), so n⁴ means d = 8 (n > 1). Numbers below 100 with 8 divisors: p⁷ none (128);
  p³q 24, 40, 56, 88, 54; pqr 30, 42, 66, 78, 70. That's **10 (C)**. `verify.py` → `OK: answer 10 (choice C), variant 4`.
- Sol 2: the smallest odd number with 8 divisors is 105 (135 = 27·5 is the next). For 2·odd, the odd part has 4 divisors and is below 50:
  15, 21, 27, 33, 35, 39, so 6 numbers. 4·odd gives ×3 and 8·odd gives ×4 with a prime odd part (3, 5, 7, 11). 16/32/64 give ×5/×6/×7. 6 + 4 = 10. All true.
- Traps, as spoken: A 5 (one shape) true; D 11 (counting 1, 1 = 1⁴) true; B 6 (stopping after 2·odd) true; E 15: the numbers below 50
  with 4 divisors are 6, 8, 10, 14, 15, 21, 22, 26, 27, 33, 34, 35, 38, 39, 46, which is exactly 15. True. "6 has 4, 12 has 6" true.
- Variant, d = 10 with n < 170: 2⁹ is too big; p⁴q gives 48, 80, 112 (176 is too big) and 162 (243 is too big). **4**, correct.

## Fix list
1. **MUST**: sol2 L2 (frame ≈ 6450–6680). The red "n can't be odd" label from L1 stays on screen and sits on top of `3 × 5 × 7 = 105`
   on the same row, so both are unreadable ("8 can't be odd = 105" mash). In `Composition.tsx` (sol2, the `{/* L1 */}` block), change
   `<Win from={0} to={L(2)}>` to `<Win from={0} to={L(1)}>`. The odd row greys out on "too" anyway, so the claim stays visible.
2. **NICE**: sol2 L8 rule, both the spoken line and the pill "every answer is even: sort by the twos". Three of the choices (5, 11, 15)
   are odd, so "every answer" can read as "every choice". Narration: "Pick this way when every n that works must be even, so the twos sort them."
   Pill: `every n that works is even: sort by the twos`. Re-voice only this line.
3. **NICE**: the captions mix spoken powers with superscripts. Add `captions` overrides so powers read as on screen:
   sol1-pairs L3 "…So 4 pairs make 40⁴."; asked L2 "…We need n⁴, with n from 2 to 99."; sol1-shapes L4 "8 alone means p⁷. 2⁷ is 128. Too big!"
   (or keep "a prime to the seventh" and only change "2 to the seventh" to "2⁷"); variant L1 "Now the divisors of n multiply to n⁵.";
   variant-answer L1 "…10 alone gives 2⁹: too big!"; L2 "…2⁴ is 16."; L4 "3⁴ is 81…"; recap L1 "…So n⁴ means 4 pairs: 8 divisors."
4. **NICE**: sign-off in recap L2, "Next time you meet a number, pair up its divisors…". It starts with the same words as
   2026-11-29-six-divisors-124 ("Next time you meet a number, draw its divisor grid."). Reword the opening, e.g.
   "Pick any number you like, pair up its divisors, and see what you get. Happy pairing!" (and update the hooks.txt row).
5. **NICE**: sol1-shapes L12. The confetti burst sits on the "54" chip in the gathered row of ten at the reveal moment. Move the burst
   origin onto the "10 numbers" badge (y ≈ 510 full-scale) instead of the chip row.

## Checked and OK
- Intro is 6.5 s (1 line). The full question card and the A–E choices are up by about 8.7 s. Hook (Kiran, person + claim) has no size
  claim, no method and rules out no choice; Kiran is unique in hooks.txt.
- No leak before try1: no 10, no 8 divisors, no shapes. The ✓ on C appears only on sol1-shapes L12, and the variant 4 only on variant-answer L5.
- "Too big" tags (> 99, > 169) are on the number tags, not strikes. Nothing drawn below y ≈ 860. Captions are ≤ 2 lines.
- Title is 60 chars, starts with the hook, ends "| AMC 8 Number Theory" and shows no answer. The thumb hook "Below 100: Who Fits?" shares no key
  word with the title, has no answer and reads at phone size. The description has the hook line, the skill-check link and
  "(Level 5 of 5)". Chapters match timeline.json and each is ≥ 15 s. pinned_comment is present. Duration is 6:34. `mp4: pending` is correct.
- The near-twin 2026-11-16-divisor-product-n6 has its own Arc/layout code and uses 12 as its example. This video uses 40/49 and adds Solution 2, so nothing is copied.

## Fixed
1. done: sol2 L1 "n can't be odd" label now ends at L(1), no overlap with 3 × 5 × 7 = 105.
2. done: sol2 L8 re-voiced ("every n that works must be even") and pill reworded.
3. done: caption overrides for powers (asked L2, sol1-pairs L3, sol1-shapes L4, variant L1, variant-answer L1/L2/L4, recap L1).
4. done: recap L2 now "Pick any number you like, pair up its divisors, and see what you get. Happy pairing!" (script.md updated; no hooks.txt in repo).
5. done: confetti burst moved to y=510 on the "10 numbers" badge.
Words.json regenerated, meta.json chapters re-copied (total 6:35.6).
