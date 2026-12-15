# Build brief: 2026-12-14-hands-55-twice

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-152` (difficulty 5). Answer **20** (second
choice, B, index 1). Variant (5:00–6:00, 44° twice) answer **16**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-29-clock-right-angles`** (same clock / relative-gain topic, different problem). Keep the visuals
different: that one used a degree-gain counter and pairs of right angles around catch-ups. Here use the **gap wedge**
(a shaded sector between the hands, labelled by its size) and a **"race track" strip** (see sol2). Also related:
`2026-11-17-clock-hands-angle` (7:00/8:00). Space publishing apart from both.

Bank prompt (verbatim on the question card): "Between 7:00 and 8:00, the hands of a clock form a \(55^\circ\) angle
exactly twice. How many minutes pass between these two times?"
Choices (in this order): A 10, B 20, C 22, D 30, E 40.

Hook pattern: **real-world setup** (one story line with Hiro, then the question). No size claim, no method named, no
choice ruled out.

## Clock colours (hard rule)
MINUTE hand green `#0cc281` (long, thinner), HOUR hand violet `#7b61ff` (short, thicker). 12 hour marks + 60 minute ticks,
numerals 1–12 at ≥ 48 px. Clock radius ~300 px. The clockwise gap from the minute hand to the hour hand is a pale violet
sector (the "gap wedge") with its degree label outside the rim.

## Global rules
- **Before sol1-second L5 never show 20**, a ✓ on the 20 chip, "110", or any clock with hands at the 55° moments.
  Pre-pause scenes (intro, question, asked, try1) show the clock at **7:00 only** (minute hand on 12, hour hand on 7).
  A clock showing ~7:28 and ~7:48 would let a kid read off the answer, so the hands only move from 7:00 in sol1-first.
- Pre-pause: no "5½", no "210", no "150", no wedge labels other than the abstract "55°" badge. No lengths exist in this
  figure, so there is no off-scale ruler issue; the only leak risk is the clock time itself (above).
- When the hands are animated (sol1), the minute hand moves 6°/min and the hour hand 0.5°/min **together** from the
  same minute value m (never move one alone). Minute readout ticks in whole minutes only up to 28, then shows
  "28 2/11"; never let a readout show 20 or a "time between" counter before sol1-second L5.
