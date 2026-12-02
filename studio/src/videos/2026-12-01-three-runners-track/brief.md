# Build brief: 2026-12-01-three-runners-track

Question `amc_practice_amc8_arithmetic_template:c2-154` (AMC 8, Level 5, rates). App-first: `"mp4": "pending"` in meta.
`narration.json` and `verify.py` (run: `python3 studio/src/videos/2026-12-01-three-runners-track/verify.py`) are the contract.
47 lines.

- **Answer: 5 = choice C (correct_index 2).** Passes at t = 90 (8 passes 4), 120 (8 passes 5), 180 (8/4), 240 (8/5), 270 (8/4).
- **Variant answer: 6** (400 m track, speeds 3, 5, 8, first 300 s: 3 + 2 + 1).
- Hook pattern: **question** ("How many times does someone get passed on this track before the whistle?"). Not trap-first.

Verbatim prompt (bank, LaTeX): "Three runners start together at the same point of a circular track \(360\) meters around and run in
the same direction at \(4\), \(5\) and \(8\) meters per second. During the first \(340\) seconds, how many times does one runner
pass another? Do not count the start."
Choices: (A) 3  (B) 4  (C) 5  (D) 6  (E) 8

## Global rules
- **Never show 5 as a result (badge, total, highlighted chip) before sol1-total L2 ("Five passes!").** The choice chip "5" is fine
  in the choice row. Never show the sum `3 + 2 + 0 = 5` before sol1-total L1 (and the "= 5" only on L2).
- **Never show the variant's 6 (or the per-pair 3 / 2 / 1 for the variant) before variant-answer.** Variant total `= 6` only on its L6.
- Never let a moving runner animation "reveal" the count: runner dots on the track may move during the intro/question only as a
  slow loop that never shows a pass happening (or keep them still at the start). The pass animations belong to sol1.
- Every number on screen = the numbers spoken on that line (lists below). Captions use digits (`caption_digits`).
- Full question card AND the 5 choice chips on screen by ~8 s (question L4–L5 at the latest; put the card up on question L1).
- Equations: never chain (`4 × 340 = 1360` and `1360 < 1440` are separate rows). Use `\dfrac` or `360 / 4`, never `\tfrac`.
- Units: "m", "m/s", "s" on screen.

