# Build brief: 2026-12-01-rest-stop-catch-up

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-447` (difficulty 5). Answer **225**
(choice C, index 2). Variant (Bea 80 m ahead at 1 m/s; Ali 5 m/s, rests 10 s after every 50 m) answer **125 m**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with a few `captions` overrides for 7.5 / 67.5 / "60-meter").
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates: px on the 1920×1080 frame (y down).
Stage above y ≈ 860. App-first (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "Bea is 90 meters ahead of Ali on a straight path. They start at the same
time, going the same way. Bea walks at a steady 2 meters per second. Ali runs at 6 meters per second, but after every
60 meters he stops to rest for 10 seconds. How many meters has Ali run when he catches Bea?"
Choices (in this order, lettered A–E): 180, 210, 225, 240, 270.

Hook pattern: **real-world setup + question** ("Ali runs three times Bea's speed, but he keeps resting. Where does he
catch her?"). Not trap-first (the tempting 240 sits next to the answer). No size claim, no method named.

## TTS notes
- "Bea" may be heard as "be"/"bee". If `--check` flags it, reword minimally (e.g. "Bea" → keep the name but move it away
  from the line start; no line starts with "Bea"). List any change.
- "seven and a half", "sixty-seven and a half" are spoken in words (no decimals spoken); captions/screen show 7.5 / 67.5.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: both appear at the start of `question` (on L1 "Hi, I'm
  Vantee."), not line by line. The intro line is ~6 s.
- Never show 225, a ✓ on choice C, "45", "7.5" or "67.5" before sol1-catch. 7.5 first appears on sol1-catch L2, 45 on L3,
  **225 only on sol1-catch L5** (L4 "180 + 45. So Ali has run…" shows `180 + 45 =` with an empty box, NOT the sum).
- Never show the variant's answer 125, its "25", "5 seconds" or leads 50/20 before variant-answer; the variant and try2
  cards show only the variant question (no choices).
- No moving readout or animated dot may pass through/land on 225 before sol1-catch L5 (the catch animation on L4 moves the
  dots without numeric labels; the label "225 m" pops in on L5). Same for 125 in the variant (label on variant-answer L5).
- Shown == said: numbers listed per line are the NEW numbers on screen for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (never `\tfrac`).
  No chained equations (write `30 ÷ 4 = 7.5` and `6 × 7.5 = 45` as two rows, never `30÷4=7.5×6=45`).
- Answer reveals (sol1-catch L5, variant-answer L5): chime at the END of the line. Traps in error red `#ef4343`,
  correct in success `#21c45d`.
- Colors: Ali = primary `#0cc281` (green runner dot/figure), Bea = secondary `#7b61ff` (purple walker dot). Keep these in
  every scene, table columns too.

## Shared visual: the path
A horizontal straight path (rounded grey bar, 18 px tall) with Ali (green dot/runner icon, label "Ali") and Bea
(purple dot/walker icon, label "Bea"). Rest stops are small flag icons.

**Pre-pause figure is OFF-scale on purpose** (checked in verify.py): path from x = 200 to x = 1660 at y ≈ 520; Ali at
x = 260; ONE rest flag labelled "60 m" at x = 420; Bea at x = 620; a bracket above Ali→Bea labelled "90 m"; an arrow at
the right end of the path; NO other ticks or flags, no scale. (At the "90 m" ruler the flag reads 40 m and the path end
350 m: nothing lines up with 225.) Speed tags: "2 m/s" under Bea, "6 m/s" under Ali, a small "rest 10 s" under the flag.

Post-pause (solution scenes) the path may become a to-scale number line 0–270 m (x = 160 → 1060, so 1 m = 3.33 px) in the
left half, top y ≈ 260: dots move to the positions of each table row. No tick labels except the ones spoken (positions
appear as labels on the dots).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the pre-pause path figure, big, center stage, both runners in place, speed tags shown. On "three times Bea's
speed" a small chip "6 = 3 × 2" (numbers: 3; 6 and 2 are on the speed tags). On "keeps resting" the flag wiggles once.
A "?" pulses ahead of Bea on "Where does he catch her?". Numbers: 3, 90, 60, 6, 2, 10 (figure labels from frame 0).

