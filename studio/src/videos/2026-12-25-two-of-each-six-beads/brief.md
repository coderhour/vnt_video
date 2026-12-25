# Builder brief: 2026-12-25-two-of-each-six-beads

Question `amc_practice_amc10_counting_template:c1-195` (AMC 10, level 4, counting, no bank figure).
"Six beads, two identical red, two identical blue and two identical green, are placed around a circle. Two circles count as the same if one can be turned to match the other (flipping is not allowed). How many different circles are possible?"
Choices A 11 / B 15 / **C 16** (correct_index 2) / D 30 / E 90.
Core trick: 90 arrangements on fixed spots; 6 of them survive a half turn, so 84 ÷ 6 + 6 ÷ 3 = 14 + 2 = 16.
Contract: `narration.json` + `verify.py` (asserts every number and every drawn ring). Variant: 4 red, 2 blue, 2 green → **54**.
App-first (`"mp4": "pending"`): build scenes + Thumb, do not render video.mp4.
Hook pattern: **which is bigger / guess first** (15 or 16). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Nearest videos (different problems): `2026-12-22-stones-turn-garden` (3, 3, 2 stones: odd counts, so no turn ever matches and plain division works; here it does not), `2026-12-25-six-slices-red-blue` (any number of reds, 2 colors; teaches a tick table, so do not reuse that table here), `2026-12-15-hexagon-bead-bracelet` (neighbors differ, flips allowed).

