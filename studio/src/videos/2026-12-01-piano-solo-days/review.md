# Review: 2026-12-01-piano-solo-days

Verdict: **FIXES 1 MUST + 4 NICE**. The math is correct.

Checked:
- **Math:** I solved it blind and got the same numbers. Ann alone = 40 − 10 − 8 + 2 = 24, Ben = 30 − 10 − 6 + 2 = 16, Cal = 24 − 8 − 6 + 2 = 12. Their sum is 52, and 94 − 48 + 6 = 52. The variant gives 62 − 40 + 6 = 28. `verify.py` passes.
- **Trap stories:** each one is true as spoken. 94 counts with no overlap removed. 94 − 24 = 70, and 70 + 2 = 72 days with at least one player. For 58: the pair counts minus 2 are 8, 6 and 4 (18 two-person days), 94 − 36 = 58, and that still counts the 2 all-three days 3 times each, so 58 − 6 = 52.
- **No answer leaks:** 52 first appears on sol1-others L5, after the "makes..." line with its empty box. 28 first appears on variant-answer L5. No caption shows the answer before its pause. The day strip shows days 1–15 only, so it can't act as a ruler.
- **Sync:** visuals are word-synced through `words.json`. The 40 / 70 that looked missing in the end-of-line stills arrive on their spoken words.
- **Packaging:**
  - Intro is 7.6 s, and the full card and choices are up at 7.6 s.
  - Title is 60 chars, starts with the hook, ends with "| AMC 8 Number Theory" and has no answer.
  - Thumb "Only One Plays?" shares no word with the title, reads at phone size and has no answer.
  - Description: chapters match the timeline and each is at least 10 s; "(Level 5 of 5)" is there; `pinned_comment` is there.
  - Duration is 5:22.
- **Layout:** captions are at most 2 lines and nothing sits below y ≈ 860.

## Fixes

1. **MUST — sol1-ann L2: the 12 has no "where from".** This is the first common multiple the kid meets, and the line only says "every multiple of twelve". 15 (L3) and 20 (sol1-others L1) then follow the same pattern without an example to lean on.
   - New line: "A friend might play too. Ann and Ben both play on multiples of three and four: every twelve days." The caption is 86 chars.
   - Re-key the visuals that are cued on L2 words: the 12 tile pulses on 'twelve', and its `start` moves from 'multiple' to 'both'.
   - Change the label at (100, 360) to `Ann & Ben: multiples of 3 and 4 → every 12`. Show "3 and 4" on 'three' and "→ every 12" on 'twelve'. Keep it at 48 px; it ends near x ≈ 1050.
   - Re-voice only this line.

2. **NICE — sol1-others L1 and L3: Ben's 30 and Cal's 24 have no "where from".** Ann's 40 got a row `120 ÷ 3 = 40`, but these two just appear. L3 also starts with a bare label, "Cal:", which the SKILL batch-2 lessons say not to do. Split each line in two (sol1-others grows from 5 to 7 lines; update the L4/L5 `at()` indices):
   - Ben a: "Same plan for Ben: one hundred twenty divided by four, thirty days." Show row `120 ÷ 4 = 30` in purple above the chips. The chip "Ben's days: 30" then appears on 'thirty'.
   - Ben b: "Minus ten with Ann, minus six with Cal, every twenty days." Use the existing chips and the `30 − 10 − 6` row.
   - Cal a: "For Cal: one hundred twenty divided by five, twenty-four days." Show row `120 ÷ 5 = 24` in amber.
   - Cal b: "Minus eight with Ann, minus six with Ben, plus two. That's twelve days alone." Use the existing row and badge.
   - This adds about 6 s.

3. **NICE — traps L2: the "counted for Ben" and "twice" labels flash for under 1 s.** They start on 'ben' (frame 202 of 226) and fade out at L3.
   - Start both on `t(1,'counted')`.
   - "twice" at (CX+600, 455) sits about 14 px from the end of "counted for Ann". Move it to x = CX + 640, y = 470, so it sits centred beside the two rows.

4. **NICE — variant: the jogger rows have piano-key icons.** The brief asks for sneaker icons for Dana, Pablo and Zoe, and a piano icon beside a jogger is a small mismatch.
   - Pass a sneaker glyph (or no icon) to the variant strip's name labels.

5. **NICE — title near-clash in this batch.** `2026-12-01-fence-speed-swap` is titled "...: Ann Alone? | AMC 8 Work Problem", and this one "...: Who's Alone? | AMC 8 Number Theory". Both have an "Ann" and end on "Alone?".
   - Either space them apart when publishing, or retitle this one to `Piano Every 3, 4, 5 Days: Solo Days? | AMC 8 Number Theory` (58 chars). The thumb "Only One Plays?" still shares no word with that title.

## Fixed
1. MUST sol1-ann L2 reworded ("Ann and Ben both play on multiples of three and four: every twelve days"), tile cued on 'both', staged label "Ann & Ben: multiples of 3 and 4 → every 12": done.
2. sol1-others split into 7 lines with `120 ÷ 4 = 30` and `120 ÷ 5 = 24` rows, L4/L5 indices updated: done.
3. traps L2 labels start on 'counted', "twice" moved to CX+640, y 470: done.
4. variant strip: piano-key icons removed: done.
5. Title changed to "Piano Every 3, 4, 5 Days: Solo Days? | AMC 8 Number Theory" in meta.json: done.
Chapters re-copied into meta.json; words.json re-run; all stills sheets read, no FAILED.
