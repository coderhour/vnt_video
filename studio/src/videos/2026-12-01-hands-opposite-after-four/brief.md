# Build brief: 2026-12-01-hands-opposite-after-four

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-580` (difficulty 5). Answer **600/11 minutes**
(choice D, index 3). Variant (first right angle after 2:00) answer **300/11 minutes**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many minutes after 4:00 do the hour hand and the minute hand of a clock
first point in exactly opposite directions?"
Choices (in this order, KaTeX `\dfrac`): A 240/11, B 360/11, C 600/13, D 600/11, E 720/13.

Hook pattern: **trap-first** on choice B (360/11, "only a half turn"), which is NOT next to the answer D. The hook line
names Tariq's idea ("half a turn") but says no number, makes no size claim and doesn't name the method.

**Full question card AND the 5-choice row must be on screen by ~8 s** (question L3–L4 at the latest; bring the card in
on question L1).

## Shared visual: the clock
No bank figure. Draw it yourself (SVG): center (560, 470), radius 300, white face, grey rim 8 px, 60 small ticks, 12 big
ticks, numerals 1–12 at radius 250 (Nunito 48 px). Angles are clockwise from the 12: screen point =
(cx + r·sin θ, cy − r·cos θ).
- Minute hand: length 255, width 12, `#0cc281` (primary). Hour hand: length 170, width 18, `#7b61ff` (secondary). Hub dot.
- Small labels near the hands where needed: "minute" (green), "hour" (purple).
- Hand angles are always driven by time: minute = 6t°, hour = 120 + t/2° (4:00 + t min). When a hand moves, tween t,
  never the angles independently (the two hands must stay consistent).
- In solution scenes the clock shrinks to scale 0.7 at center (380, 470); equations sit on the right (x 820–1880).

## Global rules
- **Before sol1-solve L6 nothing shows 600/11, a ✓ on D, 54/55 minutes, 4:54/4:55, or a hand anywhere near the answer
  position** (minute hand ≈ 327°, between the 10 and 11; hour hand ≈ 147°, just before the 5). Pre-pause (intro,
  question, asked, try1) the clock shows **only 4:00** (minute 0°, hour 120°). No ghost hands, no 180° arc drawn from a
  hand, no "300".
- The intro "half a turn" visual is a dashed red semicircle arc drawn around the OUTSIDE of the rim (radius 340) from the
  12 clockwise to the 6, with a red "½ turn?" pill. It is about Tariq's idea, not a hand position: no hand moves.
- Never show the variant's answer 300/11, 150 or "27" before variant-answer L3 (150) / L5 (300/11). The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, fractions with `\dfrac` (never `\tfrac`), one equation per row, no chained
  equations (write `6 − 1/2 = 11/2` on its own row, not `6 − 1/2 = 11/2 = 5.5`). No decimals on screen.
- Angles in degrees with the ° sign. "t" italic.
- Answer reveals (sol1-solve L6, variant-answer L5): chime at the END of the line; the D chip turns green `#21c45d` with ✓.
- Trap cards use error red `#ef4343`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the clock at 4:00, big (scale 1, center (960, 470)). A name tag "Tariq" (small speech bubble top-right of the
clock) appears on "Tariq"; on "half a turn" the dashed red semicircle arc (12 → 6, outside the rim) draws on, with the
pill "½ turn?". On "That's the trap!" the arc and pill flash red and fade to 40%. Numbers on screen: the clock numerals
only (+ ½).

### question, 4 lines
Clock slides left to (380, 470), scale 0.7 (still 4:00; arc gone). Prompt card on the right (x 820–1880) on L1.
- L2: highlight "4:00" in the prompt; a "4:00" chip under the clock. Numbers: 4.
- L3: highlight "first" and "exactly opposite directions". Numbers: none new.
- L4: the five choice chips slide in, one per value as it's said, lettered A–E: 240/11, 360/11, 600/13, 600/11, 720/13.

