# Build brief: 2026-11-18-robot-turns-north

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-178` (difficulty 5). Answer **15 turns, choice D**.
Variant answer **8 turns** (never shown or said before `variant-answer` L4).
`narration.json` (47 lines) and `verify.py` are the contract. Don't change maths or meaning; reword only for TTS and list
every reworded line. `caption_digits` is on, and `captions` overrides the algebra lines (`n × (n + 1)`, `1 + 2 + … + n`, `1½`).
Keep them (if you reword a line, re-key its override).
Line numbers are 1-based within each scene. Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.
Hook pattern: **trap-first** (answer 5 → the robot faces SOUTH; 5, 9 and 14 are all the robot facing south).

The bank has **no figure**. Choices (letters fixed): **A 5, B 9, C 14, D 15, E 30**.
Question card text: "A robot faces north. On its first turn it turns 12° to the right, on its second turn 24° to the right,
on its third turn 36° to the right, and so on, each turn 12° more than the last. After how many turns does it first face
north again?"

## The core figure: compass + robot (build once, reuse)
- A compass dial, center ≈ (520, 440), radius ≈ 260: circle outline, tick every 30°, big letters **N** (top), E, S, W
  at ≥ 56 px. N in primary green `#0cc281`, S in error red `#ef4343` (only from `traps` on; neutral grey before).
- The robot = a simple rounded-square robot icon at the center with a heading arrow (secondary violet `#7b61ff`) from the
  center to the rim. Heading angle θ is measured clockwise from north ("to the right" = clockwise on screen).
  Arrow tip = (520 + 240·sin θ, 440 − 240·cos θ).
- A turn animates as a clockwise sweep of the arrow with a thin violet arc trailing it, and a chip "+12°", "+24°"… beside
  the dial. Turns are discrete: one sweep per turn, the arrow rests at each stop (never a continuous spin past many stops).
- A "total" readout under the dial (e.g. "total: 180°") only where a line says the total.
- Headings for reference (verify.py `heading`): after turns 1–15 the robot points at
  12, 36, 72, 120, **180**, 252, 336, 72, **180**, 300, 72, 216, 12, **180**, **0**.

## Global rules
- Never show 15 as the answer, 120 as "the" multiple of 30, 1440, 240, or the arrow back at N after 15 turns, before
  `sol1-find` L3. The answer chip **15 turns · Choice D** lands on `sol1-find` L5 (chime at the end of the line).
- Before `try1` the robot may only animate the first 5 turns (intro hook, ending at S). No animation of turns 6–15 before the
  pause. The sum list in `sol1` contains 120 as its 15th entry (L5) — that's fine (after the pause), but don't highlight it
  until `sol1-find` L3.
- Never show 8 or 36-as-answer for the variant before `variant-answer` L3/L4 (36 may appear on L1 as "360 = 10 × 36").
- Every number said is on screen on that line (lists below), and nothing else numeric.

## intro (1 line) — chapter "The question"
- L1: compass + robot from frame 0, arrow at N. During the line the arrow takes turns 1–5 quickly (+12°, +24°, +36°, +48°,
  +60° chips, ~0.4 s each), landing exactly at S. Big red "5?" chip near the dial, and a red "S" pulse at the end.
  Numbers on screen: 5 (the "5 turns?" chip; the turn chips are small and fine). Question card slides in right at line end.

## question (6 lines)
- Question card on the right (x ≈ 900–1860), compass stays on the left, arrow reset to N.
- L1: highlight "faces north"; arrow at N.
- L2: highlight 12°, 24°, 36°; arrow animates turns 1, 2, 3 only (chips +12°, +24°, +36°). Numbers: 12, 24, 36.
- L3: highlight "12° more than the last". Number: 12.
- L4: highlight "first face north again"; arrow eases back to N (reset, not a turn). No numbers.
- L5: `Choices` row: A 5, B 9, C 14, D 15, E 30.
- L6 ("Hi, I'm Vantee."): no change.

