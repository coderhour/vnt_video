# Build brief: 2026-12-01-cars-meet-on-loop

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-448` (difficulty 5). Answer **8** (choice D,
index 3). Variant (10 km loop, 40 and 100 km/h, opposite directions) answer **7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with caption overrides for the halves (4.5, 13.5, …) and 1/10.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two cars start at the same spot on a 12-kilometer loop and drive in opposite
directions, at 45 and 75 kilometers per hour. They keep driving without stopping. At how many different spots on the loop do
they meet?"
Choices (in this order, lettered A–E): 2, 3, 5, 8, 12.

Hook pattern: **guess-first** ("Two cars race opposite ways around one loop, forever. How many meeting spots?").
No size claim, no choice ruled out, no method named. Priya is only in the hook (the bank prompt names nobody); don't draw
her, or draw a small generic watcher icon at the roadside at most.

## Global rules
- **Question card AND the answer-choice row are on screen by ~8 s** (they come in at question L1, "Hi, I'm Vantee.").
- Never show 8 as a result, a ✓ on the 8 chip, the 8 marks, tick marks on the loop, "3 : 5", "3 + 5", "1.5 km" or
  any meeting position before sol1-spots L10 ("Eight!"). Positions 4.5, 9, 13.5… appear only when spoken (sol1-spots L3+).
- Never show the variant's answer 7, "2 : 5" or "2 + 5" before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- **Pre-pause figure is unmarked**: a plain loop, no tick marks, no dashes, no segment pattern on the road (any regular
  pattern could be counted). The only length label is "12 km". Cars are static (or idle-wobble in place) before the pause:
  never animate a meeting before sol1, since the first meeting spot would show the 4.5/12 = 3/8 position.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac`, never `\tfrac`.
  Never a chained false equation: `13.5 − 12 = 1.5` is its own row, not `9 + 4.5 = 13.5 − 12 = 1.5`.
- No "mod", no "≡", no "gcd" on screen. Write "+", "−", "×", "÷", "=" and words.
- Answer reveals (sol1-spots L10, variant-answer L4): chime at the END of the line; the reveal number is its own big beat.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Slow car (45 km/h) = primary `#0cc281`, drives **clockwise**; fast car (75 km/h) = secondary `#7b61ff`, counter-clockwise.
  Keep these colors in every scene (ratio parts 3 = green, 5 = purple).

## Shared visual: the loop
A circle, centre (560, 470), radius 300, road stroke 34 px light grey `#d9dde3` with a thin dark outline. START flag at the
top (angle −90°, i.e. (560, 170)): a small checkered flag + label "start". Positions are measured **clockwise from the
start, in km** (12 km = 360°, so 1 km = 30°). Label "12 km loop" centred inside the circle. Cars = rounded car glyphs
(~60 px) sitting on the road, with an arrow showing their direction and a speed tag ("45 km/h" green, "75 km/h" purple).
Right half of the frame (x 980–1860) holds equation rows / the mark list.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the loop (as above), both cars at the start flag, nose to nose, direction arrows: green clockwise, purple
counter-clockwise. "Guess first!" pill fades in on "Guess". No numbers yet: the "12 km loop" label and the speed tags
fade in during the question scene (label at L2, tags at L3).

### question, 4 lines
Loop shrinks to the left (scale 0.75, centre (420, 500)); the full prompt card appears right at L1 together with the choice
row (A 2, B 3, C 5, D 8, E 12) so both are on screen by ~8 s.
- L2: highlight "same spot", "12-kilometer loop", "opposite directions". Numbers: 12.
- L3: highlight "45 and 75 kilometers per hour" and pulse the two speed tags. Numbers: 45, 75.
- L4: highlight "how many different spots"; the choice chips pulse in order as each value is said. Numbers: 2, 3, 5, 8, 12.

### asked, 2 lines
Right panel "What we know".
- L1: row "They meet again and again" with a ∞ icon; row "Some meetings may land on the same spot". No positions.
- L2: row "Count different SPOTS, not meetings" (SPOTS in green). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-gap (chapter "Solution 1: follow the meetings"), 4 lines
Loop on the left (full size), rows on the right.
- L1: both car arrows glow; two short arcs from each car shrink toward each other ("gap closes"). No numbers.
- L2: row `45 + 75 = 120 km/h` ("together"). Numbers: 45, 75, 120.
- L3: animate both cars leaving the start, green clockwise, purple counter-clockwise, until they meet (they meet at the
  4.5 km point, 135° clockwise from the top: green arc 4.5 km + purple arc 7.5 km = whole loop); stop the cars just BEFORE
  touching and fade the arcs into one full ring labelled "together: one lap = 12 km". Don't label the meeting spot yet.
  Numbers: 12.
