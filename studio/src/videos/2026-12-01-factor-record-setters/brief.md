# Build brief: 2026-12-01-factor-record-setters

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-393` (difficulty 5). Answer **9** (choice B, index 1).
Variant (same puzzle, 1 to 180) answer **11**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for lines where "one" is the number 1.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals: a number strip 1–60, a factor-count bar chart ("skyline") built after the
pause, a high-score panel, factor-pair rows, and equation rows. Bar heights are exact data (factor counts), shown only
after the pause; nothing before the pause is a ruler for the answer, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many whole numbers \(n\) from \(1\) to \(60\) have more positive factors
than every smaller positive whole number? (Count \(n = 1\).)"
Choices (in this order, lettered A–E): 8, 9, 10, 12, 16.

Hook pattern: **person + question** ("Jada counts factors from one to sixty. How often does she set a new record?").
No size claim, no choice ruled out, no method named.

## Global rules
- The full question card AND the A–E choice row are on screen by ~8 s (they appear on question L1, "Hi, I'm Vantee.").
- Before the pause (intro, question, asked, try1): show NO factor counts, no bar chart, no record list, no number
  marked as a record. The only numbers on screen are 1, 60 and the five choices.
- Never show 9 as the count, a ✓ on choice B, or the count of record setters before sol1-count L2. The nine record setters
  are highlighted one by one through sol1, but no running tally / "×9" counter (a tally would leak the answer early).
- Never show the variant's answer 11, the records 120 / 180, or "+2" before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Never chain equations
  (write `1 × 12`, `2 × 6`, `3 × 4` as separate chips, not `1×12=2×6=…`). No `\tfrac`.
- Record colour: success `#21c45d` (bar + small crown/star). Ties: amber outline. Below the record: grey. Traps: `#ef4343`.
- Answer reveals (sol1-count L2, variant-answer L5): chime at the END of the line.

## Shared visual: the skyline
x-axis = the numbers 1…60, 60 thin bars (bar width 22 px, gap 6 px → 1680 px, from x = 120 to 1800), baseline y = 800,
bar height = 45 px per factor (12 factors = 540 px). Axis labels only at the numbers spoken in each line (not all 60).
A horizontal dashed "high score" line at the current record height, labelled "high score: k"; it steps up (strong motion
beat) when a record bar lands. Bars appear left to right in stretches as each line names them; bars of a stretch the
line summarises ("seven to eleven") rise together.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a scoreboard card "Jada's factor scoreboard" with a number strip `1 2 3 … 60` (tiles for 1, 2, 3, an ellipsis,
60) and a "New record?" badge with a "?" score. No factor counts. Numbers: 1, 60.

### question, 3 lines
L1 ("Hi, I'm Vantee."): prompt card + the A–E choice row slide in (full question on screen by ~8 s); scoreboard shrinks
to the top right.
- L2: highlight "more positive factors than every smaller positive whole number".
- L3: highlight "(Count n = 1.)", then pulse each choice chip as it's read: 8, 9, 10, 12, 16.

### asked, 2 lines
Right panel "What we know".
- L1: row "score of a number = how many factors it has" with a trophy icon. No numbers.
- L2: row "counts only if it BEATS every earlier score" and a small tag "tie = not enough" (amber). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-start (chapter "Solution 1: keep a high score"), 7 lines
- L1: empty skyline axis + "high score" panel (empty). No numbers.
- L2: pair chips for 12: `1 × 12`, `2 × 6`, `3 × 4` (one per spoken pair). Numbers: 12, 1, 2, 6, 3, 4.
- L3: the three chips bracketed "3 pairs → 6 factors" (factor row 1, 2, 3, 4, 6, 12 in small type is fine: same numbers).
  Numbers: 3, 12, 6. Then clear the pair chips.
- L4: bars 1 (height 1, green, record), 2 (2, green), 3 (2, amber "tie"). High-score line steps 1 → 2.
  Numbers: 1, 2, 3.
- L5: bars 4 (3, green), 5 (2, grey), 6 (4, green). High score → 3 → 4. Numbers: 4, 3, 5, 2, 6.
- L6: bars 7–11 rise together (2, 4, 3, 4, 2); 8 and 10 amber "tie". Labels 7, 11, 8, 10. Numbers: 7, 11, 4, 8, 10.
- L7: bar 12 shoots up to 6, green; high score → 6 (strong beat). Numbers: 12, 6.

### sol1-climb, 7 lines
Skyline continues (scroll/compress if needed, keep 1–12 visible small).
- L1: bars 13–23 rise together; 16 labelled "5" (grey), 18 and 20 amber "tie". Numbers: 13, 23, 6, 16, 5, 18, 20.
- L2: pair chips for 24: `1 × 24`, `2 × 12`, `3 × 8`, `4 × 6`. Numbers: 24, 1, 2, 12, 3, 8, 4, 6.
- L3: "4 pairs → 8 factors" is NOT said: show only the bar 24 rising to 8 (green, high score → 8), then bars 25–35
  with 30 amber "tie". Numbers: 8, 30.
