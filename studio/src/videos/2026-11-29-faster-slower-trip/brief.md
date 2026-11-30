# Build brief: 2026-11-29-faster-slower-trip

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-446` (difficulty 5). Answer **300** (choice E,
index 4). Variant (bus: 10 km/h faster → 1 hour sooner, 10 km/h slower → 2 hours later) answer **120 km** (speed 30, 4 hours).
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; `captions` overrides "1.5", "6⅔", "1⅔", "7.5", "clue 1". Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "If a car drove 10 kilometers per hour faster, it would finish a trip 1 hour
sooner. If it drove 10 kilometers per hour slower, it would take 1.5 hours longer. How many kilometers long is the trip?"
Choices (in this order, lettered A–E): 150, 200, 240, 250, 300.

Hook pattern: **real-world setup / claim** ("Dad says ten kilometers an hour faster saves a whole hour. How far is the
trip?"). One line, 14 words. No size claim, no method named, rules out no choice. Not trap-first: the tempting 200
sits next to nothing special, but its story needs both clues, too long for a hook.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: put the whole card + choice row up at question L1
  ("Hi, I'm Vantee."), even though the voice reads it on L3–L5. Highlight each clue as it is read.
- Never show 300, "50 km/h", "6 hours", "60 / 40 km/h", a ✓ on E, or any rectangle with numbers before sol1-solve L6.
  "50" first appears in sol1-solve L4 ("half the speed is 25" is L3). The E chip turns green on sol1-solve L6 only.
- sol1-solve L5 is the lead-in ("fifty times six. So the trip is…"): show `50 × 6 =` with an empty box; the result
  `300` fills in on L6 only.
- Never show the variant's 120, 30 km/h or 4 hours before variant-answer (30 first on L3, 4 hours on L4, 120 on L5).
  The variant and try2 cards show only the variant question (no choices).
- Pre-pause (intro, question, asked, try1): no rectangles, no "area", no "strip", no speed or time values except the
  clue numbers 10, 1, 1.5 and the choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "speed" and "hours" as words in the
  equations (green `#0cc281` for **speed**, purple `#7b61ff` for **hours**), e.g. `speed = 10 × hours − 10`.
  Use `1.5`, not ½-fractions, in rows; `6⅔` / `1⅔` as `\dfrac` mixed numbers or the ⅔ glyph.
- Answer reveals (sol1-solve L6, variant-answer L5): chime at the END of the line, the one strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## Figures and scale (off-scale rule)
- **Before the pause there is no figure with lengths**: intro/question show a stylised road (a gently curving grey ribbon
  from a "Start" flag at left to a "Finish" flag at right, with a car icon at the start) and a "? km" tag over the road.
  The road is NOT a ruler (no ticks, no km marks). Two clue badges near the car: `+10 km/h → 1 h sooner` (green-ish) and
  `−10 km/h → 1.5 h longer` (amber). verify.py notes there is nothing numeric to keep off-scale.
- **The rectangles (after the pause)**: speed = height, hours = width. Before the reveal (sol1-picture … sol1-solve L5)
  draw them **schematic, NOT to the solution's proportions**, so no one can read 50 or 6 off the picture:
  usual rectangle 520 px wide × 300 px tall (top-left at x 260, y 380; bottom-left corner at (260, 680)). The
  "+10" strip is 60 px tall, the "1 h" strip 110 px wide, the "1.5 h" strip 150 px wide (deliberately not 1.5×, not tied to
  the usual width). No axis ticks or numbers on the rectangles, only the labels "speed", "hours", "10", "1 h", "1.5 h".
  After sol1-solve L6 nothing more needs the rectangles.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the road + car + "? km" tag. On "ten kilometers an hour faster saves a whole hour" the car gets a speed-lines
streak and the first clue badge `+10 km/h → 1 h sooner` pops in. A small "Dad" speech-bubble label is optional (an
icon, no face/mascot). Numbers: 10, 1.

### question, 5 lines
Road shrinks to the top (scale 0.6, y ≈ 150); the full prompt card + A–E choice row appear on L1.
- L1 "Hi, I'm Vantee.": card + choices in.
- L2: no new highlight (title "Road trip" tag on the card).
- L3: highlight clue 1 in the prompt; badge `+10 km/h → 1 h sooner` on the road. Numbers: 10, 1.
- L4: highlight clue 2; badge `−10 km/h → 1.5 h longer`. Numbers: 10, 1.5.
- L5: highlight the question sentence; choice chips pulse one by one as read: 150, 200, 240, 250, 300.