## Figure: the track (reused everywhere)
A circle (the track), center (560, 430) in the left stage area, radius ~230 px, thick grey ring (stroke 26, `#e6e8ec`) with a thin
white dashed center line. Start/finish mark: a short white tick + small "start" flag at the TOP of the circle (12 o'clock).
Direction arrow: counter-clockwise curved arrow outside the ring (all run the same way). Label "360 m around" under the circle.
Three runner dots (radius 18) with speed tags, colors fixed for the whole video:
- 4 m/s = teal `#0cc281`, 5 m/s = amber `#f5a524`, 8 m/s = purple `#7b61ff`.
Runner position for an animation at time t (seconds of race): angle = 90° + 360°·(v·t mod 360)/360 measured counter-clockwise
from the +x axis (screen y down: x = cx + R cos θ, y = cy − R sin θ). At a meeting the dots overlap: offset the faster dot slightly
outward (R + 22) so both stay visible. No length on this figure is a ruler for anything, so no off-scale issue; the
circle's look doesn't hint at the answer.
A race clock pill "t = 0 s" top-right of the track, used in sol1/sol2.

## Scenes (line numbers are 1-based within the scene)

### intro (1 line, chapter "The question")
Track figure from frame 0 with the three dots stacked at the start, speed tags 4, 5, 8 m/s, a whistle icon + "340 s" timer chip.
Big question text "How many passes?" Numbers: (spoken none; figure shows 4, 5, 8, 360, 340 = the question data, OK).

### question (5 lines)
Track shrinks to the left half; prompt card on the right from L1.
- L2: highlight "circular track 360 meters around". Numbers: 3, 360.
- L3: highlight "same direction" and "4, 5 and 8 meters per second"; speed tags pulse. Numbers: 4, 5, 8.
- L4: highlight "first 340 seconds" and "how many times does one runner pass another". Numbers: 340.
- L5: highlight "Do not count the start"; choice chips 3, 4, 5, 6, 8 slide in one per spoken value. Numbers: 3, 4, 5, 6, 8.

### asked (2 lines)
Right panel "What we know".
- L1: row "Pass = a faster runner catches a slower one from behind and moves ahead". Tiny demo: purple dot comes up behind
  teal and moves ahead, on a short straight strip (NOT on the race track, no times). No numbers.
- L2: three pair chips: `8 & 4` (purple+teal), `8 & 5` (purple+amber), `5 & 4` (amber+teal). Numbers: 3, 8, 4, 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible.

### sol1-fast (6 lines, chapter "Solution 1: follow the gap")
Track left, only the 8 and 4 dots bright (amber dimmed). Right: a horizontal "gap meter" bar = laps gained, with tick marks
at 360, 720, 1080, 1440 (labels appear when spoken).
- L1: chip `8 − 4 = 4 m gained each second`. Numbers: 8, 4.
- L2: the 360 tick lights; on the track, show the purple dot catching the teal one from behind after one lap of gap (animate
  t = 0 → 90 s at speed; clock pill counts to 90 is NOT spoken here, so hide the clock in this line). Numbers: 360.
- L3: ticks 360, 720, 1080 labelled, each with a small "pass" flag. Numbers: 360, 720, 1080.
- L4: rows `4 × 340 = 1360 m` ; gap bar fills from 0 to 1360. Numbers: 4, 340, 1360.
- L5: the 360 / 720 / 1080 flags turn green ✓; the 1440 tick appears beyond the bar's end, grey with ✗ "not reached";
  row `1360 < 1440` (separate row). Numbers: 360, 720, 1080, 1440.
- L6: pair chip `8 & 4` gets a badge `3 passes`. Numbers: 8, 4, 3.

### sol1-others (5 lines)
- L1: 8 and 5 bright, teal dimmed; new gap bar for this pair; chip `8 − 5 = 3 m each second`. Numbers: 8, 5, 3.
- L2: row `3 × 340 = 1020 m`; bar fills to 1020. Numbers: 3, 340, 1020.
- L3: ticks 360 ✓, 720 ✓, 1080 grey ✗; row `1020 < 1080`; pair chip badge `2 passes`. Numbers: 360, 720, 1080, 2.
- L4: 5 and 4 bright; chip `5 − 4 = 1 m each second`. Numbers: 5, 4, 1.
- L5: row `1 × 340 = 340 m`, bar fills to 340, short of a tick labelled "1 lap" (grey ✗); badge `0 passes`. Numbers: 340
  (the tick says "1 lap", not 360, since 360 isn't spoken on this line).

### sol1-total (2 lines)
- L1: the three pair badges line up: `3 + 2 + 0` (no "= …" yet). Numbers: 3, 2, 0.
- L2: `= 5` appears, "5 passes" answer badge; chip 5 in the choice row turns green ✓ (strong motion beat, chime at line END).
  Numbers: 5.

### sol2 (6 lines, chapter "Solution 2: the pass clock")
A horizontal timeline 0 → 340 s across the stage (x 160 → 1500), end marked "340 s · whistle", with a faint 360 mark beyond the
end (x ≈ 1590, outside the race, drawn only when spoken). Two rows of flags above it: purple/teal row for 8&4, purple/amber
row for 8&5, a third row for 5&4.
- L1: row `360 ÷ 4 = 90 s` per pass ("a lap of gap takes"). Numbers: 4, 360, 90.
- L2: flags at 90, 180, 270 (8&4 row) drop in as spoken; ghost flag at 360 beyond the whistle, red "too late". Numbers: 90, 180, 270, 360.
- L3: chip "8 & 5: every 120 s" (no division row: 360 isn't spoken); flags at 120 and 240 on the 8&5 row. Numbers: 3, 120, 240.
- L4: 5&4 row: "1 m/s → first pass at 360 s", ghost flag at 360 beyond the whistle, red "too late". Numbers: 1, 4, 5, 360.
- L5: all flags drop onto one timeline: 90, 120, 180, 240, 270 labelled; counter "5 different moments". Numbers: 90, 120,
  180, 240, 270, 5.
- L6: card "Pick it when you need WHEN each pass happens". No numbers.

### traps (6 lines, chapter "Common traps")
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (8): rows: `340 m → 1`, `1020 m → 3`, `1360 m → 4` (rounded UP, red arrows), then `1 + 3 + 4 = 8`. Numbers: 8, 1, 3, 4.
- L2: the `340 m → 1` row: bar 340 short of the 1-lap tick; strike the `1 + 3 + 4 = 8` row; note "whole laps only → round down".
  No numbers spoken (bar labels already shown are OK; avoid adding new ones).
- L3 (6): row `5 + 1 = 6` with a "start" flag icon; then "no pass at the start" ✗ and strike the row. Numbers: 6, 5, 1.
- L4 (3): track with only purple + teal bright: row `8 & 4 → 3`; then the amber dot lights and a chip "8 passes 5: twice more".
  Numbers: 3, 8, 5 (and "twice" → show "×2").
- L5 (4): row `1360 m → 4 laps?` (rounded up, red). Numbers: 4.
- L6: row `1360 < 1440 = 4 laps` → write as two rows: `4 laps = 1440 m` and `1360 < 1440`; strike "4 laps?"; badge `3 passes`.
  Numbers: 1360, 4, 1440, 3.
(verify.py checks: ceil gains = 1 + 3 + 4 = 8; 5 + 1 = 6; pair 8&4 = 3 passes, pair 8&5 = 2; 1360 < 1440.)

### variant (3 lines, chapter "Your turn: a bigger loop")
New track figure (same style), label "400 m around", dots: 3 m/s teal, 5 m/s amber, 8 m/s purple; timer chip "300 s".
- L1: "400 m". L2: speeds 3, 5, 8 appear. L3: "first 300 s: how many passes?" Numbers: 400 / 3, 5, 8 / 300. No hints.

### try2 (pause, hold 5)
PauseCard over the variant card.

### variant-answer (6 lines, chapter "A bigger loop: the answer")
Three pair rows, each with a small gap bar (ticks at 400, 800, 1200, 1600).
- L1: `8 − 3 = 5 m/s`; `5 × 300 = 1500 m`. Numbers: 8, 3, 5, 300, 1500.
- L2: ticks 400 ✓ 800 ✓ 1200 ✓ 1600 ✗; badge `3 passes`. Numbers: 400, 800, 1200, 1600, 3.
- L3: `3 × 300 = 900 m`; 400 ✓ 800 ✓; badge `2 passes`. Numbers: 8, 5, 3, 300, 900, 400, 800, 2.
- L4: `2 × 300 = 600 m`; 400 ✓ only; badge `1 pass`. Numbers: 5, 3, 2, 300, 600, 400, 1.
- L5: `3 + 2 + 1` (no "="). Numbers: 3, 2, 1.
- L6: `= 6`, green badge "6 passes", chime at line end. Numbers: 6.

### recap (3 lines, chapter "Recap")
- L1: card "1 pass for every WHOLE lap the faster runner gains". Numbers: (none spoken except "once" → show "1 pass" or
  write "one pass"; prefer the words "one pass").
- L2: card "Split into pairs → gain = speed difference × time → count whole laps (round down)". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the finish line!" />`.

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Who Laps Whom?"**. Figure: the track, big, three colored runner dots with speed tags
4, 5, 8 m/s, "360 m" label and a "340 s" stopwatch. No answer, no choice row, no pass count.

## Title + thumb options (picked #1)
1. `3 Runners, One Track: How Many Passes? | AMC 8 Rate Problem` (59) — thumb "Who Laps Whom?"  ← picked
2. `Speeds 4, 5, 8 on One Track: How Many Passes? | AMC 8 Rates` (59) — thumb "Lapped Again?"
3. `Who Passes Whom? 3 Runners, 340 s | AMC 8 Rate Problem` (54) — thumb "Count Every Lap!"
4. `4, 5 and 8 m/s Around 360 m: Count the Passes | AMC 8 Rates` (59) — thumb "Who Gets Lapped?"
5. `Lapped in 340 Seconds: How Many Passes? | AMC 8 Rate Problem` (60) — thumb "Fast vs Slow?"
#1 beats #2: "Runners" + "Track" are the words a parent searches ("AMC 8 runners on a track problem"); #2 leads with bare numbers.
Query tests: "AMC 8 runners circular track passes", "how many times do runners pass each other" → title + description line 1.

## Note
Related (not a twin): `2026-11-29-loop-turnaround-runners` (c2-159, runners turn around on meeting) and
`2026-11-29-two-lifts-pass`. Different problems; keep the visuals distinct (that one is head-on meetings).