## asked (2 lines)
- L1: a dashed ghost arrow sweeps past N mid-turn with a grey "✗ doesn't count" tag; solid "✓ stops" dots on the rim at stop
  points. No numbers.
- L2: a full circle arc around the dial labelled "1 full turn = 360°"; goal chip "total = a whole number × 360°". Number: 360.

## try1 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`), question card + choices visible.

## sol1 (5 lines) — chapter "Solution 1: add up the turns"
Layout: compass shrinks to the left (center ≈ (300, 380), r ≈ 180); a two-row table on the right, x ≈ 640–1860:
row 1 "turn n" = 1…15, row 2 "sum 1 + … + n". Cells ≈ 78 px wide, digits ≥ 48 px (two rows of 8 + 7 columns if needed).
- L1: rows `\text{turn } 1 = 12 \times 1`, `\text{turn } 2 = 12 \times 2`. Numbers: 12, 1, 2.
- L2: row `\text{total after } n \text{ turns} = 12 \times (1 + 2 + 3 + \dots + n)`. Numbers: 12, 1, 2, 3.
- L3: table cells fill 1, 3, 6 with small "+2", "+3" arrows between them. Numbers: 1, 2, 3, 6.
- L4: cells 10, 15, 21, 28, 36, 45, 55 pop in one by one (turns 4–10). Numbers: those.
- L5: cells 66, 78, 91, 105, 120 (turns 11–15). Numbers: those. No highlight yet.

## sol1-find (5 lines)
- L1: row `12 \times \text{sum} = \text{multiple of } 360`, row `360 = 12 \times 30`. Numbers: 12, 360, 30.
- L2: row `\text{sum} = \text{multiple of } 30`. Number: 30.
- L3: a ghost row "30, 60, 90" with each struck (✗, not in the table); then cell 120 gets the green Mark ring. Numbers: 30, 60, 90, 120.
- L4: row `12 \times 120 = 1440°`, `1440 = 4 \times 360` (4 full turns); compass arrow does a 4-loop sweep and lands on N
  (allowed here, after the answer is found). Numbers: 12, 120, 1440, 4.
- L5: header cell "15" above 120 highlighted; answer chip **15 turns · Choice D** (the one strong motion beat, chime at
  line end). Numbers: 120, 15.

