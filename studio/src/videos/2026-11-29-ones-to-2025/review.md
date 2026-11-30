# Review: 2026-11-29-ones-to-2025 (independent, fresh context)

Verdict: **FIXES 3 MUST + 8 NICE**. The math is correct.

- Math re-solved blind. Ones place 1, 11, …, 2021 = 203. Tens: 20 full hundreds × 10 + 2010–2019 = 210. Hundreds: 100–199
  and 1100–1199 = 200. Thousands: 1000–1999 = 1000. Total **1613** (D). `verify.py` prints "all checks pass: answer 1613
  variant 635".
- Variant (2s): 300 + 300 + 26 (thousands digit of 2000–2025) + 0 (hundreds) + 6 (2020–2025) + 3 (2002, 2012, 2022) =
  **635**. Correct.
- Every trap story is true as spoken: A = 1613 − 1000, B = the count up to 1999, C = 1613 − 10, E = 1613 + 10. B and the
  "13 ones" in 2000–2025 check out.
- Packaging passes. Title: 52 chars, hook first, ends "| AMC 8 Counting", no answer. Thumb "11 Counts Twice!" shares no
  key word with the title, reads at phone size and shows no answer. Description has "(Level 5 of 5)". Chapters 0:00 / 0:50 /
  2:39 / 3:52 / 4:35 / 4:56 / 5:47 match the timeline, all ≥ 10 s. The pinned comment is present. Duration 6:02, intro 7.4 s,
  full card + choices up by 7.4 s.
- No answer, 1600, 13, 300 or padded zeros appear before the pause. Nothing is drawn to scale, so the off-scale check does
  not apply.

## MUST

1. **sol1-left L6 ("One thousand six hundred thirteen!"): the chime and the ✓ on D land on top of the spoken number.**
   `words.json` has all five words of `sol1-left:5` at frame 10, so `lineEnd(scene,5)` = 1086+10+14 = 1110 (scene frame).
   The WAV's RMS shows "thirteen" is spoken at about line frames 61–80, and speech ends at about frame 83. So the chime and
   the green D✓ fire during "…thousand six hundred", and the chime covers "thirteen". `Reveal` and confetti (end − 22 =
   frame 2 of the line) also show "1613" while only "one thousand" has been said. SKILL says the chime goes at the END of
   the line.
   Fix, in `Left1`: replace `const end = lineEnd(scene, 5);` with
   `const end = at(scene, 5) + scene.lines[5].frames - 6;` (≈ 1171, after the last word). Change
   `<Reveal … at={end - 22}>` and `<Confetti … start={end - 22}>` to `at(scene, 5) + 58` (the onset of "thirteen"). Keep
   `greenAt={end}` and `<Chime start={end} />`.
