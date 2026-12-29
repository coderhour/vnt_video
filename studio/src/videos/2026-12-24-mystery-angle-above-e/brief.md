# Brief: 2026-12-24-mystery-angle-above-e (script only; Composition not built yet)
Question `amc_practice_amc8_mixed_template:c1-618` (Level 4). Answer **150** (degrees, choice D, index 3). Variant (triangle outside the square) answer **30**.
Prompt (verbatim): "\(ABCD\) is a square, and point \(E\) inside it makes triangle \(ABE\) equilateral. What is the value of \(x\)?"
Choices A–E, in order: 105, 120, 135, 150, 165.
Parent: `2026-12-14-pentagon-angle-at-f` (NEAR: this question is that video's variant; borrow its square figure and full-turn pie, not its fold animation).
`narration.json` + `verify.py` are the contract. Lines are 1-based per scene. Text ≥ 48 px, KaTeX ≥ 56 px, stage above y 860, equation panel x 980–1880, one idea per row.

**Letter collision:** the corners are A–D, so choices are NEVER lettered: chips with values only (105°, 120°, 135°, 150°, 165°).

## Colours
square #333; equilateral triangle violet #7b61ff; triangle EBC and its mirror twin AED teal #0cc281; target x amber #f59f0a; traps red #ef4343.

## Figures (A bottom-left, B bottom-right, C top-right, D top-left)
The bank figure is TRUE to scale: don't trace it before the pause.
- **Q, OFF-scale** (intro, question, asked, try1): square 500 px, E centred and 400 px above AB (true: 433). Segments EA, EB, EC, ED, amber arc x at E.
  A protractor gives 136°, nearest 135 (verify.py). Small text "not to scale" from asked L3.
- **S, true scale** (from sol1-iso L1): square 560 px, E 485 px above AB.
- **V, OFF-scale** (variant, try2): square 380 px, E centred, 220 px below AB; lines EA, EB, EC, ED (a protractor gives 35°).
  **V true** (variant-answer): square 380 px, E 329 px below AB.

## Never before it is spoken
Any angle value other than the choice chips before asked L1; 30, 75, 15 before the solutions; 150 only as a chip before sol1-turn L5.
sol1-iso L5 never shows "180 − 30 = 150": it takes 15 from each of two nineties, because that subtraction would show the answer early.
Variant: 150 and 15 before variant-answer L1–L2, 30 before L5.

## Scenes
- **intro**: figure Q, the amber arc with "?".
- **question** L1 square. L2 E and the violet triangle, one tick on AB, BE, EA. L3 amber arc "x", prompt card. L4 chips as read. L5 name line.
- **asked** L1 four side ticks, corner marks "90°". L2 "60°" in the triangle's corners. L3 rays ED and EC pulse, "not to scale".
- **try1** pause card, countdown 5.
- **sol1-iso** L1 morph to S, triangle EBC tinted. L2 corner B: "90° − 60° = 30°". L3 BE, AB, BC light up with the same tick. L4 two equal arcs "?" at E and C.
  L5 "180° = 90° + 90°", 30° splits into 15° + 15°, one off each 90°. L6 "90° − 15° = 75°" on both arcs.
- **sol1-turn** L1 mirror line through E, AED gets 75°. L2 pie around E, "360°". L3 "60° + 75° + 75° = 210°". L4 "360° − 210°". L5 "= 150°", chip ✓, chime.
- **sol2** L1 zoom on DEC. L2 corner C: "90° − 75° = 15°". L3 corner D 15°. L4 "180° − 15° − 15°". L5 "= 150°", chime. L6 when-to-use pill.
- **traps** one card each, headed by value: 135 (L1–L2; bank note) "360 − 60 − 75 − 90". 120 (L3) "360 − 60 − 90 − 90".
  105 (L4–L5) "180 − 75"; dashed straight line from D through E misses B. 165 (L6) "180 − 15", the second 15° pulses.
- **variant** figure V + card, amber arc between ED and EC. **try2** countdown 5.
- **variant-answer** L1 corner B: "90° + 60° = 150°". L2 ticks on BE and BC, "150° + 15° + 15° = 180°". L3 mirror, 15° for AED.
  L4 the 60° at E split 15° | ? | 15°. L5 "30°", chime.
- **recap** L1 full-turn pie. L2 shared side with equal ticks. L3 SignOff "Keep exploring!".

## Thumb
Hook "How Wide?" + figure Q with the amber arc and "x". No angle values, no mirror line.

## As built (Composition.tsx)
- Square tops moved up (FQ/FS bottom edge y 745/755) so A, B sit above the captions. Choice chips show from the start of `question`; the amber "x" arc is label-only in off-scale figures (no label on the true-scale ones, a chip "x = ∠DEC" instead).
- sol1-turn: the full turn is a separate pie right of the figure (wedges 60/75/75/x), answer chip "150° ✓" + chime. sol2: DEC drawn again as a flat triangle on the right. Traps: one red card per value on the right, strikes on the wrong term. Variant figures are 315 px (E 182 / 273 px below AB) so E and its label stay above the captions; angle values in variant-answer are colour-coded in the equation row (60° violet, 150° amber), not written in the figure.
- Pause scenes: card 560 px wide + chips in two rows + countdown ring on the right.
- After review: "not to scale" shows with every off-scale triangle (intro, question, asked, both variant scenes, thumb), not only from asked L3; results are held into the next line.