- L4: pair chips for 36: `1 × 36`, `2 × 18`, `3 × 12`, `4 × 9`, `6 × 6` (the `6 × 6` chip glows: "counts once");
  bar 36 → 9, green, high score → 9. Numbers: 36, 5, 6, 9.
- L5: bars 37–47 (40 and 42 labelled 8, grey: below the high score 9), then bar 48 → 10, green. Numbers: 40, 42, 8, 48, 10.
- L6: bars 49–59 (54 and 56 labelled 8, grey); pair chips for 60: `1 × 60`, `2 × 30`, `3 × 20`, `4 × 15`, `5 × 12`,
  `6 × 10`. Numbers: 54, 56, 8, 60, 1, 2, 3, 4, 5, 6 (the partners 30, 20, 15, 12, 10 may show small; they're
  part of the pairs being described — fine to show).
- L7: bar 60 → 12, green, high score → 12 (strong beat). Numbers: 12.

### sol1-count, 2 lines
- L1: all non-record bars fade to 15 %; the green bars get labels 1, 2, 4, 6, 12, 24, 36, 48, 60, lit one by one as said.
  No tally number.
- L2: big "9 record setters", choice B chip turns green with ✓ (strong beat, chime at line end). Numbers: 9.

### sol2 (chapter "Solution 2: flip the question"), 8 lines
A two-column table "at least k factors → smallest number".
- L1: title card "Flip it!". No numbers.
- L2: table header appears. No numbers.
- L3: rows 1 → 1, 2 → 2, 3 → 4, 4 → 6. Numbers: 1, 2, 3, 4, 6.
- L4: rows 5 → 12, 6 → 12 (merged cell), and a small grey "16 comes later" tag. Numbers: 5, 6, 12, 16.
- L5: rows 7, 8 → 24; 9 → 36; 10 → 48; 11, 12 → 60. Numbers: 7, 8, 24, 9, 36, 10, 48, 11, 12, 60.
- L6: arrow from each right-column number to its green bar in a mini skyline ("beats everything before it"). No numbers.
- L7: the right column's 9 distinct numbers ring-highlighted = the record list from sol1 (no new "9" text). No numbers.
- L8: "When to use it" pill: "big range → don't check every number". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1–L2 (A, 8): the record list with 1 struck out → count 8. L2: 1 restored with a green "counts!" tag.
  Numbers L1: 8, 1. L2: 1.
- L3 (D, 12): bar 60 with label "12 factors" and tag "top score ≠ number of records". Numbers: 12, 60.
- L4–L5 (C, 10): list of "new scores": the 9 records plus 16 (score 5) in red → count 10. L5: rows `16 → 5 factors`,
  `12 → 6 factors` with an arrow "12 came first"; strike the 16. Numbers L4: 10. L5: 16, 5, 12, 6.
- L6 (E, 16): tag "too many"; row "ties count too? → 15" (3 shown tying 2). Numbers: 16, 3, 2, 15.
(verify.py checks: 8 without 1; d(60) = 12; 10 numbers set a new score, the extra one is 16; 15 if ties counted.)

### variant (chapter "Your turn: up to 180"), 2 lines
Number strip `1 2 3 … 180`, scoreboard "New record?" badge. L1: numbers 1, 180. L2: "How many?". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Up to 180: the answer"), 5 lines
Mini skyline from sol1 (records only, green), extended axis to 180; high-score line at 12.
- L1: label "9 records so far", tag "need more than 12". Numbers: 9, 60, 12.
- L2: amber bars 72, 84, 90, 96 at height 12, "tie". Numbers: 72, 84, 90, 96, 12.
- L3: bar 120 → 16, green, high score → 16; bar 144 → 15 (grey), bar 168 → 16 (amber "tie"). Numbers: 120, 16, 144, 15, 168.
- L4: bar 180 → 18, green, high score → 18; row `9 + 2` (no result yet). Numbers: 180, 18, 9, 2.
- L5: `= 11` and a green "11 records" badge (chime at line end). Numbers: 11.

### recap (chapter "Recap"), 2 lines
- L1: card "Climb the list with a high score. Count only the numbers that BEAT it." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep chasing records!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"New High Score?"**. Figure: a skyline of the first ~24 factor-count bars with a
dashed high-score line and a few bars glowing gold with "?" marks; axis labels 1 and 60 only. Never 9, no choice row,
no record list.

## Title options (title + thumb hook)
1. Factor Records From 1 to 60: How Many? | AMC 8 Number Theory (60) + "New High Score?" ← picked
2. More Factors Than Every Smaller Number? | AMC 8 Number Theory (61, too long) + "Beat Them All?"
3. Which Numbers Set a Factor Record? | AMC 8 Number Theory + "1 to 60?"
4. Factor High Scores Up to 60 | AMC 8 Number Theory + "Who Beats Them All?"
5. Count the Factor Champions to 60 | AMC 8 Number Theory + "Record Breakers?"
#1 beat #2: it fits 60 chars and says the range; "New High Score?" is the same promise in different words.

## meta.json
Written at `videos/2026-12-01-factor-record-setters/meta.json` (builder adds chapters to the description).