## Packaging
Title (51 chars): **15 or 16? Six Beads, Three Colors | AMC 10 Counting**. **Thumb hook: "Same Ring Twice?"**
Pairs considered: (1, chosen) "15 or 16? Six Beads, Three Colors" / "Same Ring Twice?"; (2) "How Many Rings Can Six Beads Make?" / "Count, Then Spin"; (3) "The Half-Turn Trap: Six Beads in a Circle" / "Spin It Back?" (names the key insight); (4) "90 Bead Circles: Which Ones Repeat?" / "Just Turned?" (hook used by six-slices); (5) "Two of Each Color: Can You List Every Circle?" / "Find Them All".
(1) beats (2): the two numbers make a choice the viewer can make at once, before clicking.
Query test: "AMC 10 counting beads circle rotation", "circular arrangements identical beads", "Burnside lemma beads": covered by title + first description lines.
Thumb (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; lines "Same Ring", "Twice?" at 96 px ("Twice?" red #ef4343). Right area: ring `RRBGBG` (R 150) upper left and its two-step turn `BGRRBG` (R 150) lower right, not overlapping, a thick orange clockwise arrow between. No numbers, no choices, not the half-turn ring.

## Figure (one shared `Ring` component: string of beads, center, radius, turn angle)
- Spots 1–n clockwise from the top. Spot i center = (cx + R sin θ, cy − R cos θ), θ = 360°(i − 1)/n. For six: 1 top, 2 upper right, 3 lower right, 4 bottom, 5 lower left, 6 upper left; "straight across" = 1–4, 2–5, 3–6.
- A ring is written as a string, letter i = bead on spot i, e.g. `RBGRBG`. Empty spot = white with a dashed grey outline.
- Beads: R #ef4343, B #3b82f6, G #21c45d, each with its white letter R / B / G inside (never color alone; drop the letters only below bead radius 14). Thin grey circle as the string.
- Red and green are bead colors here, so mark traps with a "Trap" header and a ✗, and the answer with a ✓ badge as well, not by color alone.
- Turns are clockwise rigid rotations by 60° per step (spot i → i + 1); keep the letters upright. Never cross-fade colors to show a turn.
- Big ring: center (480, 460), R 230, bead radius 52 (x 198–762, y 178–742). Medium R 95, bead radius 24. Mini R 56, bead radius 16. Right panel x 900–1860, y 110–830.

## The 16 circles (one drawn ring each, all checked)
| case | rings |
|---|---|
| 0 beads between the reds (reds on 1, 2) | `RRBBGG` `RRBGBG` `RRBGGB` `RRGBBG` `RRGBGB` `RRGGBB` |
| 1 bead between (reds on 1, 3) | `RBRBGG` `RBRGBG` `RBRGGB` `RGRBBG` `RGRBGB` `RGRGBB` |
| 2 beads between (reds on 1, 4) | `RBBRGG` `RBGRGB` `RBGRBG` `RGBRGB` |

## Scenes (line indices 0-based)
- **intro** (0–1): line 0: from frame 0 the big ring with six empty spots and six loose beads beside it (RR BB GG); beads fly to `RRBGBG`, each color on its word. Line 1: two equal chips "15?" and "16?" at the right, neither highlighted.
- **question** (0–5): full bank wording on a card at the right from line 0, ring `RRBGBG` at the left. Line 0: pairs of beads pulse by color. Line 1: underline "identical"; the two reds trade places and nothing looks different. Line 2: the ring turns one step to `GRRBGB`; highlight "turned to match", then a crossed-out flip icon on "Flipping". Line 3: highlight the goal. Line 4: choices row A 11, B 15, C 16, D 30, E 90, neutral, each on its word. Line 5 = shared name line.
- **asked** (0–1): line 0: six medium rings, the six turns of `RRBGBG` (`RRBGBG`, `GRRBGB`, `BGRRBG`, `GBGRRB`, `BGBGRR`, `RBGBGR`) with turn arrows. Line 1: a bracket "1 circle" around the six, then the goal chip "How many different circles?".
- **try1**: `<Countdown seconds={5}>`, question card visible.
- **sol1-split** (0–2): line 0: empty big ring, two reds drop in. Line 1: orange walk arrow between them, the short way. Line 2: three medium rings with only the reds: spots {1,2}, {1,3}, {1,4}, labels 0, 1, 2; the passed empty spots glow on each word ({1,4}: show 2 on both sides). These become three column headers, kept as a strip for sol1-total, counts empty.
- **sol1-zero** (0–3): line 0: big ring with touching reds on {4,5} turns until they are on {1,2}; the two spots get outlined. Line 1: lock icon. Line 2: spots 3–6 pulse; "4 open spots, pick 2 for blue". Line 3: the six rings of row 1 appear one by one (3 × 2 grid, right panel) with a counter 1…6; column count 6.
- **sol1-one** (0–2): line 0: reds on {5,1} with spot 6 between, turning until the reds are on {1,3} and spot 2 (outlined) is between. Line 1: arcs labeled "1 bead" (spot 2) and "3 beads" (spots 4, 5, 6), lock icon. Line 2: the six rings of row 2, counter 1…6; column count 6.
- **sol1-two** (0–5): line 0: reds on {1,4}; right side spots 2, 3 and left side spots 5, 6 shaded lightly, "2 beads" each. Line 1: the six fills: `RBBRGG` `RGGRBB` | `RBGRGB` `RGBRBG` | `RBGRBG` `RGBRGB`, shown in these three pairs, tag "6 fills"; the lock icon opens. Line 2: big ring `RBBRGG` makes a half turn into `RGGRBB`, the two reds and the two sides trading places. Line 3: first pair joins with a ↻ bracket "1 circle", then the second pair (`RBGRGB` ↔ `RGBRBG`). Line 4: `RBGRBG` makes a half turn and looks unchanged (put a small orange dot outside the top spot that turns with it), tag "B, G on both sides"; the same for `RGBRGB`. Line 5: ✗ between those two, "≠"; reason caption on screen: "clockwise after red: B in one, G in the other". Column count 1 + 1 + 1 + 1 = 4.
- **sol1-total** (0): the strip's counts light up: 6 + 6 + 4 = 16; then the Answer badge with choice C ✓, chime at the END.
- **sol2-count** (0–2): line 0: empty big ring with spot numbers 1–6 and a pin in the middle. Line 1: rows "red: (6·5)/2 = 15" and "blue: (4·3)/2 = 6". Line 2: "green: 1", then 15 × 6 = 90, chip "90 arrangements".
- **sol2-turns** (0–4): remove the pin. Line 0: the six turns of `RRBGBG` in a bracket "1 circle = 6 arrangements". Line 1: big ring with a faint copy, "same after a turn?". Line 2: arrows 1→2→3→4→5→6→1 "all 6 the same ✗"; on "Two steps", arrows 1→3→5→1 and 2→4→6→2 "3 the same ✗", and a chip "2 of each color". Line 3: "4 steps ↻ = 2 steps ↺", "5 steps ↻ = 1 step ↺", both ✗. Line 4: three double arrows 1–4, 2–5, 3–6, "half turn = 3 steps ✓".
- **sol2-group** (0–5): line 0: the three linked pairs get R, B, G; 3 × 2 × 1 = 6 with the six rings `RBGRBG` `GRBGRB` `BGRBGR` | `RGBRGB` `BRGBRG` `GBRGBR` as minis. Line 1: `RBGRBG` turns one, two, three steps and is back; bracket the first three minis "3 arrangements". Line 2: second bracket; 6 ÷ 3 = 2 "special circles". Line 3: 90 − 6 = 84, 84 ÷ 6 = 14. Line 4: 14 + 2 = 16, chime at END, sol1's 6 + 6 + 4 small beside it. Line 5: tip card "List too long? Count, then group."; small grey note "This idea is behind Burnside's lemma".
- **traps** (0–4), one card at a time. Line 0, E 90: the six turns of `RRBGBG` with "1 circle, counted 6 times". Line 1, B 15: "90 ÷ 6 = 15", then the two special circles with "3 arrangements, not 6"; correct working beside it: 84 ÷ 6 + 6 ÷ 3 = 16. Lines 2–3, D 30: ring with a red pinned on spot 1, five empty spots, "(5·4·3·2·1) ÷ (2·2) = 30"; line 3: `RRBGBG` and its turn `RBGBGR` side by side, both with a red on top, "same circle, counted twice"; then "14 × 2 + 2 × 1 = 30". Line 4, A 11: the five mirror pairs `RRBBGG`/`RRGGBB`, `RRBGBG`/`RRGBGB`, `RBRBGG`/`RBRGGB`, `RGRBBG`/`RGRGBB`, `RBGRBG`/`RGBRGB` joined by dashed lines, "16 − 5 = 11", tag "flips are NOT allowed here".
- **variant** (0–1): eight-spot ring with `RRBGRBRG` as the example (it does NOT match itself after a half turn); card "Eight beads, four red, two blue and two green, go around a circle. Turns count as the same. Flips are not allowed. How many different circles?"
- **try2**: `<Countdown seconds={5}>`, variant card visible, no numbers beyond the question's.
- **variant-sol** (0–6): line 0: rows "red: (8·7·6·5)/(4·3·2·1) = 70", "blue: (4·3)/2 = 6". Line 1: 70 × 6 = 420. Line 2: a quarter turn: arrows 1→3→5→7→1 and 2→4→6→8→2, "4 must match", chip "only 2 blue ✗"; small note "1 or 3 steps: all 8 must match". Line 3: four double arrows 1–5, 2–6, 3–7, 4–8; one pair turns blue (4 choices), one green (3 choices), the last two red: 4 × 3 = 12; example `RRBGRRBG`. Line 4: that ring takes four steps and is back; 12 ÷ 4 = 3. Line 5: 420 − 12 = 408, 408 ÷ 8 = 51. Line 6: 51 + 3 = 54, chime at END.
- **recap** (0–2): line 0: "same after a turn?" with `RBGRBG` making its half turn. Line 1: two stacked rows "84 ÷ 6 = 14" and "6 ÷ 3 = 2", labeled "full groups" and "smaller groups", then 16. Line 2: SignOff.

## Global rules
- 16 appears before sol1-total only in the intro chips (always beside an equal 15) and the neutral choices row. No highlight on C before sol1-total.
- No half turn is shown, and no ring that survives one (`RBGRBG`, `RGBRGB`), before sol1-two line 2 (as still fills from line 1). Never in the intro, question or Thumb.
- 90 (except choices) not before sol2-count line 2; 84, 14 and 2 special circles not before sol2-group. 11 and 30 only in the choices row and on their trap cards.
- 420, 12, 408, 51, 3, 54 only from their variant-sol lines.
- "Arrangement" = beads on numbered spots; "circle" = an arrangement with all its turns. Never label 90 "circles".
- Mirror images are joined only on the A 11 trap card; the case lists keep them as separate circles.
- Every number the voice says is on screen at that moment. Maths ≥ 48 px. Stage above y ≈ 860.
- Chapters: The question / Solution 1: place the reds first / Solution 2: count, then group / Common traps / Your turn: eight beads / Recap. Put their times at the CHAPTERS line in meta.json.
