# Build brief: 2026-11-29-two-lifts-pass

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-153` (difficulty 5, concept rates_and_speed).
Answer **7** (choice C, index 2). Variant (shaft 0–50, speeds 2 and 3, first 90 s) answer **4**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and `captions` overrides the lines where "zero" must show as 0.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Near-twin: `2026-11-18-pool-swimmers-meet` (same loop/unfold trick, swimmers from opposite ends, both kinds of meeting).
This one differs: same start, only opposite-direction meetings, the twin is drawn as a mirror on a stadium loop. Don't reuse
that video's visuals 1:1.

Bank prompt (verbatim on the question card): "A shaft has two lifts that move between floor \(0\) and floor \(60\), never
stopping and turning around at once at the top and the bottom. Lift A moves \(4\) floors per second and lift B moves \(5\)
floors per second. Both start at floor \(0\) at the same moment and go up. How many times in the first \(100\) seconds are
the two lifts at the same floor while moving in opposite directions?"
Choices (in this order): (A) 5, (B) 6, (C) 7, (D) 8, (E) 9.

Hook pattern: **real-world setup** ("Two lifts zip up and down one shaft, nonstop. How often do they pass each other?").
Not trap-first on purpose: the tempting trap 8 sits next to the answer 7. No size claim, no method named.

## TTS notes
- "Lift A" / "lift B": if `--check` hears "a lift" or "lift be", reword minimally ("lift A," with a comma, or "the A lift")
  and list the change. No line starts with a bare letter.
- "choice C, seven" (sol1-count L6), "Choice D, eight" etc. must keep the letter audible.
- "one hundred twenty", "one thousand eighty", "seven and a half", "four and a half" must be read in full.

## Global rules
- **Full question card AND the answer-choice row (A–E: 5, 6, 7, 8, 9) on screen by ~8 s**: put both up at the start of the
  question scene (the intro is ~5 s), not when the choices are read in question L5.
- Never show 7 as an answer, a ✓, crossing numbers 1–7, the zigzag graph, the loop or "7 ½" before sol1-count L5. The
  crossing badges appear one per spoken number in sol1-count L4 (1…6) and the 7th badge + ✓ on choice C on L5 ("Seven!").
- Pre-pause scenes (intro, question, asked, try1) show only the shaft figure, the prompt card and the choice row. No graph,
  no times 12/15/24/30, no 9 or 120, no true-speed simulation of the ride (a viewer could count passes off it).
- Never show the variant's answer 4, its "450", "4 ½" or "100-floor loop" before variant-answer. variant + try2 show only the
  variant shaft card (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears. Axis labels appear only
  when said (time axis: 0 and 100 in sol1-graph L1, 15 and 30 on L2, 12 on L3 via sol1-count L2; floor axis 0 and 60).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Write fractions with `\dfrac` (`\dfrac{60}{4} = 15`).
- Answer reveals (sol1-count L5, variant-answer L5): chime at the END of the line, the one strong motion beat.
- Colors: lift A = primary `#0cc281`, lift B = secondary `#7b61ff`, B's mirror twin = dashed `#7b61ff` outline (50% fill).
  Trap cards `#ef4343`; correct `#21c45d`.

## Shared figure 1: the shaft (pre-pause, variant, thumb)
A tall rounded shaft rectangle x 860–1060, y 180 (top) to 780 (bottom), light grey. Labels "floor 60" at the top-left
(x ≈ 820, right-aligned) and "floor 0" at the bottom-left. **No floor tick marks or rungs** (countable marks could suggest a
count). Two cars side by side inside the shaft: car A (green, x 880–950) and car B (purple, x 970–1040), each ~60 px tall,
labelled "A" / "B", with an up arrow and a speed tag beside the shaft ("4 floors/s" left side for A, "5 floors/s" right
side for B). A small clock badge "100 s" top-right of the shaft. Off-scale is not a concern here (no length is a ruler); the
pre-pause labels 0, 60, 4, 5, 100 and their sums/differences never give 7 (checked in verify.py).
Variant shaft: same drawing with "floor 50", "2 floors/s", "3 floors/s", clock "90 s".

## Shared figure 2: the zigzag graph (sol1)
Axes: t from x = 200 (t = 0) to x = 1700 (t = 100), 15 px per second; floor from y = 780 (floor 0) to y = 300 (floor 60),
8 px per floor. Point (t, f) → (200 + 15t, 780 − 8f).
- A (green) polyline: (0,0) (15,60) (30,0) (45,60) (60,0) (75,60) (90,0) (100,40).
- B (purple) polyline: (0,0) (12,60) (24,0) (36,60) (48,0) (60,60) (72,0) (84,60) (96,0) (100,20).
- The 7 crossings, all opposite directions (verify.py prints them), evenly spaced 200 px apart in x:
  1 (13⅓, 53⅓) → (400, 353) · 2 (26⅔, 13⅓) → (600, 673) · 3 (40, 40) → (800, 460) · 4 (53⅓, 26⅔) → (1000, 567) ·
  5 (66⅔, 26⅔) → (1200, 567) · 6 (80, 40) → (1400, 460) · 7 (93⅓, 13⅓) → (1600, 673).