- L4: row `12 ÷ 120 = \dfrac{1}{10}` hour, then `\dfrac{1}{10}` hour `= 6` minutes (two rows). Numbers: 12, 120, 1/10, 6.

### sol1-spots, 10 lines
Each meeting spot is a numbered dot on the loop, placed clockwise from the start at (km × 30°). A right-side list
"meeting spots (km from start)" grows one entry per spoken value.
- L1: row `45 × \dfrac{1}{10} = 4.5` km. Numbers: 6, 45, 1/10, 4.5.
- L2: green arc of 4.5 km from the start; label "each meeting: +4.5 km". Numbers: 4.5.
- L3: the cars finish meeting #1: dot at 4.5 (135°), list "4.5". Then the green car steps on (step dot to dot, a 4.5 km
  arc each time, never a free tween past spots): dot at 9 (270°), list "9". Then a ghost label "13.5" past the start
  flag (the arc wraps over the flag). Numbers: 4.5, 9, 13.5.
- L4: row `13.5 − 12 = 1.5`; the ghost "13.5" settles into a dot at 1.5 (45°), list "1.5". Numbers: 12, 13.5, 1.5.
- L5: dots at 6 (180°), 10.5 (315°); then a ghost "15" → row `15 − 12 = 3` → dot at 3 (90°). List: 6, 10.5, 3.
  Numbers: 4.5, 6, 10.5, 15, 3 (12 is on screen from the row; it was said in L4, and the row is the visible reason).
- L6: dot at 7.5 (225°), list 7.5. Then the arc lands exactly on the start flag: row `7.5 + 4.5 = 12`, the flag flashes
  "back at the start!" and the start gets a dot too. Numbers: 7.5, 12.
- L7: a faint ghost car runs the next 3 steps landing ON existing dots (4.5, 9, 1.5), each dot pulses "repeat". No new numbers.
- L8: the list highlights each entry as it's said: 4.5, 9, 1.5, 6, 10.5, 3, 7.5, start. The dots on the loop light up in
  the same order. Don't show a count yet.
- L9: lead-in, no new number on screen (a "?" badge on the list).
- L10: big `8` badge "different spots" (success green), the D chip (8) turns green with a ✓. Chime at line end.
  Numbers: 8.
