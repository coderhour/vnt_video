# Review: 2026-12-01-all-ones-sevens

Verdict: **FIXES 2 MUST + 5 NICE**. Math is correct.

Math, re-solved blind: the remainders of the all-ones numbers when divided by 7 run 1, 4, 6, 5, 2, 0 and repeat every 6 terms. So the
multiples are the numbers with 6, 12, …, 96 ones: 16 of them (C). Variant, divided by 13: 1, 11, 7, 6, 9, 0, repeating every 6 terms,
so 6, 12, …, 48 ones: 8 of them. `verify.py` passes (16 | 8). 111111 = 7 × 15873 ✓. 98 ones = 16 blocks of six ones + 11, and
11 leaves 4 ✓. Every trap story is true as spoken: D 17 (counting 0 ones; 100/6 rounded up, 17 × 6 = 102), B 15 ((96 − 6)/6
counts the gaps), A 14 (100 = 14 × 7 + 2), E 33 (multiples of 3, digit-sum test). Every wrong choice is explained.

Timing checked against the new whisper `words.json`. All reveals land on their spoken word: 41 − 35 = 6, chip 6 at "six",
90 ÷ 6 = 15 at "six", 96 ones with 16 blocks, the trap-A ring, 50 on the variant strip. Nothing leaks: no 6, remainder, 96 or
111111 shows before the pause. 16 and C ✓ first appear on sol1-cycle L5, with the chime at the end of the line. 8 first appears on
variant-answer L6. Nothing is drawn to scale, so there is no off-scale ruler. The full card and the choice row are up at 7.7 s
(question frame 4); the intro is 7.5 s and the video 5:55. The title is 56 chars, starts with the hook and ends
"| AMC 8 Number Theory". The description has "(Level 5 of 5)", the chapters are 0:53 / 2:24 / 3:19 / 4:32 / 4:54 / 5:34, each
≥ 10 s, and there is a pinned_comment. "Dara" clashes with no other video in hooks.txt. Captions are all ≤ 2 lines.

## Fix list

1. **MUST — intro, frame 0 is blank.** The staircase rows start on `w('numbers')` and the "… 100 ones" label on `w('ones')`. Frame 0
   shows only the header, but SKILL §3 and the brief both want the figure on screen from frame 0. In `Intro`
   (Composition.tsx l.258–259) set `starts={[0, 0, 0, 0]}` on `<Stair>` and `start={0}` on the "… 100 ones" `<Label>`. Leave the
   ÷ 3 / ÷ 7 pills and "Guess first!" on their words.

2. **MUST — recap L3: the spoken "11" is never on screen.** The line says "…and test them with 11", but the screen shows only
   `SignOff text="Keep those remainders rolling!"`. Change the SignOff text to `"Test numbers made of ones with 11!"` (with a second
   line "Keep those remainders rolling!" if SignOff supports one). Or re-voice the line without the number: "Write some numbers
   made of ones tonight, and test them yourself. Keep those remainders rolling!"

3. **NICE — variant-answer L2/L3: 71, 61 and 91 appear with no "where from", and 65 / 52 are shown but never said.** Under the
   existing rows add small grey KaTeX rows (56 px), each on the word that starts it:
   - L2: `7 \times 10 + 1 = 71` at "seventy-one";
   - L3: `6 \times 10 + 1 = 61` at "sixty-one" and `9 \times 10 + 1 = 91` at "ninety-one".
   Keep `71 = 65 + 6` / `61 = 52 + 9` as they are. The kid then sees the same "× 10 + 1" step from Solution 1. No narration
   change.

4. **NICE — traps L6 (A 14): the "every 6" label sits on the red card border** (`Label x={1500} y={745}`, l.582; the text bottom is at
   about y 810, which is the border). Move it to `y={690}` and nudge the six-chip ring up by about 40 px so the two don't touch. Or
   put "every 6" to the left of the ring at x ≈ 1330, y ≈ 600.

5. **NICE — traps L8 (E 33): the strip labels "3" and "6" touch.** They are 48 px apart at 48+ px type. Drop the "6" label onto a
   second row (y + 56), or replace both with one label `3, 6, …` above the first ticks.

6. **NICE — unequal spacing around "+" in the split KaTeX rows.** `11 = 7+ 4`, `98 = 16 × 6 +2`, `100 = 14 × 7+ 2`,
   `71 = 65+ 6` and `61 = 52+ 9` render with a lopsided gap around "+", because the last part is a separate `EqSplit` span. Put the
   "+" inside the last part with its own spacing, e.g. parts `[T`11 = 7`, a], [T`{}+ 4`, b]` → `[T`11 = 7`, a], [T`+\;4`, b]`,
   and give the first part a trailing `\;`. Or lower the `gap: 12` for these rows.

7. **NICE — thumb/title word overlap.** The title says "Divide by 7" and the thumb hook says "Sevens or Threes?" with a "÷ 7"
   badge: the same key idea, 7. The hook still adds the twist (3 vs 7), so this is acceptable. If you want zero overlap, use
   "More Threes?" as the hook and keep the "÷ 7" badge.

## Fixed
1. done: Intro stair rows and "… 100 ones" label start at frame 0.
2. done: recap SignOff text now "Test numbers made of ones with 11!".
3. done: grey "7 × 10 + 1 = 71", "6 × 10 + 1 = 61", "9 × 10 + 1 = 91" rows on their words.
4. done: trap A "every 6" label moved to y 705, ring nudged up 40 px.
5. done: trap E "6" label on a second row.
6. done: "+" moved into the last part with `+\;` spacing in all split rows.
7. skipped: acceptable as is (reviewer says so).