- Next crossing (106⅔, 13⅓) → (1800, 673): only as a faint dashed ghost past the 100 line, sol1-count L6.
- Note: at t = 60 A is at floor 0 while B is at floor 60 (vertices line up vertically, not a crossing). Don't mark it.

## Shared figure 3: the stadium loop (sol2, variant-answer)
A vertical stadium track: right straight x = 1080 and left straight x = 840, both from y = 760 (floor 0) to y = 280
(floor 60), joined by semicircle caps (radius 120) top and bottom. Right side = "going up" (arrow up, label "up"), left side
= "going down" (arrow down). A point's height = its floor, so a floor going up and the same floor going down sit at the same
height, mirrored across the track's centre line x = 960. Lap length label "120 floors around" (sol2 L2).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the shaft figure, big, centered. Cars do a short stylised bob (each rises partway and drops back, ≤ 2 cycles, not
their true speeds), then settle at floor 0 by the end of the line. A small "pass?" ↕ icon where the cars would meet.
Numbers on screen: 0, 60 only (speed tags and clock come in with the question card).

### question, 6 lines
Shaft shrinks to the left third (scale 0.75, centre x ≈ 380). Prompt card (right two thirds) + choice row (A 5, B 6, C 7,
D 8, E 9) appear at the START of the scene (see global rule: by ~8 s).
- L1: highlight "between floor 0 and floor 60" and "turning around at once"; small turn-around arrows at the shaft's top and
  bottom. Numbers: 0, 60.
- L2: speed tags "4 floors/s" (A), "5 floors/s" (B) pop beside the cars. Numbers: 4, 5.
- L3: both cars glow at floor 0 with up arrows. Numbers: 0.
- L4: clock badge "100 s"; highlight "same floor" and "opposite directions" in the prompt. Numbers: 100.
- L5: each choice chip pulses as it's said. Numbers: 5, 6, 7, 8, 9.
- L6 ("Hi, I'm Vantee."): no new visual.

### asked, 2 lines
"What counts" panel: L1 a mini pictogram: one car ↑ and one car ↓ at the same level → green "counts"; no other numbers.
L2: a time bar "0 → 100 s". Numbers: 0, 100.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-graph (chapter "Solution 1: draw the rides"), 4 lines
- L1: axes of figure 2 draw in; time labels 0 and 100, floor labels 0 and 60. Numbers: 0, 100.
- L2: row `\dfrac{60}{4} = 15`; A's green zigzag draws from (0,0) to (15,60) to (30,0), then continues to t = 100 (fast).
  Tick labels 15 and 30. Numbers: 60, 4, 15, 30.
- L3: row `\dfrac{60}{5} = 12`; B's purple zigzag draws in full. Numbers: 60, 5, 12.
- L4: a pulse along both lines; a "same floor = lines cross" tag. No new numbers.

### sol1-count, 6 lines
- L1: a ring at the origin (0,0) with two up arrows and a grey "same direction ✗" tag. Numbers: 0.
- L2: tick 12 at B's first peak (x = 380); B's arrow turns down, A's arrow still up; crossing 1 at (400, 353) gets a ring.
  Numbers: 12.
- L3: at crossing 1 small ↑ (green) / ↓ (purple) arrows. No new numbers.
- L4: numbered badges 1, 2, 3, 4, 5, 6 pop at crossings 1–6 (positions above), one per spoken number.
- L5 ("Seven!"): badge 7 at (1600, 673) pops, choice C turns green with ✓ (strong beat, chime at line end). Numbers: 7.
- L6: dashed extension past the 100 line to t ≈ 110 with the ghost crossing at (1800, 673) greyed and tagged
  "after 100 s"; reveal pill "Answer: C, 7". Numbers: 100, 7.

### sol2 (chapter "Solution 2: unfold the ride"), 10 lines
- L1: the shaft (figure 1, small) "unfolds": its up trip slides right, its down trip slides left, and they join into the
  stadium loop (figure 3). No numbers.
- L2: label the right side "60 up", left side "60 down", and the row `60 + 60 = 120` → "120 floors around". Numbers: 60, 120.
- L3: green dot (A) and purple dot (B) run laps around the loop in the same direction (counter-clockwise: up the right side).
  No numbers.