### asked, 2 lines
"What we know" panel (right of the card, or replace the card).
- L1: two unknown pills: `usual speed = ?` and `usual hours = ?`. No numbers.
- L2: goal pill `distance = ? km` with the note "same road every time". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choices still visible, calm.

### sol1-picture (chapter "Solution 1: draw each trip as a rectangle"), 3 lines
- L1: row `distance = speed × hours`. Numbers: none.
- L2: the usual rectangle draws in (coords above): left side labelled "speed" (green), bottom labelled "hours"
  (purple), the inside fills pale and reads "distance". No numbers.
- L3: two ghost outlines (the fast and slow rectangles) flash on top of it briefly, each with "same area" tag; then fade
  back to the usual one. Numbers: 3 (the "3 trips" tag). Ghosts schematic: fast = 470 wide × 360 tall shifted up,
  slow = 610 wide × 240 tall (just shape hints; no values).

### sol1-fast, 4 lines
Usual rectangle at (260, 380)–(780, 680). Fast rectangle drawn over it (outline green): x 260→670, y 320→680
(60 px taller, 110 px narrower).
- L1: the fast outline draws in, with "+10" on the new top strip's left edge and "−1 h" under the cut end. Numbers: 10, 1.
- L2: the lost strip (x 670→780, y 380→680) fills red, label "1 h wide × speed tall = speed". Numbers: 1.
- L3: the gained strip (x 260→670, y 320→380) fills green, label "10 tall × (hours − 1) wide". Numbers: 10, 1.
- L4: the two strips slide side by side with an "=" between; row `speed = 10 × (hours − 1) = 10 × hours − 10`
  (the "aha": a small motion beat). Keep this row on screen (move it to a "Clue 1" pill top-right). Numbers: 10.

### sol1-slow, 4 lines
Reset to the usual rectangle. Slow rectangle outline (amber): x 260→930, y 440→680 (60 px shorter, 150 px wider).
- L1: slow outline draws in, "−10" on the removed top strip, "+1.5 h" under the added end. Numbers: 10, 1.5.
- L2: lost strip (x 260→780, y 380→440) fills red, label "10 tall × hours wide = 10 × hours". Numbers: 10.
- L3: gained strip (x 780→930, y 440→680) fills green, label "1.5 h wide × (speed − 10) tall". Numbers: 1.5, 10.
- L4: row `1.5 × (speed − 10) = 1.5 × speed − 15`, then `= 10 × hours`. Move it to a "Clue 2" pill under Clue 1.
  Numbers: 1.5, 15, 10.

### sol1-solve, 6 lines
Rectangles fade; the two clue pills come to center as rows.
- L1: from Clue 1 derive the row `10 × hours = speed + 10` (the `10 × hours` term glows in both pills). Numbers: 10.
- L2: substitute: `1.5 × speed − 15 = speed + 10` (the `10 × hours` in Clue 2 morphs into `speed + 10`). Numbers: 1.5, 15, 10.
- L3: `0.5 × speed − 15 = 10` (one "speed" fades from each side), then `0.5 × speed = 25`. Say "half the speed" on
  screen as `½ × speed` if `0.5` reads oddly. Numbers: 15, 10, 25.
- L4: `speed = 50 km/h` (green box), then `10 × hours = 60` → `hours = 6`. Numbers: 50, 10, 60, 6.
- L5: `distance = 50 × 6 =` and an empty answer box. Numbers: 50, 6.
- L6: box fills `300 km`; the E chip (300) turns green with ✓. Chime at line end. Numbers: 300.

