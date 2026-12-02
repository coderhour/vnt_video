# Build brief: 2026-12-01-both-lights-green

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-384` (difficulty 5). Answer **100**
(choice C, index 2). Variant (lights 20/5/15 and 15/5/10, first six minutes) answer **90**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with caption overrides ("Light 1", "0"). Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Light 1 is green for \(25\) seconds, yellow for \(5\) seconds and red for
\(30\) seconds, over and over. Light 2 is green for \(20\) seconds, yellow for \(5\) seconds and red for \(25\) seconds,
over and over. Both turn green at time \(0\). In the first \(10\) minutes, for how many seconds are both lights green?"
Choices (in this order, lettered A–E): 50, 80, 100, 120, 200.

Hook pattern: **real-world setup + guess prompt** ("Odette watches two traffic lights turn green together. Guess: how long
are both green?"). No size claim, no method named, no choice ruled out.

## Global rules
- Never show 100, a ✓ on the C chip, "× 2 = 100", or the total "50 per repeat" before sol1-windows L6 / sol1-answer L2.
  The answer 100 appears first on sol1-answer L2 (its own line). sol1-answer L1 shows `2 repeats` only, no product result.
- Before the pause (intro, question, asked, try1): no shared timeline, no overlap shading, no 300 / LCM / "5 minutes".
- Never show the variant's answer 90, its overlaps (15, 5, 0, 10), "30 per repeat" or "3 repeats" before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `1/2` or `\dfrac` if a fraction ever appears
  (none planned), never `\tfrac`. Never chain false equations (`20+10+0+5+15 = 50`, then separately `50 × 2 = 100`).
- Answer reveals (sol1-answer L2, variant-answer L6): chime at the END of the line.
- Colors: light green `#21c45d` for green phases, amber `#f5b300` for yellow, `#ef4343` for red phases; overlap shading
  in primary `#0cc281` (darker band) or a bright outline so it reads as "both". Trap cards use `#ef4343` borders.
  Light 1 accent = secondary `#7b61ff` label chip, Light 2 accent = teal `#0cc281` label chip.

## Shared visuals
**Traffic-light icons**: two small vertical 3-lamp lights (rounded dark casing, ~90×220 px), labelled "Light 1" / "Light 2".
The lit lamp can be animated.

**Cycle bars (pre-pause, OFF-SCALE)**: each light has ONE loop bar under it, both bars **900 px wide regardless of loop
length** (so they are NOT on a shared time scale), placed side by side vertically SEPARATE (Light 1 bar at y ≈ 470,
Light 2 bar at y ≈ 650, both x 520–1420), segments labelled 25 / 5 / 30 and 20 / 5 / 25 (seconds). Do NOT align them as
a timeline or shade any overlap before the pause. (verify.py: green widths 375 px vs 360 px; they must not be read as one
time axis.)

**Timeline strips (post-pause, to scale)**: two horizontal strips, 0 → 300 s over x 160 → 1760 (5.333 px/s), Light 1 strip
y 380–440, Light 2 strip y 500–560; tick labels every 50 s under Light 2 (0, 50, …, 300) and every 60 s above Light 1
(0, 60, …, 300). Only green phases drawn solid; yellow/red as pale tints. Overlap columns get a vertical `#0cc281` band
spanning both strips with the seconds count above.
Green windows: Light 1 [0,25] [60,85] [120,145] [180,205] [240,265]; Light 2 [0,20] [50,70] [100,120] [150,170] [200,220] [250,270].
Overlaps: [0,20]=20, [60,70]=10, touch at 120 = 0, [200,205]=5, [250,265]=15.

**Minute dial / bar (sol2)**: one 60-second bar of Light 1 (x 260–1660, 23.33 px/s), green 0–25, yellow 25–30, red 30–60,
then a ghost of the NEXT minute's green (60–85) faded beyond x 1660 (extend to x ≈ 1840, it's the spill target; clip at 1880).
Light 2's green = a 20-second bar (467 px) that slides between dock positions (step dot to dot, never smooth-tween through
non-starts): starts 0, 10, 20, 30, 40, 50.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two traffic-light icons big at center, both lit green, a small "t = 0" chip. A "Guess!" pill fades in on
"Guess". Numbers on screen: none beyond what's said (no 2 → the "two lights" are the icons). No choices yet.