- L4: on the right side at floor 40 a marker "40" (loop position 40); on the left side at the same height a marker "80".
  A horizontal dashed line joins them: "same floor". Numbers: 40, 80.
- L5: B's dot flips across the centre line x = 960 into a dashed purple twin that moves clockwise (always at B's height).
  No numbers.
- L6: when the green dot and the twin coincide, flash both real cars in a mini shaft: same floor, ↑ and ↓. No numbers.
- L7: from the bottom start, arrows show A going one way and the twin the other way; their two arcs together make one full
  lap at the first meeting. No numbers.
- L8: rows `4 + 5 = 9` floors per second, `9 × 100 = 900` floors. Numbers: 4, 5, 9, 100, 900.
- L9: row `\dfrac{900}{120} = 7\tfrac{1}{2}`; seven full-lap rings fill in one by one plus a half-filled ring; "7 meetings"
  in green. Numbers: 900, 120, 7 ½, 7.
- L10: "When to use it" pill: "the ride is too long to draw". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1–L3 (D, 8): L1 card "D 8" + the origin ring from sol1 with "+ start?" (L1 says only "eight", so no `7 + 1` row).
  Numbers: 8. L2: two up arrows at floor 0, "same direction ✗".
  Numbers: 0. L3: `7\tfrac{1}{2} → 8?` struck red, "half a lap isn't a meeting". Numbers: 8, 7 ½.
- L4–L5 (E, 9): L4 `4 + 5 = 9` labelled "floors per second (a speed)". Numbers: 9, 4, 5. L5 `9 × 120 = 1080 > 900`.
  Numbers: 9, 1080, 900.
- L6 (B, 6): the 7 badges on a line with 6 gap brackets between them; "6 gaps, 7 crossings". Numbers: 6, 7.
- L7 (A, 5): `5 × 120 = 600` and a bar showing 600 of 900 filled. Numbers: 5, 600, 900. (L7 says "five laps", the row
  shows the × 120 that turns laps into floors.)
All trap numbers are checked in verify.py.

### variant (chapter "Your turn: a new shaft"), 2 lines
Variant shaft (figure 1 with 50 / 2 / 3 / 90 s) centered. L1: "floor 0", "floor 50", speed tags 2 and 3. Numbers: 0, 50, 2, 3.
L2: up arrows at floor 0, clock "90 s", "How many passes?". Numbers: 0, 90. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New shaft: the answer"), 5 lines
- L1: shaft unfolds into the stadium loop; row `50 + 50 = 100`. Numbers: 50, 100.
- L2: green dot (slow lift) and dashed twin (fast lift); row `2 + 3 = 5` floors per second. Numbers: 2, 3, 5.
- L3: row `5 × 90 = 450`. Numbers: 5, 90, 450.
- L4: row `\dfrac{450}{100} = 4\tfrac{1}{2}`; four full rings + a half ring. Numbers: 450, 100, 4 ½.
- L5 ("Four times!"): green "4 passes" badge (chime at line end). Numbers: 4.
(Meetings at 20, 40, 60, 80 s; none at a turn: verify.py.)

### recap (chapter "Recap"), 3 lines
- L1: card "Unfold a back-and-forth ride into a loop twice as long as the trip" with a mini shaft → loop icon. No numbers.
- L2: card "Start together at the bottom → they pass each time their distances add up to one more lap". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you on the next floor!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Up, Down… Cross?"** (no word shared with the title). Figure: the shaft, big,
car A (green) mid-height with ↑ and "4", car B (purple) higher with ↓ and "5", a "?" between them. Never 7, no graph, no
loop, no choice row.

## Title + thumb options (picked: 1)
1. "How Often Do Two Elevators Pass? | AMC 8 Rate Problem" (53; "Elevators" for US search, the video says "lifts") + "Up, Down… Cross?"
2. "Two Lifts, One Shaft: How Often Do They Pass? | AMC 8 Rates" (59) + "Who Crosses When?"
3. "Two Lifts, 100 Seconds: How Many Passes? | AMC 8 Rates" (54) + "Up and Down Forever"
4. "4 vs 5 Floors a Second: Count the Passes | AMC 8 Rates" (54) + "Two Lifts, One Shaft"
5. "Lifts Going Up and Down: When Do They Meet? | AMC 8" (51) + "Count the Crossings"
Why 1 beats 2: the hook reads whole in 28 chars on a phone, and it keeps the full "Rate Problem" search words.
Query test: "AMC 8 rate problem" (title), "two elevators meet how many times" / "AMC 8 elevator problem" (description line 3 says
"elevators (lifts)").

## meta.json
Written to `videos/2026-11-29-two-lifts-pass/meta.json`. The builder appends the chapter lines from tts.py and
"Sound effects: Freesound (CC0)." to the description.