### question, 6 lines
Figure shrinks to the top (y ≈ 150–300, scale ~0.7); the full prompt card and the A–E choice row appear together on L1.
- L2: highlight "90 meters ahead". L3: highlight "same time, same way" and "2 meters per second".
- L4: highlight "6 meters per second" and "every 60 meters … rest for 10 seconds".
- L5: highlight the question sentence. L6: each choice chip pulses as it is said: 180, 210, 225, 240, 270.

### asked, 2 lines
Right panel "What we know".
- L1: row "Goal: where Ali draws level with Bea → his distance then" (the two dots meet at a "?" on the figure; no number).
- L2: row of pattern chips: `run 60 m` → `rest 10 s` → `run 60 m` → `…` (numbers 60, 10).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the question card and choice row still visible, calm.

### sol1-setup (chapter "Solution 1: a checkpoint table"), 2 lines
- L1: row `60 ÷ 6 = 10 s` with the tag "one run". Numbers: 60, 6, 10.
- L2: a timeline strip: `run 10 s | rest 10 s | run 10 s | rest 10 s …` (green run blocks, grey rest blocks). Then the
  empty table header appears on the right: columns `time (s)`, `Ali (m)` (green), `Bea (m)` (purple). Numbers: 10.

### sol1-table, 5 lines
Table on the right (x ≈ 1150–1800, rows ~70 px tall, 7 rows from y ≈ 200). Left: the to-scale number line with the two
dots moving to each row's positions as the row appears. Rest rows: Ali's cell grey with a small "rest" tag.
- L1: row `0 | 0 | 90`; a side note "+20 m every 10 s" under Bea's column. Numbers: 0, 90, 10, 20.
- L2: rows `10 | 60 | 110`, then `20 | 60 (rest) | 130`. Numbers: 10, 60, 110, 20, 130.
- L3: rows `30 | 120 | 150`, `40 | 120 (rest) | 170`. Numbers: 30, 120, 150, 40, 170.
- L4: row `50 | 180 | 190` and a "So close!" pill next to it (no "10 m apart" label: it isn't said). Numbers: 50, 180, 190.
- L5: row `60 | 180 (rest) | 210`. Numbers: 60, 180, 210.

### sol1-catch, 6 lines
Keep the table (dimmed except the last row) and the number line.
- L1: on the number line, a bracket between Ali (180) and Bea (210) labelled "30 m". A small note "resting: gap grows".
  Numbers: 30.
- L2: rows `6 − 2 = 4 m/s` and `30 ÷ 4 = 7.5 s`. Numbers: 6, 2, 4, 30, 7.5.
- L3: row `7.5 < 10` with tag "still in the run", then `6 × 7.5 = 45 m`. Numbers: 10, 6, 7.5, 45.
- L4: row `180 + 45 = ▢` (empty box). The two dots slide together and meet (no number label on the meeting point).
  Numbers: 180, 45.
- L5: the box fills with **225**, a "225 m" label pops on the meeting point; choice C chip turns green with ✓ (the one
  strong motion beat). Chime at line end. Numbers: 225 (and the letter C).
- L6: rows `Bea walks 67.5 s`, `2 × 67.5 = 135`, `90 + 135 = 225` ✓ (three rows; 2 is already on the speed tag; don't show
  `60 + 7.5`, it isn't said). Numbers: 67.5, 90, 135, 225.

### sol2 (chapter "Solution 2: watch her lead"), 6 lines
A "lead" bar chart / column: one bar per run start, Bea's lead in purple.
- L1: title "Bea's lead when Ali starts a run". No numbers.
- L2: row `run: 4 m/s × 10 s = 40 m closer` (green). Numbers: 4, 10, 40.
- L3: row `rest: 2 m/s × 10 s = 20 m back` (purple). Numbers: 2, 10, 20.
- L4: four bars appear one by one, labelled 90, 70, 50, 30, with "−20" arrows between them. Numbers: 20, 90, 70, 50, 30.
- L5: a dashed green line at height 40 labelled "one run: 40 m". The 90, 70, 50 bars are taller (red tag "too far"); the 30
  bar is under the line → green, tag "run 4". Numbers: 40, 30, 4.
- L6: "When to use it" pill: "many rounds → a table gets long". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by the choice letter + value; the voiced card full opacity, others dimmed.
- L1 (A 180): mini number line: Ali at 180, Bea at 210, bracket "30 m ahead". Tag "at 60 s". Numbers: 180, 60, 30.
- L2–L3 (B 210): L2 row `180 + 30 = 210` (red, whole row struck after L3). L3: Bea's dot slides forward past 210
  (no new number labels); tag "she keeps walking". Numbers L2: 210, 30, 180. L3: 30.
- L4–L5 (D 240): L4 the path with flags at 60, 120, 180, 240 (Ali's stops), checkmarks only at the stops. Numbers: 240, 60.
  L5: at the 240 flag: Ali's dot ahead of Bea's (Bea's dot visibly behind; NO label "230", it isn't said); then a small
  green "already passed" marker drawn earlier on the line (no number on it). Numbers: 240.
- L6–L8 (E 270): L6 row `average: 60 m per 20 s` (numbers 270, 60, 20). L7 rows `average 3 m/s`, `3 − 2 = 1 m/s`,
  `90 ÷ 1 = 90 s`, `90 × 3 = 270` (each its own row; numbers 3, 1, 90, 270 — "3 − 2" shows a 2 already on screen from
  the speeds). L8: a zigzag (real run/rest position graph) vs a straight "average" line: the zigzag meets Bea's line
  first; strike the 270 card. No new numbers.

### variant (chapter "Your turn: a new chase"), 3 lines
Same path figure style, OFF-scale: Ali x = 260, one flag "50 m" at x = 400, Bea at x = 700, bracket "80 m".
L1: Bea + "80 m" + "1 m/s". L2: Ali "5 m/s", flag "rest 10 s after every 50 m". L3: "How many meters?" card.
Numbers: 80, 1, 5, 10, 50. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New chase: the answer"), 5 lines
- L1: rows `50 ÷ 5 = 10 s`, `5 − 1 = 4 m/s`. Numbers: 50, 5, 10, 1, 4.
- L2: rows `run: 40 m closer`, `rest: 10 m back`; bars 80, 50, 20 appear. Numbers: 40, 10, 80, 50, 20.
- L3: 20 bar under the 40 line (green); rows `20 ÷ 4 = 5 s`, `5 × 5 = 25 m`. Numbers: 20, 4, 5, 25.
- L4: row `2 × 50 = 100` then `100 + 25 = ▢`. Numbers: 2, 100, 25. (The row `2 × 50` shows the "two full runs"; 50 is
  already on screen.)
- L5: box fills **125**, green badge "125 m", chime at line end. Numbers: 125.

### recap (chapter "Recap"), 2 lines
- L1: card "Check her lead each time Ali starts a run → solve just the last stretch." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep moving!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"3× Faster. Still Behind?"** (shares no word with the title). Figure: the
pre-pause path (off-scale, same coordinates scaled), Ali's green runner with a "6 m/s" tag, Bea's purple walker with
"2 m/s", the "90 m" bracket and one rest flag ("zzz" or a bench icon). Never 225, no choice row, no table.

## Title + thumb options (picked #1)
1. `Run, Rest, Repeat: Where's the Catch? | AMC 8 Rate Problem` (58) / thumb "3× Faster. Still Behind?"
2. `Where Does Ali Catch Bea? He Rests! | AMC 8 Rate Problem` (56) / thumb "Rest Every 60 m?"
3. `90 m Behind, Rests Every 60 m: Catch Up? | AMC 8 Rate Problem` (61, too long) / thumb "3× Faster?"
4. `Ali Rests Every 60 m: Where Does He Catch Up? | AMC 8 Rate Problem` (66, too long) / thumb "Who Wins the Chase?"
5. `Run, Rest, Repeat: When Does He Catch Up? | AMC 8 Rate Problem` (63, too long) / thumb "90 m Head Start"
#1 beats #2: the rhythm "Run, Rest, Repeat" names the twist at a glance and "catch" doubles as the pun; #2 spends its
hook on names a searcher doesn't know.
Query test: "AMC 8 rate problem" (title), "catch up problem runner rests" (title "Catch" + description line 1 "catch up",
"rests"), "AMC 8 distance speed time" (description line 3).
