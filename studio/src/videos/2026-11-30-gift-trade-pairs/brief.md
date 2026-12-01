# Builder brief: 2026-11-30-gift-trade-pairs

Question `amc_practice_amc10_counting_template:c1-456` (AMC 10, level 5). Answer **D = 145/256** (580 of 1024 outcomes).
verify.py asserts everything below. 60 narration lines. Hook pattern: **surprise**. Sign-off: "Keep that pencil moving!".

## Core figure (reused in every scene): the gift ring
- Five friend discs on a regular pentagon, centre (560, 430), radius 260, first vertex straight up:
  Ava (560, 170), Ben (807, 350), Cal (713, 640), Dot (407, 640), Eli (313, 350). Discs r = 54, name ≥ 48 px inside or just outside.
  Each friend gets its own colour tint (keep primary green / purple for highlighted pair).
- A gift = curved arrow from giver to receiver (slight arc so A->B and B->A are two separate visible arcs, not a double-headed line).
- A **trade** = both arcs between two friends drawn in success green `#21c45d` with a small "trade" badge on the chord.
- Regular pentagon note: no accidental symmetry claims; never say "opposite" friends. Arrows always end on a disc edge.
- Never show an outcome with a friend giving two arrows (the whole point: one arrow per friend). Every example outcome must be a
  valid 5-arrow outcome (each friend exactly one outgoing arrow, never to itself).
- Right panel (x 1080–1880) holds the maths rows (KaTeX ≥ 48 px, `\dfrac`).

## Scenes

**intro** (frame 0: ring visible with a full valid outcome, e.g. Ava->Ben, Ben->Cal, Cal->Ava, Dot->Eli, Eli->Ben: NO trade in it).
- L0: highlight Ava–Ben chord, show chip "1/16" beside it.
- L1: arrows re-roll (cut, not tween) to an outcome WITH a trade (Ava<->Ben green); big text "more likely than not" (do NOT show 145/256 or ">1/2" as a number tied to choices).

**question**: question card (full prompt) on the right by ~8 s, ring stays left. L4–L5: choice row A–E in KaTeX ≥ 48 px
(111/256, 65/128, 9/16, 145/256, 5/8). Lines 4/5 read A+B then C+D+E: light each chip as read.

**asked**: L0 draw one arrow Ava->Ben slowly. L1: show the 4 dashed options from Ava (to Ben, Cal, Dot, Eli), "4 choices" label.
L2: Ava<->Ben both arrows green, label "trade = arrows point at each other". Goal pill "P(at least one trade)".

**try1**: pause card, `<Countdown seconds={5}>`, question + ring visible.

**sol1-pair** (chapter "Solution 1: add, then fix the overlaps")
- L1: only Ava and Ben bright, others dimmed. L2: Ava's 4 options dashed, Ben one solid -> "1/4"; then Ben's 4 options, Ava solid -> "1/4".
- L3: row `\dfrac14 \times \dfrac14 = \dfrac1{16}`.
- L4: fan of 4 chords out of each friend, counter "5 × 4 = 20". L5: chords merge (each chord drawn once), "20 ÷ 2 = 10 pairs";
  show all 10 chords of the pentagon (5 sides + 5 diagonals) as a list/tiles: AB AC AD AE BC BD BE CD CE DE.
- L6: row `10 \times \dfrac1{16} = \dfrac{10}{16}` (do NOT simplify to 5/8 here on screen; 5/8 appears only in traps).

**sol1-overlap**
- L1: outcome with Ava<->Ben AND Cal<->Dot both green, Eli->Ava (any). Show it is ticked under BOTH tiles "AB" and "CD" (counted twice, "×2" red badge).
- L3: try to draw Ava->Ben AND Ava->Cal: second arrow from Ava shakes and turns red, "Ava has only 1 gift" (this is the one allowed invalid picture, shown in red and crossed out).
- L4: Eli dims ("left out"), counter "5 ways" (step Eli -> each friend in turn as the left-out one; discrete steps, no tween).
- L5: with Eli out, the 3 ways to pair Ava/Ben/Cal/Dot: {AB, CD}, {AC, BD}, {AD, BC} as 3 mini rings; row `5 \times 3 = 15`.
- L6: the 4 green arrows of a double trade; row `\dfrac1{16}\times\dfrac1{16}`. L7: `= \dfrac1{256}` each, "×15".
- L8: chip "3 trades → 6 friends needed" with 6 empty seats vs 5 friends, crossed out.
- L9: rows `\dfrac{10}{16} = \dfrac{160}{256}`, then `\dfrac{160}{256} - \dfrac{15}{256}`.
- L11 (end of line): `= \dfrac{145}{256}` answer reveal + chime at END of line, "Choice D" chip green.