Dot positions (clockwise from top, km → degrees): 1.5 → 45°, 3 → 90°, 4.5 → 135°, 6 → 180°, 7.5 → 225°, 9 → 270°,
10.5 → 315°, 0/12 → 0°. They are evenly spaced every 45° (don't say so here; Solution 2 says it).

### sol2 (chapter "Solution 2: the ratio shortcut"), 9 lines
Loop left, rows right. Keep the 8 dots from Solution 1 faint on the loop.
- L1: rows `45 = 3 × 15`, `75 = 5 × 15`. Numbers: 45, 3, 15, 75, 5.
- L2: a bar split into 3 green blocks and 5 purple blocks, label "3 : 5". Numbers: 3, 5.
- L3: the bar bends into the loop: the ring is cut into 8 equal pieces (spokes every 45°, i.e. exactly at the faint dots);
  green 3-piece arc clockwise from the start meets purple 5-piece arc counter-clockwise at mark 3. Row `3 + 5 = 8`.
  Numbers: 3, 5, 8.
- L4: row `12 ÷ 8 = 1.5` km per piece. Numbers: 12, 8, 1.5.
- L5: number the marks 0–7 clockwise from the start (0 at the flag); a green "+3" arrow. Numbers: 3, 8 (mark labels
  appear here as the count's set-up; they are the marks, not new results).
- L6: the green car hops 3 pieces at a time, landing on marks 3, 6, then "9" wraps as `9 − 8 = 1` → mark 1, then 4, 7, 2,
  5, 0 (the start). Each mark lights as it's said. Rows: `9 − 8 = 1` only. Numbers: 3, 6, 9, 8, 1, 4, 7, 2, 5, 0.
- L7: all 8 marks lit; note "3 and 8 share no common factor". Numbers: 8, 3.
- L8: a small inset: `45 + 75 = 120` pieces, a ring of 120 thin ticks where only 8 light up (the same 8 spots); the rest
  greyed out with tag "empty". Numbers: 45, 75 (120 shown as the sum: it was said in sol1-gap and is the sum of the two
  spoken numbers; if you want strict shown==said, drop "= 120" and keep "45 + 75 pieces").
- L9: "When to use it" pill: "Only the count? Reduce the ratio, add the parts". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1–L3 (A, 2): row `5 − 3 = 2`. L2: mini loop with both cars going clockwise (same way), 2 dots (at 0 and 6 km,
  top and bottom) and tag "same direction". L3: switch back to opposite arrows; row `3 + 5` in green; strike the `5 − 3 = 2`
  row's tag "opposite ways" (not the true equation: put the strike on the card's answer chip "2"). Numbers L1: 2, 5, 3. L2:
  none new (the 2 dots are the "right count" said). L3: none.
- L4–L5 (B 3, C 5): the 3 : 5 bar, highlight only the green 3 (card B), then only the purple 5 (card C). L5: both halves
  light, `3 + 5` again, a "meeting = both cars" icon. Numbers L4: 3, 5. L5: none.
- L6–L7 (E, 12): a loop with 12 evenly spaced 1 km ticks labelled "12 spots?" in red. L7: replace with the 8 real dots and
  a 1.5 km bracket between two neighbours; red 1 km bracket crossed out. Numbers L6: 12. L7: 1.5, 1.

### variant (chapter "Your turn: a ten-kilometer loop"), 2 lines
A fresh loop (label "10 km loop"), cars at the start, tags "40 km/h" green clockwise, "100 km/h" purple. No tick marks.
- L1: card text "Two cars, same start, 10 km loop, opposite directions". Numbers: 10.
- L2: speed tags + "How many different spots?" Numbers: 40, 100.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Ten-kilometer loop: the answer"), 4 lines
- L1: rows `40 = 2 × 20`, `100 = 5 × 20`, then the bar 2 green : 5 purple, "2 : 5". Numbers: 40, 2, 20, 100, 5.
- L2: the ring cut into 2 + 5 equal pieces (spokes every 360/7°); row `2 + 5` (no "= 7" yet). Numbers: 2, 5.
- L3: "+2" hops light marks 2, 4, 6, 1, 3, 5, 0 quickly (no labels); note "2 and 5 share no common factor". Then "?" badge.
  Numbers: 2, 5.
- L4: row `2 + 5 = 7`, big `7` badge "different spots" (green). Chime at line end. Numbers: 7.

### recap (chapter "Recap"), 3 lines
- L1: card "Reduce the speed ratio to lowest terms" (e.g. `45 : 75 = 3 : 5` small underneath). Numbers: none said, so
  keep the example faint or omit it; safest is text only.
- L2: card "Opposite ways, same start → spots = sum of the parts". Text only.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Count your meeting spots. Have fun!" />`.
  Sign-off line exactly: "Take a friend to a round track, walk opposite ways, and count your meeting spots. Have fun!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Where Do They Cross?"**. Figure: the loop, big, unmarked (no ticks, no dots), the
two cars leaving the start flag in opposite directions with their tags "45 km/h" and "75 km/h", and "12 km" in the middle.
Never 8, no choice row, no dots or tick marks.

## Title + thumb pairs (picked #1)
1. `45 vs 75 km/h, Opposite Ways: Meeting Spots? | AMC 8 Rates` (58) + "Where Do They Cross?"
2. `Two Cars on a 12 km Loop: How Many Meeting Spots? | AMC 8 Rates` (63, too long) + "Same Spot Again?"
3. `Opposite Ways on a 12 km Loop: Where They Meet | AMC 8 Rates` (60) + "How Many Spots?"
4. `Cars Meet Again and Again: How Many Spots? | AMC 8 Rates` (56) + "45 vs 75. Where?"
5. `12 km Loop, Opposite Ways: Meeting Spots? | AMC 8 Rate Problem` (62, too long) + "Round and Round?"
#1 beats #3: the two speeds are the problem's concrete numbers (a number beats an adjective) and it fits in 60.
Query test: "AMC 8 rate problem cars loop", "two cars opposite directions circular track meet" → "rate", "cars", "loop",
"opposite directions", "meet" are in the title or description lines 1–3.

## meta.json
Written at `videos/2026-12-01-cars-meet-on-loop/meta.json` (no chapters: add them from tts.py output).