## sol2 (10 lines) — chapter "Solution 2: next-door numbers"
Equation rows on the right panel (x ≈ 900–1860), the compass small at top-left or hidden.
- L1: two rows: `1 + 2 + 3 + \dots + n` and under it `n + (n-1) + (n-2) + \dots + 1`. Numbers: 1, 2.
- L2: column brackets, each labelled `n + 1`; a "n columns" brace; row `2 \times \text{sum} = n \times (n+1)`.
- L3: rows `\text{sum} = \dfrac{n(n+1)}{2}`, `12 \times \dfrac{n(n+1)}{2} = 6\,n(n+1)`. Numbers: 2, 12, 6.
- L4: rows `6\,n(n+1) = \text{multiple of } 360`, `\div 6:\; n(n+1) = \text{multiple of } 60`. Numbers: 360, 6, 60.
- L5: `60 = 4 \times 3 \times 5`; three empty badge slots "4", "3", "5". Numbers: 60, 4, 3, 5.
- L6: two boxes "n" and "n + 1" side by side, one tagged "odd"; the "4" badge flies into the other box, whole. Number: 4.
- L7: candidate list chips: 4, 5, 9, 10, 14, 15, "…", each with its pair under it (4·5, 5·6, 9·10, 10·11, 14·15, 15·16)
  and the multiple of 5 in the pair underlined. Numbers: 5, 4, 9, 10, 14, 15 (pairs' numbers in small type are OK).
- L8: pairs with a multiple of 4 glow: 4·5 and 15·16; the rest fade. Numbers: 4, 5, 15, 16.
- L9: `4 \times 5 = 20` with "no 3" red tag (✗); `15 \times 16 = 240 = 60 \times 4` ✓ (green). Chip "n = 15". Numbers: 4, 5, 20, 3, 15, 16, 240, 60.
- L10: small card "Pick this when the list would be long". No numbers.

## traps (7 lines) — chapter "Common traps"
Compass back, big, on the left (S now red); one trap card at a time on the right, choice letter + value in red.
- L1: card "A · 5": `\text{5th sum} = 15`, `12 \times 15 = 180°`. Arrow sits at S. Numbers: 5, 15, 12, 180.
- L2: half-circle arc N→S shaded, "½ turn → SOUTH" red stamp; strike the "A 5" chip.
- L3: card "B · 9": `\text{9th sum} = 45`, `12 \times 45 = 540° = 1\tfrac12 \text{ turns}`. Arrow at S. Numbers: 9, 45, 540, 1½.
- L4: card "C · 14": `\text{14th sum} = 105`, `12 \times 105 = 1260° = 3\tfrac12 \text{ turns}`. Arrow at S. Numbers: 14, 105, 1260, 3½.
- L5: back on the sums table: cells 15, 45, 105 ringed red with label "multiples of 15, not of 30 → south". Numbers: 15, 45, 105, 30.
  (Do not ring 120 here.)
- L6: card "E · 30": `360 \div 12 = 30` with a note "if every turn were 12°". Numbers: 30, 12, 360.
- L7: turn chips "12°, 24°, 36°…" growing in size; "turns grow → back sooner". Numbers: 12, 24, 36.
  Strike each wrong choice in a choices strip as its card ends (every strike-through strikes the whole chip, not a partial equation).

## variant (2 lines) — chapter "Your turn: a variant"
- New card: "Robot faces north. Turns: 10°, 20°, 30°, … each 10° more. First time facing north again?"
- L1: compass (arrow at N), chips +10°, +20°, +30° (the arrow may animate these 3 turns only). Numbers: 10, 20, 30.
- L2: highlight "10° more", "first face north again". Number: 10.
- No turn animation beyond 3 turns, no sum list before the pause.

## try2 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`), variant card visible.

## variant-answer (4 lines)
- L1: rows `10 \times \text{sum} = \text{multiple of } 360`, `360 = 10 \times 36`. Numbers: 10, 360, 36.
- L2: row `1 + 2 + \dots + n = \text{multiple of } 36`. Numbers: 1, 2, 36.
- L3: sums table 1, 3, 6, 10, 15, 21, 28, 36 (turns 1–8). Numbers: those. No highlight on 36 yet.
- L4: cell 36 ringed green, header "8" highlighted; chip **8 turns**; row `10 \times 36 = 360` = 1 full turn; arrow sweeps
  one loop to N. Chime at line end. Numbers: 36, 8, 10, 360.

## recap (3 lines) — chapter "Recap"
- L1: card: "Add up all the turns so far → when is that a whole number of full turns?" No numbers.
- L2: compass with half-turn arc, "180° from north = SOUTH" in red. Number: 180.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep those ideas spinning!" />`.

## Thumb (`Thumb` export on `ThumbFrame`)
- Chip "AMC 8 Practice". Hook at 96 px: **"Stop at 5?"** with "5?" in red.
- Figure: the big compass dial with the robot and its violet arrow pointing to a red **S**, a few trailing turn arcs
  (+12°, +24°, +36° chips), and a small green N at the top with a "?" next to it. Never show 15. No captions, no choices row.

## meta.json text
- **title**: `Stop at Turn 5 and This Robot Faces South | AMC 8 Angles` (62 chars)
- **description**:
```
A robot turns 12°, then 24°, then 36°, each turn 12° more. When does it first face north again?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on angles and full turns, solved by adding up the turns (1 + 2 + … + n) and checking divisibility of next-door numbers. (Level 5 of 5)
Watch two ways to solve it: a running list of sums, and a forwards-backwards trick.
Then see why three of the choices leave the robot facing the wrong way, and try a variant yourself.

<chapter lines from tts.py>
```
- **pinned_comment**: `A robot faces north and turns right 12°, then 24°, then 36°, each turn 12° more than the last. After how many turns does it first face north again? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_geometry_template:c1-178`, `created`: `2026-11-18`, `posts`: [].
