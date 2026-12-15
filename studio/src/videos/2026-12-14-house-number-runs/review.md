# Review: 2026-12-14-house-number-runs (Opus, independent)

Verdict: **FIXES 1 MUST + 6 NICE**. Math correct.

Math: re-solved blind. Runs of n (2+ terms) = (odd divisors of n) − 1, so 5 runs means 6 odd divisors. The smallest odd number with
6 divisors is 3²·5 = 45, and an even n is at least 2 × (an odd part with 6 divisors), so at least 90. Answer 45 (A). Variant: 8 odd
divisors gives min(3⁷, 3³·5 = 135, 3·5·7 = 105) = 105. `verify.py` passes. Every trap story checks out: 63, 75, 90 and 243 each really
have 5 runs, and 81 = 3⁴ has 5 divisors and 4 runs. sol2 is right: the odd numbers below 45 have at most 4 divisors, and an even
n ≤ 44 has an odd part ≤ 21. No leaks: 45 first shows on sol1-hunt L8 (Swap, badge, chip A ✓), 105 on variant-answer L4, and the
pre-pause scenes show no divisors, "odd" or 30. Packaging is OK: intro 7.0 s, card and choices at 7.4 s, title 59 chars,
thumb "Which House Number?" shares no word with the title and shows no answer, every chapter is ≥ 10 s (recap 17.7 s),
"(Level 5 of 5)", pinned_comment, 5:10. The Delphine hook appears nowhere else in hooks.txt. Near-twins: no staircases or
levelling and no shared wording.

## Fixes

1. **MUST: sol1-hunt L7: why 3² × 5 is the smallest is never said.** The kid sees 63 and 75, then "the smallest pick is three
   squared times five" with no reason (smallest odd primes, square on the smaller one). This is the key step of the answer.
   New line: `"Square the smallest prime, three, times the next one, five: three squared times five makes <short pause>"`.
   Composition: `wf(6,'five')` / `wf(6,'smallest')` still match ("smallest" is in "smallest prime"). Move the "◀ smallest pick"
   label start to `w(6, 'squared')` so it lands on the reason. 45 must still not appear before L8.

2. **NICE: sol1-rows L4: the parity reason is in the wrong order.** "One is always odd, one even" comes first and "because twice
   the first is even" is never said. New line: `"First plus last is twice the first, plus the count minus one. So one is odd, one even."`
   (≈ 85 chars, 2 caption lines). The `w(3,'first')`, `'twice'`, `'plus'` (nth 1 → use nth 0 for "plus the count"), `'odd'`
   and `'even'` cues still exist. Re-check the `+(count − 1)` row cue after the TTS run.

3. **NICE: captions mix words and digits.** sol1-splits L2 "one to 5", L3 "One times 30", sol1-hunt L1 "add one to each
   exponent", L9 "one through 9". Add `captions` overrides in narration.json: "…5 times 6: 1 to 5.", "1 times 30 is just 15
   alone, too short. So 15 has 3 runs.", "…add 1 to each exponent, then multiply.", "…from 22 plus 23 down to 1 through 9."

4. **NICE: variant-answer L2: `3^7 = 2187` is shown but never spoken** (shown == said). Either drop the `<Eq … 3^{7} = 2187>`
   (the "huge" chip is enough) or end the line "…is huge: two thousand one hundred eighty-seven." Dropping it is simpler.

5. **NICE: sol1-hunt L8 choice row sits low.** `ChoiceRow y={785}` ends at about y 863, past the 860 stage line and against the logo.
   Use `y={770}`: the `3 × 5² = 75` row (after the +75 slide) ends at about y 760, and the badge is at x ≥ 1420, so nothing overlaps.

6. **NICE: sol2-table L4 KaTeX is cramped at "→≤".** Change the third part to `T\`\\;\\to\\; \\le 4 \\text{ odd divisors}\``
   (the row still ends near x 1700, before 1880).

7. **NICE: sign-off repeats a channel formula.** Six earlier videos end with "…your house number…" (square-maker, even-digit-sum,
   reverse-sum, sofia-climbing-digits, last-digit-up-front, halfway-digit). New line and `SignOff text`:
   `"Pick any number tonight and hunt down its runs. Until next time!"`
   (Optional, cosmetic: sol1-hunt L9's five runs of 45 sit at x 110–570 with the right half empty. The brief asked for x 900–1860.
   Shifting the `Run`/`= 45` x by +300 would balance it. The `5 runs ✓` chip at x 1330 stays clear.)

## Fixed
1. done (sol1-hunt L7 reworded, label starts at 'squared')
2. done (sol1-rows L4 reworded)
3. done (caption overrides for 4 lines)
4. done (dropped 3^7 = 2187 Eq)
5. done (ChoiceRow y=770)
6. done (`\;\to\;` in sol2-table)
7. done (sign-off + SignOff text; L9 runs shifted +300 x)
Voice check all match, name_check ok, words.json regenerated, meta chapter times updated (video 5:11), stills read OK.
