# Review: 2026-11-29-even-digit-sum-nine (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 8 NICE**. The math is right.

## Checked and OK
- **Math**: I solved it blind. Last digit e ∈ {0,2,4,6,8}. Shift the first digit down by 1, so the first three digits are
  non-negative and add to 8 − e. That gives C(10−e, 2) = 45, 28, 15, 6, 1, total **95** (C). verify.py passes
  (`answer 95 variant 34`).
  - Every trap story is true as spoken. Odd last digits: 36+21+10+3+0 = 70. First digit 0 allowed: 55+36+21+10+3 = 125,
    which is 30 more. All four-digit numbers: C(11,3) = 165 = 95 + 70. 0360 has digit sum 9 and is even.
  - Variant answer 21 + 10 + 3 = **34** is right. The last digit 6 leaves 0, which forces a leading zero, and 8 > 6.
  - The safety line "at most 8 dots, no digit can go past 9" is exactly true (a ≤ 8+1, b, c ≤ 8).
- **No answer leak**. "= ?" placeholder on sol1-total L2. 95 and the ✓ on C appear only on L3, as separate
  caption lines. The variant pause card shows only the question, and "21 plus 10 plus 3 makes" is split from "34 numbers!".
  There is no figure, so there is no off-scale issue.
- **Packaging**:
  - The question card appears at f214 (7.1 s) and the choices at f226 (7.5 s).
  - Title is 59 chars, hook first, ends "| AMC 8 Counting", no answer.
  - Thumb "1008, 3600, …?" shares no word with the title and reads at phone size: no answer, no choices.
  - Description: line 1 is the question, line 2 the skill check. Line 3 has the method and "(Level 5 of 5)".
  - Every chapter lasts ≥ 10 s. The shortest is "Your turn" at 16.8 s.
  - pinned_comment is present. Duration is 5:35. The query test passes ("AMC 8 counting", "digits add to 9 even").
- **Builder's late layout fixes**, all rendered and fine:
  - The asked "sum = 9" badge ends at x ≈ 1870, inside the frame.
  - The trap A "last digit" label sits clear above the tiles.
  - The recap "0360 → 360" row renders cleanly.
  - No text is under 48 px and nothing is below y ≈ 860. Every caption is ≤ 2 lines.

## Fixes

1. **MUST: sol2 L4, the "over two" has no "where from".** The line says "Pick two for the dividers: ten times nine over two,
   forty-five", but nothing says why we divide by 2. A kid has to take ÷2 on faith. This is the one count in the video
   without a reason. Split the line in two (re-TTS both):
   - L4a: "Eight dots plus two dividers make ten spots. Two of those spots get the dividers."
     (caption "8 dots plus 2 dividers make 10 spots. 2 of those spots get the dividers.")
   - L4b: "Ten choices, then nine, but each pair gets counted twice. Ten times nine over two is forty-five."
     (caption "10 choices, then 9, but each pair gets counted twice. 10 times 9 over 2 is 45.")
   - On screen: keep `8 + 2 = 10` on L4a. On L4b, show `10 × 9` on "ten times nine", then `÷ 2` on "over two" with a small
     label "each pair twice" (52 px, VIO, at x ≈ 640, y ≈ 800), then `= 45`. Light up 2 of the 10 slot boxes, then show the
     same 2 swapped (a quick ↔), so "counted twice" is visible.
   - This adds about 4 s. The video is 5:35, so there is room.

2. **NICE: sol1-nine L3, "Each step up loses one way" has no reason.** The reason is that the other two add to one less, so
   there is one fewer pair. Reword L3 to: "First digit two: the other two add to seven. That's eight ways: one fewer, since
   seven is one less than eight." Alternatively, keep L3 and change the amber tag to "1 less to share → 1 fewer way", but
   only if it is spoken.

3. **NICE: traps L4, "+30" has no "where from".** Reword the line to: "One hundred twenty-five lets the first digit be
   zero. That's thirty more than ninety-five, and they're all too short." Change the chip to `125 − 95 = 30 too short`.
   95 is already revealed, so this is safe.

4. **NICE: sol1-nine L4 shows the middle column "other two add to" 6, 5, 4, 3, 2, 1, 0, but these numbers are never spoken.**
   This is the builder's shown-vs-said question. The column is muted and the line says the matching range ("nine, eight,
   seven … down to one"), so it reads as part of the table and is acceptable. To close it fully, end L4 with "…down to one,
   when the first digit is nine and the other two are zeros."

5. **NICE: variant-answer L3, the red strike runs right through the "too big" label on the 8 row.** A crossed-out "too big"
   reads as "not too big". Strike only the digit 8 (a line from x ≈ 40 to 160 on that row). Move "too big" out of the strike
   and colour it red (it stays in column 2, unstruck).

6. **NICE: KaTeX spacing in the EqSplit rows is uneven.** Examples:
   - sol1-rest L2/L3 "5 +4 +3 +2 +1" and "3 +2 +1"
   - sol2 L4 "8 +2 = 10" and "10 × 9 ÷2"
   - variant L4 "21 +10 +3 ="
   - sol2 L2 "□+□+□ =    8", which has a wide gap before the 8

   A part that starts with an operator loses its binary spacing. Prefix those parts with `{}` (e.g. T`{}+ 4`, T`{}\div 2`)
   and close the gap before the green result on sol2 L2.

7. **NICE: traps L5 shows "360" twice**: once as the slid tiles `3 6 0` and once as the big red KaTeX `360` at x = 1060.
   Drop the KaTeX `360` (the tiles plus "3 digits" carry it), or keep it and remove the tiles' "3 digits" label. One of the two
   is enough.

8. **NICE: overlap with the near-relative video `2026-11-18-digits-never-decrease`.** Both videos:
   - have a chapter titled exactly "Solution 2: dots and dividers";
   - teach the same staircase sum "nine plus eight … down to one … forty-five";
   - use the same row-of-dots-plus-dividers visual.

   Rename this chapter to "Solution 2: shift, then dots and dividers". Its new idea is the a → a − 1 shift, so name it. Update
   the description's chapter line to match. The narration wording is otherwise distinct enough.

9. **NICE: the intro scene is 8.4 s (252 frames), just over the ≤ 8 s rule.** The line is 7.3 s, plus hold 0.3 and the
   standard gap. The card and choices are already up by 7.5 s, so the purpose of the rule is met. If you re-TTS anyway for
   fix 1, shorten the hook to "Grace's number: four digits, even, digits adding to nine. How many?" and set the intro
   `hold` to 0.

## Fixed
1. MUST sol2 L4: done. Split into two lines (4a "Two of those spots hold the dividers" since "get" was heard as "got"; 4b "each pair gets counted twice"), with a "each pair twice" label and a ↔ over the two lit spots; `÷ 2` keyed to "over two".
2. done (L3 reworded; amber tag now "1 less to share: 1 fewer way", keyed to "one fewer").
3. done (L4 reworded; chip `125 − 95 = 30 too short`).
4. done (L4 now ends "...and the other two are zeros").
5. done (strike covers only the digit 8; "too big" red, unstruck).
6. done (`{}` prefixes on the operator parts; the gap before the 8 on sol2 L2 closed).
7. done (KaTeX 360 removed; tiles + "3 digits" stay).
8. done (chapter "Solution 2: shift, then dots and dividers"; description chapter lines re-copied).
9. skipped (intro cues are hard-coded at f200/214/226 and the card/choices are already up by 7.5 s).
Duration now 10394 frames (5:46). voice check all lines match, name_check ok, words.json re-run, 47 stills viewed, no FAILED, no text under 48 px.
