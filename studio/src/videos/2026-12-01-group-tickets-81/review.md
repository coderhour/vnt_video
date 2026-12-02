# Review: 2026-12-01-group-tickets-81

Verdict: FIXES 2 MUST + 5 NICE. Math is correct.

**Math (re-solved blind, verify.py passes).** Without the discount the total 12a + 8c is even, and 81 is odd, so the discount applies. Full price = 81 ÷ 3/4 = 108, so 3a + 2c = 27. That forces a to be odd: (1,12) (3,9) (5,6) (7,3) (9,0), with sizes 13/12/11/10/9. Keeping groups of 10 or more leaves 4 → D.
Variant: 141 is odd, so the discount applies. 15a + 9c = 141 → 5a + 3c = 47 → (1,14) (4,9) (7,4), sizes 15/13/11. Keeping groups of 12 or more leaves 2.
All four trap stories hold as spoken: E = 5 keeps the 9-person group, C = 3 reads the rule as "more than 10", A = 1 counts only the size-10 group, B = 2 is just too few. Sol2's "trades reach every group" is true (c must be a multiple of 3).

**Packaging OK:**
- Timing: intro 6.5 s, and the card and choices are up by 6.7 s.
- Hook: no leak, and the wording is distinct in hooks.txt.
- Title: 58 chars, hook first, ends "| AMC 8 Percents". The thumb hook "Who Came Along?" shares no word with it and reads at phone size without the answer.
- Description: chapters all last ≥ 10 s (shortest is 25 s), and it has "(Level 5 of 5)". pinned_comment is present.
- Duration: 5:33.

**No answer leak:** nothing shows 4, the 1/3/5/7 chips, or the variant's 2 or its pairs before the reveal lines.

## Fixes

1. **MUST: intro, frame 0 is blank** (Composition.tsx `Intro`). The video's first frame has no figure at all. The price tags fade up from `start = 0` and the grey tokens pop in at `6 + i*4`. This matters for the app player's poster and for viewers arriving from a short.
   Fix: in `Intro` pass `start={-10}` to both `PriceTag`s, and give the tokens `scale={1}` (or `pop(f, -20)`). The tags and the six grey tokens are then fully drawn at frame 0. Keep the receipt popping on "eighty-one" and the "?" marks on "who".

2. **MUST: variant-answer L4, kid jump.** The list jumps straight to adults = 1, 4, 7 with no reason given for skipping 2, 3, 5, 6, 8 and 9. In Solution 1, parity explained the odd-only list, but nothing here explains the steps of 3.
   Fix: insert a new line between L3 and L4: "Now try each number of adults. Only one, four and seven leave a multiple of three."
   On screen, timed to that line, add a chip at (1020, 560) in VIO, size 52: "47 − 5a must split into 3s → a = 1, 4, 7". It must not overlap the `5a + 3c = 47` row (bottom ≈ 545) or the table (x ≤ 940).
   Then shorten the old L4 to "One adult leaves forty-two, so fourteen children. Four adults, nine. Seven adults, four." Re-TTS both lines. (Shown == said: 47, 3, 1, 4, 7 are all spoken.)

3. **NICE: sol1-list L2, "at most nine" has no "where from".** Reword it to: "So the number of adults is odd, and three times it can't pass twenty-seven: at most nine."
   Change the `a ≤ 9` chip to `3a ≤ 27 → a ≤ 9` (same spot, (1000, 430)). Both 27 and 3 are spoken.

4. **NICE: sol2 L5, "Children must come in threes to keep the total" is vague.** The kid doesn't see why.
   Reword it to: "Six times the children must be a multiple of nine, so children come in threes. These trades reach every group." It is 2 caption lines, under 100 chars per half; split it into two narration lines if the caption wraps to 3.
   Change the chip "c comes in 3s" to "6c is a multiple of 9 → c comes in 3s".

5. **NICE: question card, uneven font weight** (`QCard` / `mk` / `Mark`). Before they light up, the marked spans ("12 dollars", "10 or more", "exactly 81 dollars", the question sentence) render at regular weight. The rest of the card is weight 700. Mid-scene the card reads as a patchwork of bold and plain.
   Fix: make `Mark`'s unlit span `fontWeight: 'inherit'`, so only the highlight background changes.

6. **NICE: variant-answer L6, the "2" badge touches the `5a + 3c = 47` row.** The badge centre is (1450, 640) with radius 100, so its top is ≈ 540; the row's bottom is ≈ 545.
   Fix: `FourBadge x={1350} y={670}` and the `a = 1 or 4` label at `x={1350} y={790}`. That clears the row, the table (x ≤ 940), the "11 < 12" chip (x ≤ 1100) and y 860.

7. **NICE: recap L2 card wraps.** "check the group size" breaks with "size" alone on a second line.
   Fix: change the card text to "Full price → whole-number pairs → check the size", or give the box font size 50.

Not flagged: the name "Lena" was also used in 2026-11-29-corner-to-midpoint-cut's hook (an earlier batch, not this one). The hook wording differs, so this is optional; swap to "Coach Rosa's" only if you want no cross-batch name reuse.

## Fixed
1. Intro frame 0: done (PriceTags start=-10, grey tokens scale=1).
2. Variant-answer kid jump: done (new line "Now try each number of adults...", chips "47 - 5a must split into 3s" + "a = 1, 4, 7" (split in two to fit the width), old L4 shortened; cues shifted).
3. sol1-list L2 reword + chip "3a <= 27 -> a <= 9": done.
4. sol2 L5 reword + chip "6c is a multiple of 9 -> c comes in 3s": done (split into two lines to keep the caption at 2 lines).
5. QCard font weight: done (local Mark with fontWeight inherit, lib untouched).
6. Badge/label moved to (1350,670)/(1350,790): done.
7. Recap card text "check the size": done.