2. **variant-answer L6 ("Six hundred thirty-five!"): 635 appears before it is spoken, and the chime covers "thirty-five".**
   `words.json` `variant-answer:5` has every word at frame 0, so `lineEnd` = 1422+0+14 = 1436. The `Reveal`, the 635
   `Badge` and the confetti start at end − 26 = **1410, which is 12 frames before the line starts**. That is in the silent
   gap after "this many twos:" (that line's speech ends ≈ 1404), so the big green 635 badge pops before the voice or the
   caption gives it: an answer leak. The chime at 1436 overlaps "thirty-five" (line frames ≈ 30–47).
   Fix, in `VarAnswer`: `const end = at(scene, 5) + scene.lines[5].frames - 6;` (≈ 1479; speech ends ≈ line frame 52).
   Change the `Reveal`, `Confetti` and `Badge` start to `at(scene, 5) + 28` (the onset of "thirty-five"). Keep
   `<Chime start={end} />`.
   (General: `lineEnd`/`wf` can't be trusted on these one-phrase reveal lines, because `words.json` collapses them to one
   timestamp. Use the line length, as above.)
3. **sol2 (Solution 2) reads like a copy of the same-day twins.** Compare `2026-11-29-erase-zeros-and-ones` sol1-ones
   ("Ones place: one, eleven, twenty-one, and so on. That's one in every ten numbers…", "Tens place: ten to nineteen, then
   one hundred ten to one hundred nineteen… Ten in each hundred…", "Hundreds place: one hundred to one hundred
   ninety-nine. That's one hundred more ones.") and its sol2 opener "Here's a second way: count the digits that stay, one
   place at a time." Also `2026-11-29-printer-runs-out` ("Ones in the units place: one, eleven, twenty-one, up to
   ninety-one", sol2 "count the ones column by column"). This video's sol2 L1/L2/L4/L6 share the openers, the sequence and
   most of the wording. These three go out on the same day, so this is a template-content risk under YouTube's July 2025
   inauthentic-content policy. Reword (same maths, same on-screen numbers; re-voice, then `--check` and `name_check`):
   - L1 → "Another way: stand in one column, and watch the ones go by."
   - L2 → "Last column first. A one comes back every ten numbers: one, eleven, twenty-one, all the way to two thousand
     twenty-one."
   - L4 → "Next column over: every full hundred has its own ten to nineteen. Twenty full hundreds, ten each: two hundred."
   - L6 → "Third column: only one hundred to one hundred ninety-nine, and one thousand one hundred to one thousand one
     hundred ninety-nine. Two hundred."
   - L7 → "Front column: one thousand to one thousand nine hundred ninety-nine. That's one thousand."
   Update the `wf` phrases in `Sol2` to match: `rowStart` ← 'last column', 'next column', 'third column', 'front column';
   the ones-row parts ← 'one eleven' etc.; the "1 in every 10" chip ← 'every ten'. Then re-copy the chapter times into
   meta.json.

## NICE

4. **sol2 table rows are crowded.** At the ends of L3–L5, "202 + 1 = 203" sits on the ones/tens divider (y ≈ 328), and
   "10–19 in every full hundred" and "20 × 10 = 200" squeeze between dividers. The "Hundreds" / "Thousands" labels sit lower
   than their content. Fix: `RT = [180, 350, 520, 620]` (dividers follow at `RT(k) − 12`), sub-rows at `RT(k) + 72`, and give
   the row labels `y={RT(k) + 4}`. The total row stays at y = 735.
5. **sol1-pad L4–L5: "a 1 shows up 100 times in each place" shows only ONE lit 1 (in 001).** The tens and hundreds bands
   light no digit. Fix: `PAD_ROWS = ['000','001','002','⋮','110','111','112','⋮','998','999']` with `STEP = 64` (bottom row
   ends at y ≈ 845). Then each band lights at least one 1 in its own column, and 111 lights all three.
6. **sol1-pad L3: the kid gap "Rosa starts at 1, not 0".** The list now includes 000, and the line never says why that's
   safe. Fix L3: "Now the list runs from zero up to nine hundred ninety-nine. Zero holds no ones, so it changes nothing.
   That's one thousand numbers." (caption: "…from 000 up to 999. 000 holds no ones, so it changes nothing. That's 1000
   numbers."; keep it under ~100 characters or split it).
7. **variant-answer L4: the hundreds place of 2000–2025 is never mentioned.** The kid may wonder about it. Prefix the line
   with "Hundreds place: all zeros." Or add a small chip "hundreds: 0" at x = 1460, y = 400 when L3 ends.
8. **variant-answer chip wording:** "ones: 3" (x = 1460, y = 470) should read "ones place: 3" to match "tens place: 6"
   (check that it ends before x ≈ 1880; if not, move it to x = 1420).
9. **sol2 L3:** `2021 - 1 =` appears at line frame 0, about 1–2 s before "minus one" is said. Split it into parts
   `[T\`2021\`, t(2,'two thousand')]`, `[T\`- 1 =\`, t(2,'minus')]`, `[T\`2020\`, …]`.
10. **traps:** the red card (y = 235, h = 610, so its bottom is at 845) touches the top of the 2-line caption. Use `h={580}`.
11. **Hook wording:** "Guess first: …" opens the same way as the same-day `2026-11-29-corner-cut-grid` hook ("…Guess
    first: how many rectangles are left?"). Optional reword: "Write every number up to two thousand twenty-five. How many
    ones is that?" (no size claim, no method). Also: in the intro, `QCard start={scene.frames - 44}` never shows in the
    intro still at 90 % of the line. The card arrives at 7.4 s in `question`, which still meets the ~8 s rule. Check
    `scene.frames` if the slide-in was meant to happen.

## Fixed
1. done: sol1-left chime/D check at line end - 6 frames; Reveal + confetti at "thirteen" onset (line frame 62, from the WAV RMS). Stills at reveal frame and 10 frames before: no 1613 before.
2. done: variant-answer same fix (reveal/badge/confetti at line frame 30, "thirty-five"; chime at end - 6). Stills checked.
3. done: sol2 L1/L2/L4/L6/L7 reworded (column wording), wf cues updated, re-voiced, --check and name_check pass, chapters re-copied (2:41 / 3:56 / 4:39 / 5:00 / 5:54).
4. done: RT = [178, 346, 508, 618], sub-rows at +72, labels at +4, counts lineHeight 1; checked on stills.
5. done: PAD_ROWS with 110/111/112 and STEP 64 (also applies to the blocks in the variant answer).
6. done: sol1-pad L3 reworded ("Zero holds no ones, so it changes nothing"); the "3 digits each" label became "000 holds no 1s".
7. done: variant-answer L4 now starts "Hundreds place: all zeros."
8. done: chip reads "ones place: 3" at x = 1420.
9. done: sol2 L3 "2021 - 1 =" split into parts keyed to the words.
10. done: traps card h = 580.
11. done: hook reworded ("Write every number up to two thousand twenty-five. How many ones is that?"), Guess-first chip keyed to "how many"; intro card timing left as is (card arrives at 7.4 s in question).