- Never show 16, "88", "176" or variant times before variant-answer. Variant/try2 cards show only the variant question.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`);
  mixed numbers as `28\dfrac{2}{11}`, `5\dfrac{1}{2}`. Never chain equations: one `=` step per row.
- Answer reveals (sol1-second L5, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the clock at 7:00, big, left-centre. A small story tag "Hiro's clock" above it. To its right: a "55°" badge with
a tiny wedge icon and "× 2" ("twice"), and a "? min" chip between two blank time tags `7:??` and `7:??` joined by a
double arrow. Numbers: 7, 8 (as a "7:00 → 8:00" strip under the clock), 55, 2.

### question, 5 lines — full question card + choice row by ~8 s
- L1 ("Hi, I'm Vantee."): clock shrinks to the left (radius ~220); the full prompt card AND the choice row
  (A 10 · B 20 · C 22 · D 30 · E 40) appear together on this line, so both are up by ~5–8 s.
- L2: highlight "Between 7:00 and 8:00". L3: highlight "55° angle" and "exactly twice".
- L4: highlight "How many minutes pass between". L5: each choice chip pulses as it is said.

### asked, 2 lines
Right panel "What we know".
- L1: row "angle = the smaller opening between the hands": on the 7:00 clock, briefly shade the 150° smaller opening
  (no label — 150 is said only in sol1). No numbers.
- L2: row "find: minutes from 1st 55° moment → 2nd". Two blank time tags `1st ?` and `2nd ?` with a bracket "minutes?".
  Number: 55.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-speeds (chapter "Solution 1: find both times"), 4 lines
Clock left (7:00), rows right.
- L1: two speed labels (empty) next to each hand colour. No numbers.
- L2: green row `360° ÷ 60 = 6° per minute`. Numbers: 360, 60, 6.
- L3: violet row `30° ÷ 60 = \dfrac{1}{2}° per minute`. Numbers: 30, 60, 1/2.
- L4: row `6 − \dfrac{1}{2} = 5\dfrac{1}{2}`, then a pill "minute hand gains 5½° each minute" (keep this pill pinned
  top-right for the rest of the solutions). Numbers: 6, 1/2, 5½.

### sol1-first, 6 lines
- L1: clock at 7:00; pulse the 12 (green hand) and the 7 (violet hand). Numbers: 7, 12.
- L2: the gap wedge sweeps clockwise from 12 to 7, counting 7 hour marks (1..7 tick in), label `210°`; row
  `7 × 30 = 210`. Numbers: 7, 30, 210.
- L3: the smaller 150° opening (counter-clockwise side) flashes grey with label `150°` and "we see"; then an arrow along
  the clockwise wedge "minute hand chases this way". Numbers: 150.
- L4: row `210 − 55 = 155`. Animate the hands together (from m = 0) until the gap wedge reads `55°` — the clock now shows
  7:28 2/11 (this is after the pause, fine). Numbers: 210, 55, 155.
- L5: row `155 ÷ 5\dfrac{1}{2}`, then on the next row `= 310 ÷ 11` with "×2 both" arrows. Numbers: 155, 5½, 310, 11.
- L6: row `310 ÷ 11 = 28\dfrac{2}{11}` and a time tag `7:28 + \dfrac{2}{11} min` → label it "1st moment". Numbers: 28, 2/11, 7, 28.

### sol1-second, 5 lines
- L1: hands continue (together) past the meeting point; the wedge now opens on the other side, minute hand ahead,
  label `55°` "ahead". Numbers: 55.
- L2: row `210 + 55 = 265`. Numbers: 210, 55, 265.
- L3: row `265 ÷ 5\dfrac{1}{2} = 530 ÷ 11` (one `=`), then `530 ÷ 11 = 48\dfrac{2}{11}`; time tag "2nd moment". Numbers: 530, 11, 48, 2/11.
- L4: both tags side by side under "before 8:00 ✓"; row `48\dfrac{2}{11} − 28\dfrac{2}{11}` with the two `\dfrac{2}{11}`
  struck through together (cancel). No result yet. Numbers: 8 (and the already-shown 48, 28, 2/11).
- L5: `= 20` in green, big; the B 20 chip turns green with ✓ (strong motion beat). Chime at line end. Numbers: 20.

### sol2 (chapter "Solution 2: just the gain"), 6 lines
New visual (keep it different from the near-twin): a horizontal **race strip** = the minute hand's position relative to
the hour hand, from "−55° behind" on the left through "0 (together)" to "+55° ahead" on the right; a green runner dot.
- L1: strip appears empty; clock fades to a small inset. No numbers.
- L2: runner at `−55°` ("1st moment, behind"), then a second ghost runner at `+55°` ("2nd moment, ahead"). Numbers: 55.
- L3: runner slides from −55 to +55; bracket under it `55 + 55 = 110`. Numbers: 55, 110.
- L4: row `110 ÷ 5\dfrac{1}{2} = 20` and a "Same answer!" pill. Numbers: 110, 5½, 20.
- L5: the "7:00" on the inset fades/gets a small grey cross-out note "never used"; a note "both moments inside the hour ✓".
  Numbers: 7.
- L6: "When to use it" pill: "time BETWEEN two moments, not the moments themselves". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its choice letter + value; the voiced card full opacity, others dimmed.
- L1–L2 (A 10): row `55 ÷ 5\dfrac{1}{2} = 10`; the race strip with only the −55 → 0 half lit. L2: whole strip lit,
  `−55 → +55 = 110°`, strike the `= 10` row. Numbers L1: 10, 55, 5½. L2: 55, 110, 55.
- L3–L4 (C 22): row `110 ÷ 5 = 22` with "5½ → 5?" in red. L4: row `\dfrac{1}{2} × 20 = 10°` "lost" (it's a true
  equation, don't strike it; strike the `110 ÷ 5` row instead). Numbers L3: 22, 5½, 5, 110. L4: 1/2, 20, 10.
- L5–L6 (E 40): row `2 × 110 = 220`, then `220 ÷ 5\dfrac{1}{2} = 40`. L6: note "110 already = 55 + 55", strike the
  `2 × 110` row. Numbers L5: 40, 110, 220. L6: 110.
- L7 (D 30): row `30 × 5\dfrac{1}{2} = 165` and `165 > 110` → "too long". Numbers: 30, 165.

### variant (chapter "Your turn: five o'clock"), 2 lines
A clock at **5:00 only** (minute on 12, hour on 5) + "44°" badge "× 2", "5:00 → 6:00". L2: "? min" chip. Numbers: 5, 6, 44.
No choices, no hints, no wedge sizes.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Five o'clock: the answer"), 5 lines
- L1: race strip `−44° → +44°`, row `44 + 44 = 88`. Numbers: 44, 88.
- L2: row `88 ÷ 5\dfrac{1}{2}`, next row `= 176 ÷ 11` ("×2 both"). Numbers: 88, 5½, 176, 11.
- L3: lead-in, no result shown yet.
- L4: `= 16` green, "16 minutes" badge; chime at line end. Numbers: 16.
- L5: the 5:00 clock animates (hands together) to ≈ 5:19 and ≈ 5:35, tags "≈ 5:19", "≈ 5:35", "inside 5:00–6:00 ✓".
  Numbers: 19, 35, 5.

### recap (chapter "Recap"), 3 lines
- L1: card "Minute hand gains 5½° every minute". Numbers: 5½.
- L2: card "θ behind → θ ahead: gain 2θ. Then ÷ 5½" (with the race strip mini). Numbers: 5½.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy chasing!" />`.

## Title + thumb pairs (pick: #1)
1. `55° Twice Between 7 and 8: How Long? | AMC 8 Clock Angles` (57) · thumb **"Minutes Apart?"**
2. `Hands Hit 55° Twice: How Many Minutes? | AMC 8 Clock Angles` (59) · thumb "Race the Hour Hand"
3. `Hiro's Clock Hits 55° Twice: How Long? | AMC 8 Clock Angles` (59) · thumb "Two Times. Gap?"
4. `7 to 8 O'Clock, 55° Twice: Time Between? | AMC 8 Clock Angles` (61, too long) · thumb "Chase the Hand!"
5. `Clock Hands at 55°, Twice: Minutes Between? | AMC 8 Clock Angles` (64, too long) · thumb "When Again?"
#1 wins: the two problem numbers (55°, 7 and 8) lead, it fits 60, and "Minutes Apart?" shares no word with it; #2 repeats
"minutes" with the most natural thumb.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Minutes Apart?"**. Figure: the clock big, hands at **7:00** (green minute on 12,
violet hour on 7), plus two pale "ghost" 55° wedges as icons beside it (not on the clock, no times). Never 20, no choice
row, no 110, no clock showing 7:28 / 7:48.
