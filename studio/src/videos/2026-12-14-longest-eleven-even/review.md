# Review: 2026-12-14-longest-eleven-even (Opus, independent)

Math: re-solved blind. Longest 11, even perimeter, so short + middle is odd and at least 13. Rows by middle side
11/10/9/8/7 give 5/4/3/2/1, which makes **15 (B)**. Variant (13, odd perimeter): the sum is even and at least 14, rows
7..1, which makes **28**. `verify.py` passes. The sum table (12→6 … 22→1), even sums = 21, all = 36 and the 21|15 split all
check out. The trap stories are worded "what you'd get if…" and are true as spoken. No math error.
Packaging OK: the question card and choices are up at 7.2 s, intro 7.2 s, total 5:08, every chapter ≥ 10 s, title 60 chars ending
"| AMC 8 Triangles", "(Level 5 of 5)" present, pinned_comment present, meta.json valid. Off-scale: the hero sides measure
5.2 and 9.06 units, which is not a counted pair, and only 11 is labelled.

## Fixes

1. **MUST, sol1-answer (all lines): `5 + 4 + 3 + 2 + 1` runs off the right edge** (EqSplit x=1330, size 64; the "+ 1" is cut
   at x=1920). Fix: `<EqSplit x={1300} y={262} size={56} …>`. If that still ends past x≈1880, put it on two rows instead:
   `5 + 4 + 3` at y=262 and `+ 2 + 1` at y=340. The Badge stays at (1600,560).
2. **MUST, traps L4 (choice A, 12): the mini grid lights the wrong cells.** `MiniGrid lit={[11,10,9]}` fills every triangle
   in those rows (11 + 9 + 7 = 27 cells) while the voice says "five plus four plus three". Fix: in this Win, show only the
   even-perimeter cells: rows 11/10/9 with 5/4/3 filled cells (short = 2,4,6,8,10 / 3,5,7,9 / 4,6,8) and rows 8/7 as outlines
   (5,7 / 6). The simplest way: give MiniGrid an optional `only?: (a,b)=>boolean` filter and pass `(a,b)=>(a+b)%2===1`.
3. **MUST, Thumb: hook "Think It's 36?" is word-for-word the thumb of `2026-12-01-nine-dot-segments`** (hooks.txt). Fix:
   change it to **"Tom Says 36?"** (36 stays red). It shares no word with the title, and Tom is the hook's character.
4. **MUST, captions mix words and digits** (builder note). Add `"captions"` overrides to narration.json:
   - "Welcome back! Rule one: the two shorter sides must add up to more than eleven." → "Welcome back! Rule 1: the 2 shorter sides must add up to more than 11."
   - "Another way: ignore the even rule at first. Middle side eleven allows short sides one to eleven." → "… Middle side 11 allows short sides 1 to 11."
   - "That's eleven triangles. Then nine, seven, five, three and one as the middle side drops." → "That's 11 triangles. Then 9, 7, 5, 3 and 1 as the middle side drops."
   - "Five plus four plus three plus two plus one. The list is a staircase, and it holds…" → "5 plus 4 plus 3 plus 2 plus 1. The list is a staircase, and it holds…"
   - "Five plus four plus three plus two plus one. Fifteen again!" → "5 plus 4 plus 3 plus 2 plus 1. 15 again!"
   - "Middle side thirteen: the short side is one, three, five, and so on up to thirteen. Seven of them." → "Middle side 13: the short side is 1, 3, 5, and so on up to 13. 7 of them."
   - "Then six, five, four, three, two and one as the middle side drops." → "Then 6, 5, 4, 3, 2 and 1 as the middle side drops."
   - "Seven plus six plus five, all the way down to one. That makes…" → "7 plus 6 plus 5, all the way down to 1. That makes…"
   ("Middle side 7: just 6. One more." can stay as it is.) Re-run tts.py to rebuild timeline.json. The audio doesn't change.
5. **NICE, sol1-list L2/L3: the parity of the short side has no "where from".** "The short side must be even" and "odd and at
   least three" lean on the side note "odd and ≥ 13" without saying why. Fix: under the "short + middle: odd and ≥ 13" note,
   add a 48 px grey row per active line: L2 "11 + even = odd", L3 "10 + odd = odd, 10 + 3 = 13", L4 "9 + even = odd, 9 + 4 = 13",
   at x=1640, y=250. No new narration needed.
6. **NICE, sol2-odd L3: the chips "check a list" / "explain the choices" sit at y≈760–850**, touching the top of the
   caption box. Move them up to y=640 (the space under the sum table is empty after line 2's sum fades), or put them at
   x=1320, y=560.
7. **NICE, sol2-all L5: on "and so on", the faint rows 16→4 … 22→1 only fade in at the start of sol2-odd.** Make them
   fade in (faint) on `w(4,'so')` as the brief says, so the table is complete before we pick the odd rows.
8. **NICE, sol1-answer: the dashed amber staircase outline runs through the "2" and "10" cells of row 11.** Pad the top
   corners: `P(2,11,-14,-14)` and `P(10,11,G1.pw+14,-14)`.
9. **NICE, sol1-rules L2: "the triangle squashes flat into a line" matches near-twin `2026-10-30-perimeter-24-triangles`
   word for word.** Reword: "If they only reach eleven, the two sides lie flat along the base." (TTS-safe, same meaning.)
10. **NICE, Thumb: the grey pill "even perimeter" repeats the title's "Even Perimeter".** Drop the pill. The 11 and the
    two "?" carry the figure.

## Fixed
1. done: sol1-answer EqSplit x=1300, size 56 (fits).
2. done: MiniGrid `only` filter; choice A shows 5/4/3 filled + 2/1 outline cells.
3. done: thumb hook "Tom Says 36?" (hooks.txt row appended).
4. done: 8 caption overrides in narration.json; tts rebuilt.
5. done: grey parity rows under the note (11/10/9 lines, two rows each for 10/9).
6. done: chips moved to y=722 under the grid (clear of caption).
7. done: faint table rows now fade in on "so".
8. done: staircase outline padded 60 px outward (clears cells 2 and 10).
9. done: line reworded "the two sides lie flat along the base" (tts check ok, words.json redone, 'lie' cue).
10. done: thumb pill dropped.
Also: Label/Chip default sizes raised to 48; meta chapters 2:25 / 3:50 / 4:10.