### question, 5 lines
On L1 ("Hi, I'm Vantee.") the icons shrink to the left (x ≈ 200) and the FULL prompt card + the choice row (A 50, B 80,
C 100, D 120, E 200) appear together, so both are on screen by ~5 s (must be by ~8 s).
- L2: highlight Light 1's sentence; its off-scale cycle bar (see above) draws in: 25 / 5 / 30.
- L3: highlight Light 2's sentence; its bar draws in: 20 / 5 / 25.
- L4: highlight "Both turn green at time 0" and "first 10 minutes". Numbers: 0, 10.
- L5: choice chips pulse one by one as said: 50, 80, 100, 120, 200.

### asked, 2 lines
"What we know" panel.
- L1: rows `Light 1 loop: 25 + 5 + 30 = 60 s` and `Light 2 loop: 20 + 5 + 25 = 50 s`. (25, 5, 30, 20 are on screen from
  the bars, OK.) Numbers: 60, 50.
- L2: rows `10 minutes = 600 s` and goal pill "seconds when BOTH are green". Numbers: 10, 600.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible, calm.

### sol1-repeat (chapter "Solution 1: find the repeat"), 4 lines
- L1: the two icons with "every 60 s" / "every 50 s" tags. Numbers: 60, 50.
- L2: a row "restart together = LCM(60, 50)". Numbers: 60, 50.
- L3: multiples of 60 step in as chips: 60, 120, 180, 240, 300; each gets a "÷ 50?" check: red ✗ on the first four,
  green ✓ on 300 (it's the strong beat of this scene). Numbers: 60, 120, 180, 240, 300, 50.
- L4: row `LCM = 300 s = 5 minutes`, with a loop arrow "starts over". Numbers: 300, 5.

### sol1-windows, 6 lines
Timeline strips (to scale, 0–300).
- L1: strips draw in; Light 1's green windows fill left to right; label the first two: 0–25, 60–85. Numbers: 5 (title
  "5 minutes"), 0, 25, 60, 85.
- L2: Light 2's green windows fill; label 0–20, 50–70, 100–120. Numbers: 0, 20, 50, 70, 100, 120.
- L3: overlap band [0,20] lights up, label "20". Numbers: 0, 20.
- L4: band [60,70] label "10"; then zoom-ring at x(120): Light 2's green ends exactly where Light 1's begins, label "0".
  Numbers: 60, 70, 10, 120, 0.
- L5: bands [200,205] "5" and [250,265] "15". Numbers: 200, 205, 5, 250, 265, 15.
- L6: the five labels fly down into the row `20 + 10 + 0 + 5 + 15 = 50` and a tag "per 5 minutes". Numbers: 20, 10, 0, 5,
  15, 50, 5.

### sol1-answer, 2 lines
- L1: a 600-s axis made of two copies of the 300-s strip side by side (shrink to fit), brace "2 repeats" under them.
  Numbers: 10 (as "10 min" on the axis end), 2. No product shown yet.
- L2: row `50 × 2 = 100` and big "100 seconds"; the C chip (100) turns green with ✓. Strong motion beat; chime at line end.
  Numbers: 100 (50 and 2 already on screen).

### sol2 (chapter "Solution 2: slide the green bar"), 8 lines
- L1: Light 2 green starts on a small timeline: 0, 50, 100, 150, 200, 250 as tick marks with "every 50 s". Numbers: 50.
- L2: under the tick 50: "Light 1: 50 s into its loop"; under 100: "40 s in". Numbers: 50, 100, 40. (60 is not spoken on this
  line, so no `100 − 60` row.)
- L3: under 150, 200, 250: "30", "20", "10"; an arrow chain 50 → 40 → 30 → 20 → 10 with "−10 each time". Numbers: 30, 20,
  10.
- L4: the minute bar of Light 1 (see Shared visuals), green 0–25 labelled. Numbers: 0, 25 (and "1 minute" title).
- L5: Light 2's 20-s green bar docks at 0, then steps to 10, 20, 30, 40, 50 (one step per spoken number, ghosts left
  behind, docks labelled). Numbers: 20, 0, 10, 20, 30, 40, 50.
- L6: per dock, the overlap with Light 1's green (incl. the ghost next-minute green 60–85) highlights and labels:
  20, 15, 5, 0, 0, 10. The dock at 50 [50,70] overlaps the ghost green [60,70]: pulse it on "spills into the next green!".