### asked, 2 lines
Panel "What we know" under the prompt (or replace the prompt, keep the choice row).
- L1: row "Opposite = one straight line through the center". Next to the clock, a tiny separate icon (a 120 px circle,
  NOT the main clock) showing two hands at 12 and 6 forming a straight line. Numbers: none.
- L2: row "the FIRST time after 4:00". Numbers: 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the clock at 4:00 + prompt + choice chips visible, calm.

### sol1-hands (chapter "Solution 1: an equation for each hand"), 4 lines
Clock (scale 0.7, left).
- L1: a small curved arrow from the 12 going clockwise, label "angles from 12, clockwise". Numbers: 12.
- L2: label "0°" at the minute hand, "120°" at the hour hand (with a light arc 0→120 between them). Numbers: 0, 4, 120.
- L3: rows `minute: 6° per min` and `hour: \dfrac{1}{2}° per min`. Numbers: 6, 1/2.
- L4: rows `minute: 6t` and `hour: 120 + \dfrac{t}{2}`. Numbers: 6, 120, 1/2 (as t/2).

### sol1-solve, 6 lines
- L1: row "opposite: one hand is 180° ahead". Numbers: 180.
- L2: row "hour hand: only 120° ahead, and slower → minute hand must get ahead". Numbers: 120.
- L3: big row `6t = 120 + \dfrac{t}{2} + 180`. Numbers: 6, 120, 1/2, 180.
- L4: the `\dfrac{t}{2}` moves across (travels, then `6t − \dfrac{t}{2}` becomes `\dfrac{11t}{2}`); `120 + 180` merges to 300:
  row `\dfrac{11t}{2} = 300`. Numbers: 11/2 (as 11t/2), 300.
- L5: row `× \dfrac{2}{11}` on both sides (shown as a small multiplier tag, the result NOT yet shown). Numbers: 2/11.
- L6: row `t = \dfrac{600}{11}`; the D chip turns green with ✓ (strong motion beat), chime at line end. Numbers: 600/11.

### sol1-check, 2 lines
- L1: row `\dfrac{600}{11} < 55` with tag "just under 55 minutes". Numbers: 55 (600/11 already shown).
- L2: tween t from 0 to 600/11 on the clock (minute hand sweeps almost a full turn to ≈327°, hour hand creeps to
  ≈147°). The 11 and 5 numerals glow; a dashed straight line through both hands and the center turns green.
  Numbers: 11, 5 (numerals on the clock).

### sol2 (chapter "Solution 2: catch up, then pull away"), 7 lines
Reset the clock to 4:00. Right side: a horizontal "gap" bar (a number line 0°…300° at y ≈ 640, x 860–1820, but NOT to
scale to anything else on screen).
- L1: a purple wedge between the hands (the gap), label "gap". Numbers: none.
- L2: rows `6 − \dfrac{1}{2} = \dfrac{11}{2}` and "gain per minute: 11/2°". Numbers: 6, 1/2, 11/2.
- L3: "Stage 1: catch up". Tween t 0 → 240/11: the wedge shrinks to nothing, hands overlap (just before the 5, both
  ≈131°). Bar fills 0 → 120 in amber. Numbers: 1, 120.
- L4: row `120 ÷ \dfrac{11}{2} = \dfrac{240}{11}` (amber). Numbers: 120, 11/2, 240/11.
- L5: "Stage 2: pull away". Tween t 240/11 → 600/11: the minute hand opens a wedge to a straight line. Bar fills
  120 → 300 in green; row `180 ÷ \dfrac{11}{2} = \dfrac{360}{11}`. Numbers: 2, 180, 360/11.
- L6: rows `240 + 360 = 600` and `\dfrac{240}{11} + \dfrac{360}{11} = \dfrac{600}{11}`; ✓ beside it. Numbers: 240, 360,
  600, 600/11.
- L7: card "Chasing hands? gap ÷ gain". Numbers: none.

