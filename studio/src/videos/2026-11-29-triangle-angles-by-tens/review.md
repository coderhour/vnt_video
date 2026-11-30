# Review: 2026-11-29-triangle-angles-by-tens (5:59, words.json re-aligned 50/50 before review)

Verdict: **FIXES 3 MUST + 5 NICE.** Math is right.

## Math (checked)
- Blind: a < b < c, a + b + c = 18 (units of 10°): a = 1..5 gives 7, 5, 4, 2, 1 = **19** (C). `verify.py`: ok.
- Sol 2: C(17,2) = 136 ordered; (6,6,6) once; exactly-two-equal k = 1..8 minus 6 = 7 sets × 3 = 21; 114 / 6 = 19. Right.
- Traps as spoken: 27 = 19 + 7 + 1 (repeats allowed); 136 = ordered; 16 = 7 + 5 + 4; 12 = 5 + 4 + 2 + 1. All true;
  {4,5,9} = 40-50-90 is right, 10-20-150 is valid.
- Variant (15°, 12 units): 4 + 2 + 1 = **7**. Right.
- No answer leak before either pause (only 10°, 180° and the choices before try1; nothing about 7 before variant-answer).

## Fixes

1. **MUST — traps L1 (D · 27), labels under the wrong terms.** At full res "19" ≈ x 150–260, "+ 7" ≈ 280–420,
   "+ 1" ≈ 440–580, "= 27" ≈ 600–790. The labels sit at x 150 / 485 / 780, so "a pair" is under the **+ 1** and
   "6, 6, 6" is under **= 27**. The kid reads it as "1 pair, 27 = 6,6,6". Fix: give the `EqSplit` at (150, 310) `gap={70}`
   and put each label at its term's left edge: `different` x 150, `a pair` x ≈ 380, `6, 6, 6` x ≈ 620. Better: measure
   them by rendering one still at `w(0,'six six six')+10` and line each label up under its own term.

2. **MUST — `MiniTable` "sets by smallest" label crosses the red trap card border** (traps L5–L8). `Label x={x + 120}`
   is centered, and about 370 px of 48 px text puts its left edge at x ≈ 85, over the card's left border (x 100–106).
   The "s" visibly sits on the red line. Fix in `MiniTable`: `<Label x={x - 20} y={y - 62} center={false} …>` (left edge
   x 130, lined up with the row boxes).

3. **MUST — traps L8 (A · 12): row 1 stays faded while the voice says "a ten-degree angle is allowed".** In `MiniTable`
   the row box uses `opacity: isDim ? 0.3 : 1`, so the green glow on row 1 is also at 30 % and reads as still excluded.
   (This was the "last mini-table nudge" that wasn't re-viewed.) Fix: `opacity: isDim && !isGlow ? 0.3 : 1`. Optional:
   `pulse` the row-1 "7" at `glowAt`.

4. **NICE — sol1-list L6 / sol1-total: the "others add to" column is blank on rows 4 and 5** (rows 1–3 show 17, 16, 15).
   Under a header the gap looks unfinished. Fix: in `SolList` add
   `<SumCell k={3} n={14} at={w(5,'smallest four',1)} />` and `<SumCell k={4} n={13} at={w(5,'smallest five',1)} />`,
   drawn faint (`dim={0.45}`, the same treatment as the unsaid "up to" pairs), and pass `sums={[17,16,15,14,13]}` to
   `StaticRows` in `SolTotal`. Don't re-voice: the line would wrap to 3 caption lines.

5. **NICE — variant-answer: the whole "others add to" column is empty** (11, 10, 9 are never shown or said), and the
   header still sits there. Fix: give `TablePanel` a `sumsHead={false}` prop for the variant scene that drops
   `head(SX,'others add to')`. Or show 11 / 10 / 9 faint as in #4.

6. **NICE — sol2 L6: "the matching number can be one up to eight" has no "where from".** Why 8 and not 9? Reword
   (re-voice one line, stays 2 caption lines): "Two angles equal, like two, two and fourteen. The matching number can be
   one up to eight, since nine, nine leaves nothing." On screen, add a faint struck tile `9` after `8` at "nine, nine".
   Same idea for sol2 L3 ("the second can be one to sixteen"): it would help to add "so the third is at least one", but
   that's optional.

7. **NICE — traps L7 (A · 12): "= 12" is up for only about 0.9 s** (it appears at `lineEnd-10` ≈ frame 225 and the
   EqSplit ends at L7, frame 252), then the sum is gone for L8. Fix: keep the EqSplit to `INF` (drop `end={L7}`) and add
   a `Strike` across "= 12" at `w(7,'real')`, the same moment the header strike fires.

8. **NICE — packaging.** Everything passes. Intro 7.1 s; card and choices are up at 7.1 s; title 60 chars, hook first,
   ends "| AMC 8 Counting", no answer; thumb "No Two Alike?" shares no key word with the title, reads at phone size, shows
   no answer; description has the skill-check line and "(Level 5 of 5)"; chapters are all ≥ 10 s and match the
   timeline (0:57, 2:33, 3:49, 4:52, 5:10, 5:44); pinned_comment is present; duration 5:59 ≤ 7:00. One small thing:
   description line 3 has no period after "(Level 5 of 5)". Hook wording is distinct from the other hooks in hooks.txt,
   though "How many …?" openers are common in this batch.

## Checked and fine
- Spoken vs shown: per-word cues land (whisper timing); sol2 L3 "15 ways" appears at frame 240 of 260; sum rows build
  term by term; the 19 badge and C ✓ appear at the end of the line with the chime.
- No caption over 2 lines, nothing on stage below y ≈ 860, text ≥ 48 px everywhere I measured. The example triangles
  (10-70-100, 40-50-90 with its right-angle mark, 10-20-150 sliver) are drawn true to their angles.
- Sign-off "See you around!" is unique; `"mp4": "pending"` is correct.

## Fixed
1. done: traps L1 EqSplit `gap={70}`, labels at x 150 / 380 / 620 under their own terms.
2. done: MiniTable label left-aligned at `x - 20`, no longer crosses the card border.
3. done: row opacity `isDim && !isGlow ? 0.3 : 1`, so row 1 lights up at "ten-degree angle".
4. done: faint 14 / 13 sums on rows 4 and 5 (SolList), `sums` of five passed to SolTotal's StaticRows.
5. done: `sumsHead={false}` on the variant-answer TablePanel (header gone).
6. done: sol2 L6 re-voiced ("... one up to eight, since nine, nine leaves nothing."), faint struck 9 tile at "nine, nine"; duration 360.9 s (about +1 s), chapters in meta.json updated.
7. done: "= 12" stays up through L8 with a red Strike at "real"; the "very thin" label moved to (500, 470) to clear it.
8. done: description line 3 now ends with a period; chapters re-copied.
Also: fixed a pre-existing NaN throw (the "…" Label in SolList had no `start`); re-rolled one unchanged line (Smallest two) whose take misheard "smallest". Voice check all lines match, name_check ok, words.json re-run, verify.py ok, all stills read, no FAILED, no text under 48 px.