- L7: row `20 + 15 + 5 + 0 + 0 + 10 = 50` then a separate row `50 × 2 = 100`. Numbers: 50, 100.
- L8: "When to use it" pill: "the starts make a neat list (10 s apart here)". Numbers: 10.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (A, 50): card "50 = one 5-minute repeat"; a 0–600 axis with only the first half shaded, second half outlined
  "10 minutes!". Numbers: 50, 5, 10.
- L2–L3 (E, 200): row `20 × 10 = 200` with tag "restart every minute?" (strike the row after L3). L3: Light 2 strip near
  t = 60: marker at 60 shows Light 2 already 10 s into its green (bracket 50–60 = 10 s). Numbers L2: 200, 20, 10.
  L3: 50, 60, 10.
- L4–L5 (D, 120): row `20 × 6 = 120` with tag "restart together every 100 s?" (strike after L5). L5: Light 1 minute bar
  with a marker at 40 in the red part, label "t = 100 → 40 s in: red". Numbers L4: 120, 100, 20, 6. L5: 100, 40.
- L6–L7 (B, 80): row `40 × 2 = 80` with tag "missed 60 to 70" (strike after L7). L7: the 300-s strip zoomed on 50–85:
  Light 2's green [50,70] crosses the minute mark (dashed line at 60) into Light 1's next green; the [60,70] band glows.
  Numbers L6: 80, 60, 70, 40, 2. L7: none new.

### variant (chapter "Your turn: two new lights"), 3 lines
Two new traffic-light icons with off-scale cycle bars (same 900-px rule): 20 / 5 / 15 and 15 / 5 / 10.
- L1: first bar. Numbers: 20, 5, 15. L2: second bar + "both green at 0". Numbers: 15, 5, 10, 0.
- L3: question chip "first 6 minutes: both green for how many seconds?". Numbers: 6. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two new lights: the answer"), 6 lines
- L1: rows `loops: 40 s and 30 s`, `LCM(40, 30) = 120 s`. Numbers: 40, 30, 120.
- L2: second light's green starts as ticks 0, 30, 60, 90. Numbers: 0, 30, 60, 90.
- L3: a 40-s bar of the first light (green 0–20, yellow 20–25, red 25–40, ghost next green 40–60); dock positions
  0, 30, 20, 10 labelled. Numbers: 40, 0, 30, 20, 10.
- L4: a 15-s green bar steps through the docks; overlaps 15, 5 (spill into the ghost green), 0, 10; row
  `15 + 5 + 0 + 10 = 30` with tag "per 2 minutes". Numbers: 15, 5, 0, 10, 30, 2.
- L5: brace "3 repeats" under a 6-minute axis (no product yet). Numbers: 6, 3.
- L6: row `30 × 3 = 90` and green badge "90 seconds" (chime at line end). Numbers: 90.

### recap (chapter "Recap"), 2 lines
- L1: three step cards: "1. When does the pattern repeat? (LCM)" → "2. Count the overlap in one repeat" → "3. Multiply".
  No numbers beyond the step indices.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Catch you on the green!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Do They Line Up?"**. Figure: the two traffic-light icons, big, both lit green,
with their (off-scale) cycle bars 25/5/30 and 20/5/25 under them. Never 100, no choice row, no overlap shading.

## Title + thumb-hook candidates
1. "Two Traffic Lights: How Long Both Green? | AMC 8 LCM Problem" (60) + "Do They Line Up?" ← picked
2. "Two Lights, 10 Minutes: When Both Green? | AMC 8 LCM Problem" (60) + "Green at Once?"
3. "Both Lights Green: How Many Seconds? | AMC 8 Number Theory" (58) + "In Sync?"
4. "Green 25 s, Green 20 s: Overlap in 10 Min? | AMC 8 LCM" (54) + "Same Time?"
5. "Traffic Light Loops of 60 and 50 Seconds | AMC 8 LCM Problem" (60) + "Both Go?"
#1 beat #2: "traffic lights" is the search phrase parents/kids type for this classic, and its thumb hook shares no title word.
Query test: "AMC 8 traffic light problem", "two lights both green LCM", "AMC 8 LCM problem" → covered by title + description.

## meta.json
Written at `videos/2026-12-01-both-lights-green/meta.json` (chapters to be added by the builder from tts.py output, plus
"Sound effects: Freesound (CC0)." like recent videos).