**sol2** (chapter "Solution 2: count every outcome")
- L0–L1: row `4\times4\times4\times4\times4 = 1024` outcomes.
- L2–L3: Case 1 box (purple): `15 \times 4 = 60`. Show one double-trade ring with the left-out friend's 4 dashed options.
- L4: Case 2 box (green): Ava<->Ben fixed green; Cal, Dot, Eli each with 4 dashed options, `4\times4\times4 = 64`.
- L5: shade the Cal/Dot/Eli triangle region: "a 2nd trade only here".
- L6: Cal<->Dot red, Eli 4 options, ×3 pairs (CD, CE, DE) -> `3 \times 4 = 12`.
- L7: `64 - 12 = 52`, `52 \times 10 = 520`.
- L8: `520 + 60 = 580`, `\dfrac{580}{1024}`. L9: `÷4`: `= \dfrac{145}{256}` (green, "Same answer!").
- L10: small comparison: Solution 1 "add & fix" vs Solution 2 "cases".

**traps** (chapter "Common traps"): four red trap cards, each with its sum:
- E: `\dfrac{10}{16} = \dfrac58` (no subtraction) — "double trades counted twice".
- B: `\dfrac{160}{256} - \dfrac{30}{256} = \dfrac{130}{256} = \dfrac{65}{128}` — "overlaps subtracted twice".
- C: `\dfrac{10}{16} - \dfrac1{16} = \dfrac9{16} = \dfrac{144}{256}`; on L5 show `\dfrac1{16} = \dfrac{16}{256}` vs real overlap `\dfrac{15}{256}`.
- A: `1 - \dfrac{145}{256} = \dfrac{111}{256}` — "chance of NO trade"; L7 show `\dfrac{111}{256} + \dfrac{145}{256} = 1`.

**variant** (chapter "Your turn: four friends"): square ring of 4 friends (Ava, Ben, Cal, Dot) at (560±200, 430±200); each friend 3 options.
**try2**: pause card 5 s, variant question visible. Same choices? none — open answer.

**variant-answer** (chapter "Four friends: the answer")
- L0: 6 chords (4 sides + 2 diagonals), `\dfrac13\times\dfrac13 = \dfrac19`, `6 \times \dfrac19`.
- L1: 3 mini squares {AB,CD}, {AC,BD}, {AD,BC}; `3 \times \dfrac1{81}`.
- L2: `\dfrac69 = \dfrac{54}{81}`, `- \dfrac3{81}`. L3 end: `= \dfrac{51}{81} = \dfrac{17}{27}` reveal + chime at end.
  (check: 51 of 81 outcomes; 48 with exactly one trade, 3 with two.)

**recap** (chapter "Recap"): key idea card "Add each event, subtract the overlaps where two happen together."
L1: the red crossed "Ava gives two gifts" mini picture. L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` on ThumbFrame)
- Chip "AMC 10 Practice"; hook (96 px): **"Odds of a Swap?"** (shares no key word with title "5 Friends, Random Gifts: Do Two Trade?").
- Figure: the five-friend gift ring, big, one valid outcome with Ava<->Ben trade arrows in green and the other three arrows grey; a "?" on the green chord.
  No fractions, no answer, no choices.

## Packaging
Title: "5 Friends, Random Gifts: Do Two Trade? | AMC 10 Probability" (59 chars). Thumb hook "Odds of a Swap?".
Description has a "CHAPTERS" placeholder line: replace with tts.py chapter lines.