### traps (chapter "Common traps"), 9 lines
Four trap cards in a 2×2 grid on the right, each with its chip letter and value in red; a mini clock (scale 0.35) on each
where noted. Keep the D chip green in the choice row at the top.
- L1: card B `\dfrac{360}{11}` with the "Tariq" tag. Numbers: 360/11.
- L2: rows `180 ÷ \dfrac{11}{2}` and "forgot the 120° head start" (strike through nothing: show the missing 120 as a red
  ghost "+ 120?"). Numbers: 180, 11/2, 120.
- L3: card A `\dfrac{240}{11}` = `120 ÷ \dfrac{11}{2}`. Numbers: 240/11, 120 (11/2 already shown).
- L4: its mini clock shows the overlap (both hands ≈131°), tag "same way, not opposite". Numbers: none.
- L5: card C `\dfrac{600}{13}` with `6 + \dfrac{1}{2} = \dfrac{13}{2}` and `300 ÷ \dfrac{13}{2}`. Numbers: 600/13, 300, 13/2.
- L6: two arrows both curving clockwise on a mini clock, tag "same direction → subtract". Numbers: none.
- L7: card E `\dfrac{720}{13}`, tag "too late". Numbers: 720/13.
- L8: row `360 ÷ \dfrac{13}{2}` with the label "what you'd get if…". Numbers: 360, 13/2.
- L9: rows `\dfrac{720}{13} > 55` and `\dfrac{600}{11} < 55`. Numbers: 55.

### variant (chapter "Your turn: a right angle after two"), 2 lines
New clock at 2:00 (minute 0°, hour 60°), center left. Variant card on the right: "How many minutes after 2:00 do the
hands first make a right angle?" No choices.
- L1: clock appears at 2:00; chip "2:00". Numbers: 2.
- L2: card text; a tiny right-angle icon (separate, not on the clock). Numbers: 2, (90° icon only as ⌐ symbol, no number).

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card and the 2:00 clock.

### variant-answer (chapter "Right angle after two: the answer"), 5 lines
- L1: label "60°" with an arc 0 → 60 between the hands. Numbers: 2, 60.
- L2: rows `60 + 90 = 150` ("catch up, then 90° ahead"). Numbers: 60, 90, 150.
- L3: row `150 ÷ \dfrac{11}{2}` (result hidden). Numbers: 11/2, 150.
- L4: tween t 0 → 300/11 on the 2:00 clock: minute hand ends ≈164°, hour ≈74°, a green right-angle marker at the hub.
  Numbers: none.
- L5: row `= \dfrac{300}{11}` in green, chime at line end. Numbers: 300/11.

### recap (chapter "Recap"), 3 lines
- L1: card "To get ahead by a gap: gain = head start + gap". Numbers: none.
- L2: card "time = gain ÷ \dfrac{11}{2}" (degrees per minute). Numbers: 11/2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the chase!" />`.

## Thumb (`Thumb`, 1280×720, `ThumbFrame`)
Chip "AMC 8 Practice". Hook "Just Half a Turn?" at 96 px, "Half a Turn?" in red `#ef4343`. The clock at 4:00, big, on the
right, with the dashed red half-turn arc around the rim (as in the intro). No answer, no choices, no captions. The hook
shares no word with the title.

## Title + thumb options
1. "After 4:00, When Are Hands Opposite? | AMC 8 Clock Angles" (57) + "Just Half a Turn?" ← picked
2. "4:00 Clock: First Straight-Line Hands? | AMC 8 Clock Angles" (59) + "Opposite When?"
3. "Clock Hands Point Opposite After 4:00? | AMC 8 Clock Angles" (59) + "Half a Turn Enough?"
4. "From 4:00 to Opposite Hands | AMC 8 Clock Angles" (48) + "How Long?"
5. "Hands Apart After 4:00: How Long? | AMC 8 Clock Angles" (54) + "180° Enough?"
Pick 1 over 3: it opens with the time "4:00" in the first words and asks "when", the parent's search word
("clock hands opposite"); its thumb carries the trap (Tariq's half turn) without reusing title words.
