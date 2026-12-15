# Review: 2026-12-14-nineteen-times-digit-sum

Verdict: **FIXES 2 MUST + 4 NICE**. Math is correct. I re-solved it blind: 9a = b + 2c gives 5 + 5 + 1 = **11** (D), and the
16x variant gives 144, 192, 288 = **3**. verify.py passes. The Solution 1 table matches too: rows 17–20 are each exactly 9 short,
and 22–27 all fail. Every trap story is true as spoken. No answer leaks: there is no counter or "11" before sol1-break L7, the ✓
rows light up only as each one is spoken, and the variant card has no choices. The chimes come at the line ends.
Packaging checks out: intro 7.4 s; the question and choices are on screen by about 9.5 s; the title is 54 chars and ends
"| AMC 8 Number Theory"; the chapters match timeline.json and each is ≥ 15 s; "(Level 5 of 5)" and pinned_comment are present;
the video is about 6:00 long; the name Paloma is unique in hooks.txt.

1. **MUST: sol2 L6, overlap.** The `a = 1 / a = 2 / a = 3` chips (Chip `y={360}`, Composition.tsx about line 522) sit on top of
   the "= 27" of the row `b + 2c ≤ 9 + 18 = 27` (EqSplit `y={290}`), and the chip border cuts through the 27. Fix: set the chips
   to `y={378}` and move the case table down 15 px: `const y1 = 485, y2 = 600, y3 = 760` (line 496). The bracket, the "run of 10"
   label and the `b ≤ 9 ⇒ c ≥ 5` note all follow y1/y2, and y3 + chip stays above 860.
2. **MUST: variant-answer L4–L5, kid test, two unexplained jumps.** The video never says why "c must be even" or why only c = 2
   and c = 4 work (c = 0 needs b = 14; c = 6 makes b negative). L5 never says why "only c = 8" works, and the screen shows a dangling
   `a = 2 :` with no equation. Split L4 and reword L5. The answer "Three!" stays in L6, after the pause.
   - L4: "If a is one, two b plus five c is twenty-eight. Twenty-eight and two b are even, so c must be even." Show the existing row and the "c must be even" chip.
   - L4b (new): "c equals zero needs b to be fourteen, too big. So c is two or four: one hundred ninety-two and one hundred forty-four."
     Show a small grey row `c = 0 → b = 14` with a red ✗ at y ≈ 425, and move the 192/144 Nums to y ≈ 520.
   - L5: "If a is two, two b plus five c is fifty-six. Only c equals eight keeps b a digit: two hundred eighty-eight. So the count is <short pause>"
     Change the right column to `a = 2: 2b + 5c = 56` (size 54, at y 190), then `c = 8, b = 8`, then 288.
3. **NICE: sol2 L7, the "where from" for c ≤ 4.** Reword: "If a is one, b plus two c is nine. Two c can't pass nine, so c is zero to four: five numbers."
   Add a grey side note `2c ≤ 9 ⇒ c ≤ 4` at (100, y1 + 78), in the same style as the `b ≤ 9 ⇒ c ≥ 5` note on L8. That moves the
   L8 note to y2 + 78; check that the two notes don't collide (y2 − y1 = 115, so this works only if the note sits beside the row
   instead, e.g. x = 1450, y = y1). If space is tight, change only the narration.
4. **NICE: sol2 L6, the step to a ≤ 3.** Speech jumps from "at most twenty-seven" to "so a is one, two or three". Reword:
   "The right side is at most nine plus eighteen, twenty-seven. So nine a is at most twenty-seven, and a is one, two or three."
   The `⇒ a ≤ 3` display can stay.
5. **NICE: traps L4 (E · 12), dangling arrow.** `a = 0 ⇒` stands alone for the whole line (about 4 s) and only gets "000" on L5.
   Show `a = 0 ⇒ b = c = 0` on L4, and reword it to "Choice E, twelve, is what you'd get if you let a be zero: then b and c are
   zero too, one extra number." On L5, add "000" and the strike, as now.
6. **NICE: thumb hook wording repeats the batch.** "How Many Work?" is the title hook of 2026-11-29-square-minus-square, and
   treehouse-lock-code says "Guess how many work!". Change the ThumbFrame hook to **"Spot Them All?"**. It is not used in
   hooks.txt, shares no word with the title, has no answer and keeps the same 96 px two-line layout.

## Fixed
1. MUST sol2 L6 overlap: done (chips y=378, table y1/y2/y3 = 485/600/760; checked on stills).
2. MUST variant-answer L4-L5: done (L4 split, new L4b with c = 0 -> b = 14 and red x, L5 with 2b + 5c = 56 and c = 8, b = 8; line indexes shifted).
3. NICE sol2 L7 c <= 4: done (narration + side note `2c <= 9 => c <= 4` at x=1450, ends before L8 so it never hits the "run of 10" label).
4. NICE sol2 L6 step to a <= 3: done (narration only).
5. NICE traps E: done (`a = 0 => b = c = 0` on L4, 000 + strike on L5).
6. NICE thumb hook: done ("Spot Them All?"; wraps to 3 lines at 96 px, nothing clipped).
Voice check: all lines match; words.json rebuilt; meta.json chapters re-timed (4:19 / 4:54 / 5:09 / 6:11).