### sol2 (chapter "Solution 2: test the choices"), 7 lines
Choice row across the top; each tested choice gets a two-row "clue 1 / clue 2" checklist under it.
- L1: header "Test the choices: pass BOTH clues". No numbers.
- L2: 200 chip lifts; rows `200 ÷ 40 = 5 h` and `200 ÷ 50 = 4 h`. Numbers: 10, 1, 200, 40, 5, 50, 4.
- L3: "clue 1 ✓" (green); row `200 ÷ 30 = 6⅔ h`. Numbers: 1, 10, 30, 6⅔.
- L4: row `6⅔ − 5 = 1⅔ h ≠ 1.5 h`, "clue 2 ✗" (red), 200 chip greys out with a red ✗. Numbers: 1⅔, 1.5, 200, 2.
- L5: 300 chip lifts; rows `300 ÷ 50 = 6 h`, `300 ÷ 60 = 5 h`, "clue 1 ✓". Numbers: 300, 50, 6, 60, 5, 1.
- L6: row `300 ÷ 40 = 7.5 h`, `7.5 − 6 = 1.5 h`, "clue 2 ✓"; 300 chip green. Numbers: 40, 7.5, 1.5, 2.
- L7: "When to use it" pill: "Choices that divide nicely → test them. Check BOTH clues." No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its choice value; voiced card full opacity, others dimmed.
- L1 (200): card "Passes clue 1, fails clue 2" with mini ✓ / ✗. Numbers: 200.
- L2 (250): row `50 × 5 = 250` with tags under 50 ("usual speed") and 5 ("fast trip's hours"), mismatched pair marked red;
  a small green note `50 goes with 6 h`. (Story worded "that's what you'd get if…": not from bank notes.) Numbers: 250, 50, 5.
- L3 (240): row `40 × 6 = 240`, tags "slow speed" / "usual hours", red mismatch. Numbers: 240, 40, 6.
- L4 (150): row `½ × speed = 25` with "stopped here" flag, then `25 × 6 = 150` red, and a green note `speed = 2 × 25 = 50`.
  Numbers: 150, 25, 6. (The note's 2 and 50 are already-seen numbers; if strict, drop the note.)

### variant (chapter "Your turn: the bus ride"), 2 lines
Bus icon on the same stylised road, "? km" tag.
- L1: badge `+10 km/h → 1 h sooner`. Numbers: 10, 1.
- L2: badge `−10 km/h → 2 h later`; "How long is the ride?". Numbers: 10, 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "The bus ride: the answer"), 5 lines
Small schematic rectangles again (same proportions rule: not to scale, no values on them).
- L1: Clue 1 pill `speed = 10 × hours − 10`. Numbers: 10.
- L2: slow rectangle with gained strip "2 h wide × (speed − 10) tall"; row `2 × (speed − 10) = 2 × speed − 20`. Numbers: 2, 10, 20.
- L3: rows `2 × speed − 20 = 10 × hours = speed + 10` → `speed = 30 km/h`. Numbers: 10, 30.
- L4: `10 × hours = 40` → `hours = 4`; then `distance = 30 × 4 =` with an empty box. Numbers: 10, 40, 4, 30.
- L5: box fills `120 km`, green badge. Chime at line end. Numbers: 120.

### recap (chapter "Recap"), 2 lines
- L1: card: the usual rectangle with a green gained strip and a red lost strip of equal area, text "Same distance =
  same area: the strip you gain matches the strip you lose." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Enjoy the ride!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Road Trip Length?"**. Figure: the stylised road with the car and the two clue
badges `+10 km/h → 1 h sooner`, `−10 km/h → 1.5 h longer`, big. Never 300, no rectangles with values, no choice row.

## Title + thumb options (picked #1)
1. `10 km/h Faster, 1 Hour Sooner: How Far? | AMC 8 Rate Problem` (60) + thumb "Road Trip Length?" ← picked
2. `1 Hour Sooner, 1.5 Hours Later: How Long? | AMC 8 Speed Problem` (63, too long) + "Faster or Slower?"
3. `Faster Saves 1 Hour, Slower Costs 1.5 | AMC 8 Distance Rate Time` (64, too long) + "How Many km?"
4. `How Long Is the Trip? ±10 km/h Clues | AMC 8 Rate Problem` (57) + "Speed Up, Save an Hour?"
5. `Speed Up, Save an Hour: How Far? | AMC 8 Distance Rate Time` (59) + "±10 km/h Clues?"
#1 beat #5: the problem's own numbers (10 km/h, 1 hour) in the first 40 chars, and "Rate Problem" matches the other rate
videos; #5 is vaguer. Query test: "AMC 8 rate problem" (title), "faster slower trip distance" (title + description line
1), "AMC 8 distance rate time" (description line 3).

## meta.json
Written: `videos/2026-11-29-faster-slower-trip/meta.json` (add chapters from tts.py to the description).
