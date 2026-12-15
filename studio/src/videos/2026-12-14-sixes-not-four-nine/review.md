# Review: 2026-12-14-sixes-not-four-nine (Opus, fresh)

Verdict: **FIXES 5 MUST + 5 NICE**. Math correct (blind re-solve: 6k with k in 17..166, k odd and 3 ∤ k → 75 − 25 = 50 = B;
variant 50 − 25 − 16 + 8 = 17; verify.py passes). No answer leak: 12/18/36 absent before the pause, 50 is only chip B until
sol1-answer L2, 17 only at variant-answer L5. Question card + choices up at 6.9 s, intro 6.9 s, total 4:57, chapters match
timeline (0:00 / 0:50 / 2:25 / 3:23 / 3:56 / 4:41, each ≥ 10 s), title 58 chars, meta.json valid, pinned_comment present.

1. **MUST — meta.json `description` line 1** ("Lars's locker code has three digits. … How many codes are possible?"). Read alone, a
   three-digit lock code includes 006, 030, 042 …; with leading zeros the count is 55, not one of the choices. Replace line 1 with:
   `Lars's locker code is a three-digit number (100 to 999). 6 divides it, but 4 and 9 don't. How many codes are possible?`
   (NICE, same reason: intro line could read "Lars's locker code is a three-digit number. Six divides it, not four or nine."
   only if it still fits ≤ 8 s; otherwise leave it, the question card and asked L1 "from 100 to 999" pin it down.)

2. **MUST — sol1-nine L6, kid jump**: "Drop one, three and five" has no reason. Reword L6 to:
   "There are twenty-eight odd numbers up to fifty-five. One, three and five give two-digit numbers, so twenty-five are left."
   (caption: "There are 28 odd numbers up to 55. 1, 3 and 5 give two-digit numbers, so 25 are left.", ≤ 100 chars).
   On screen, under the struck 1, 3, 5 circles, add a small tag "18, 54, 90 < 100" (48 px, red, x 1000, y ≈ 830 → move the
   "28 odd numbers" / "25 left" tags right of the circle row if needed so nothing passes y 860).

3. **MUST — traps L1/L2, counts with no "where from"**: "fifty eighteens" and "those twenty-five" multiples of 36 are new counts,
   never derived (sol1 only counted the 25 ODD eighteens; the same number 25 now means something else). Replace traps L1–L2 with:
   - L1 "Now the traps. Eighteen times six up to eighteen times fifty-five: that's fifty eighteens."
     (screen: row "18 × 6 … 18 × 55 → 50", top-left, x 100, y 470, before the struck tiles' row moves down)
   - L2 "Twenty-five is what you'd get if you took away all seventy-five twelves and all fifty eighteens." (card A as now)
   - L3 "Half of those eighteens are even, so twenty-five are multiples of thirty-six." (tiles 108, 144, 180 + row "50 ÷ 2 = 25")
   - L4 "They got taken away twice. Add them back once, and you're at fifty." (the "150 − 75 − 50 + 25 = 50" row as now)
   Re-index the C/D/E card `at()` calls (+2 lines). ~+10 s, still ≈ 5:10.

4. **MUST — traps, card D**: the "forgot 12" pill runs past the card's right border (pill ends ≈ x 1860 on the 1858 border,
   frame 7080). In `TCard` set the children row `gap: 16` → `gap: 8` and `left: 1100` → `left: 1090`, or widen every trap
   card to `x={940} w={920}` (right edge 1860, badge/strike `left` −20). Re-check C ("forgot 9") and E too.

5. **MUST — Thumb hook "Crack Lars's Code?"** is a near-copy of `2026-11-29-repdigit-product`'s thumb "Crack the Code?" (hooks.txt
   line 38; lock-code hooks also in ababa-by-72 "Crack it!", lowest-two-highest-seven, treehouse-lock-code). Change the Thumb hook to
   **"Lars's Locker?"** (brief candidate 5; no word shared with the title, not in hooks.txt) or "Locker Rules?" Keep the figure.

6. NICE — sol2-why L4 → sol2-blocks L1 jump: why does "1 and 5 out of 1–6" become "remainder 6 or 30 when you divide by 36"? Add
   the link in sol2-blocks L1: "The pass-fail pattern repeats every six, so every code leaves remainder six or thirty, divided by
   thirty-six." Or keep L1 and change the on-screen row "remainder 6 or 30 ÷36" (reads oddly) to
   "÷ 36 → remainder 6 or 30".

7. NICE — sol1-sixes L3 "166 minus 16": show why 16: row "17 to 166: 166 − 16 = 150" → "17 to 166 (skip 1 to 16): 166 − 16 = 150".

8. NICE — variant-answer L1/L2: counts have no source. Add the divisions on screen beside each count (no new narration needed if
   kept as small grey working): "250 ÷ 5", "250 ÷ 10", "250 ÷ 15 → 16", "250 ÷ 30 → 8" (arrows, never "=").

9. NICE — recap L3 sign-off "Pick three numbers of your own tonight, and filter them both ways!" is unclear (three numbers?
   both ways?). E.g. "Pick your own three rule numbers tonight, and count them both ways!"; SignOff text "Count it both ways!".

10. NICE — near-twin wording: sol1-nine L1 "Six and nine first meet at eighteen" is verbatim from `2026-10-30-multiples-of-4-6-9`
    (pairs L4), and sol1-four's "Six and four first meet at twelve" mirrors its "They first meet at twelve". Reword, e.g.
    "Next, nine. The smallest number six and nine both divide is eighteen, so we hunt for multiples of eighteen." Visuals are
    distinct (no Venn); try2 line "Comment your count, then pause and try it!" is shared with six-or-ten-sieve (stock, fine).
    Trap-card letter badges: the strike through each letter (A, C, D, E) makes them look like garbled glyphs at phone size;
    consider striking the value instead of the letter.

## Fixed
1. done: meta.json description line 1 now says "three-digit number (100 to 999)"; intro line left as is (NICE).
2. done: sol1-nine L6 reworded + red tag "18, 54, 90 < 100" (circles/chips moved up to stay above y 860).
3. done: traps now 7 lines (new L1 "fifty eighteens" + row, L3 "half are even" tiles + "50 ÷ 2 = 25", L4 "taken away twice"); cards re-indexed.
4. done: TCard gap 8, left 1090; D pill fits inside the border (checked C, D, E).
5. done: Thumb hook "Lars's Locker?"; corrected row appended to hooks.txt.
6. skipped: NICE, would need a longer line or reordering the timed row; wording left.
7. done: row "17 to 166 (skip 1 to 16): 166 - 16 = 150".
8. done: grey workings 250 ÷ 5 / 10 / 15 → 16 / 30 → 8.
9. done: recap L3 reworded; SignOff "Count it both ways!".
10. done (narration only): sol1-nine L1 and sol1-four L1 reworded; badge strike left (skipped).
Voice check all lines match, name_check ok, words.json rebuilt, chapters re-copied to meta.json, all sheets read, no text under 48.
