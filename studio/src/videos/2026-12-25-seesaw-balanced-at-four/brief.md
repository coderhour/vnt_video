# Builder brief: 2026-12-25-seesaw-balanced-at-four

Question `amc_practice_amc10_counting_template:c5-113`: How many nonempty subsets of \(\{1,2,3,\ldots,12\}\) have an average of exactly \(4\)?
Choices: (A) 15 (B) 16 (C) 30 (D) 31 (E) 32. Answer **D, 31**. Variant: same pool, average exactly 10 → **9**. `verify.py` asserts every number and list below.
Core trick: shift every number by the target average, so "average = 4" becomes "steps below 4 = steps above 4" (sum zero); 4 itself is free; drop the empty set.
Hook pattern: surprise (a group containing 11 can never average 4). It pays off at sol1-low L2.
Sign-off "See you at the next one!". No duplicate found (other subset videos use divisibility, spacing or products, not a fixed average).
Line refs L0, L1… are 0-based, as in narration.json.

## Title + thumb hook pairs
1. **"Subsets That Average Exactly 4: How Many? | AMC 10 Counting" + "Why Not 11?"** (chosen)
2. "Why 11 Can Never Join This Group | AMC 10 Counting" + "Average 4?"
3. "Balance the Seesaw at 4 | AMC 10 Subsets Problem" + "How Many Ways?"
4. "Average 4, Numbers 1 to 12 | AMC 10 Counting" + "Think It's 32?"
5. "Don't Forget the 4 Itself! | AMC 10 Counting Subsets" + "Not 30!"
Pair 1 beats the runner-up (2): its title has the words people search for (subsets, average, counting), and the thumb keeps the surprise.

## Visual language
- Colours: below 4 = purple `#7b61ff`, above 4 = amber `#f5a524`, the balance number = green `#0cc281`. Good `#21c45d`, bad `#ef4343`.
- **Big seesaw** (intro, sol1-balance, sol1-low): number n at x = 300 + 120(n − 1), so 1 → 300, 4 → 660, 12 → 1620. Beam y 560, tiles 96 × 96 sitting on it (center y 508),
  fulcrum triangle with its tip at (660, 566). Tick labels 1–12 under the beam at y 625, 48 px (put label 4 INSIDE or below the fulcrum, y 700, so it isn't covered).
  Every tile weighs the same and the beam itself weighs nothing: only the distance from 4 matters. Never draw heavier or bigger tiles.
- Step arrows: arcs from the fulcrum to a tile, labelled with the number of steps ("3 steps").
- Tilt: level only when steps below = steps above. Otherwise tip toward the side with more steps, at most 6°, tiles and ticks turning with the beam. Low numbers are on the LEFT.
- **Small seesaw** (sol1-match): x = 90 + 68(n − 1), so 4 → 294, 12 → 838; beam y 480, tiles 60 × 60.
- Groups are always numbers from the list (chips), steps are written "n steps" or in the "steps" column. Never mix them up: 5 the number is 1 step above.
- Maths ≥ 48 px, everything above y ≈ 860, captions 2 lines.

## Scenes
**intro** (L0–L1): from frame 0 the big seesaw with tiles 1–12 in a tray row above it (y 250, same x), and the pill "average = 4". L0: 1, 2 and 3 drop onto the beam, which tips left (6 steps below, 0 above).
L1: the 11 drops on, the beam tips right (6 below, 7 above); red ✗ on the 11 and the note "1 + 2 + 3 + 11 = 17, not 16". No counts.

**question** (L0–L3): full question card from L0, in the bank's words: "How many nonempty subsets of {1, 2, 3, …, 12} have an average of exactly 4?" L1 mark the set. L2 mark "nonempty subsets", then "average of exactly 4". L3 choice row (`Choices` + `<Tex>`), each lighting as read, none favoured.

**asked**: L0 tiles 1–12 in a row, three lift out into a loop labelled "subset"; an empty loop gets a red ✗ and the tag "nonempty". L1 chips 1, 2, 9, then `1 + 2 + 9 = 12`, then `12 ÷ 3 = 4` ✓. Do NOT hint that {4} alone works: it is trap C.

**try1** (pause, hold 5): question card and choices visible, `<Countdown seconds={5}>`.

**sol1-balance** (big seesaw):
- L0: empty beam, fulcrum glows at 4. L1: tiles 1, 2, 9 land as spoken, each with its arc: "3 steps", "2 steps", "5 steps". Hold the beam level while they land (locked, a small peg) and free it on L2.
- L2: `3 + 2 = 5` in purple at top left, `5` in amber at top right, an "=" between them; the beam stays level, "balanced" pill.
- L3: on the side, `1 = 4 − 3`, `2 = 4 − 2`, `9 = 4 + 5`. L4: `1 + 2 + 9 = 4 + 4 + 4 − 3 − 2 + 5`, the −3, −2 and +5 cancel (strike all three together), leaving `4 + 4 + 4 = 12`, `average = 4`.
- L5: swap the 9 for an 8 (4 steps above): the beam tips left, `5 ≠ 4`, `1 + 2 + 8 = 11`, "average not 4".

**sol1-low** (big seesaw): L0 tiles 1, 2, 3 light purple; bracket "short side". L1 all three on, arcs 3, 2, 1, `3 + 2 + 1 = 6`, "most possible". L2 the 11 with a 7-step arc, `7 > 6`, red ✗; then the 12, `8 > 6`, red ✗. 11 and 12 grey out and stay grey in Solution 1. L3 the 4 slides off to a "waiting" slot at top right.

**sol1-match**: small seesaw on the left, table on the right. Header y 120, eight rows with centers y = 190 + 76i (last 722).
Columns: low group chips from x 930 (56 px chips), "steps" at x 1170, high groups from x 1250 (24 px between groups), "ways" at x 1840. One row per line; the seesaw shows each balanced group in turn.

| line | low group | steps | high groups | ways |
|---|---|---|---|---|
| L0 | none | 0 | none | 1 |
| L1 | 3 | 1 | 5 | 1 |
| L2 | 2 | 2 | 6 | 1 |
| L3 | 1 | 3 | 7 · 5,6 | 2 |
| L4 | 2,3 | 3 | 7 · 5,6 | 2 |
| L5 | 1,3 | 4 | 8 · 5,7 | 2 |
| L6 | 1,2 | 5 | 9 · 5,8 · 6,7 | 3 |
| L7 | 1,2,3 | 6 | 10 · 5,9 · 6,8 · 5,6,7 | 4 |

L0: ring the row "empty group" in a dashed outline that stays visible. L2: a ghost "5, 5" struck red. L4: link the high groups of rows L3 and L4 (same steps).
Swap groups on the seesaw by a cut or by lifting the tiles off; never slide a tile through other numbers.

**sol1-four**: L0 the ways column leaves the table: `1 + 1 + 1 + 2 + 2 + 2 + 3 + 4 = 16`. L1 the 4 comes back and lands on the fulcrum, tag "0 steps", beam stays level.
L2 two columns "without 4" and "with 4", 16 dots each, two example rows (1, 7 → 1, 4, 7 and empty → 4); `16 × 2 = 32`. L3 the dashed empty group in the "without 4" column turns red and leaves; `32 − 1 =` with an empty slot. L4 `31` (`Answer`, chime at the END of the line), choice D green.

**sol2-small / sol2-middle / sol2-big**: one shared board of 7 columns that keeps filling (sizes 1–7). Column centers x = 170, 330, 520, 760, 1040, 1350, 1680; header "size" y 130, needed total y 185; list rows y = 250 + 58i at 48 px (max 9 rows, last 714), counts at y 800.
- sol2-small L1: totals 4, 8, 12, 16, 20, 24, 28 appear under the sizes (`4 × size`), the 8 and 12 light as spoken. L2: size 1: 4 → **1**. Size 2: 1 7 / 2 6 / 3 5 → **3**.
- sol2-middle: colour each row by its first number (1 purple, 2 amber, 3 green), and pop the small sums next to the counts.
  L0 size 3: 1 2 9 / 1 3 8 / 1 4 7 / 1 5 6 / 2 3 7 / 2 4 6 / 3 4 5; `4 + 2 + 1` = **7**.
  L1 size 4: 1 2 3 10 / 1 2 4 9 / 1 2 5 8 / 1 2 6 7 / 1 3 4 8 / 1 3 5 7 / 1 4 5 6 / 2 3 4 7 / 2 3 5 6; `7 + 2` = **9**.
  L2 size 5: 1 2 3 4 10 / 1 2 3 5 9 / 1 2 3 6 8 / 1 2 4 5 8 / 1 2 4 6 7 / 1 3 4 5 7 / 2 3 4 5 6; `6 + 1` = **7**.
- sol2-big L0 size 6: 1 2 3 4 5 9 / 1 2 3 4 6 8 / 1 2 3 5 6 7 → **3**, underline the shared 1 2 3. L1 size 7: 1 2 3 4 5 6 7, `= 28` → **1**.
  L2 a floating card "size 8" in the empty space under columns 6–7 (y 450–720): `1 + 2 + … + 8 = 36`, `36 ÷ 8 = 4.5`, red ✗ "more numbers: even higher".
  L3 the counts light in turn: `1 + 3 + 7 + 9 + 7 + 3 + 1 = 31` ✓ (the 31 lands at the end of the line). L4 two tip cards: "Seesaw: 8 rows" and "By size: a check".

**traps** (one red card per wrong choice): L0 A 15: `16 − 1 = 15`, "4 never used". L1 B 16: `1 + 1 + 1 + 2 + 2 + 2 + 3 + 4 = 16`, "stopped here", the 4 still in its waiting slot.
L2 C 30: `15 × 2 = 30`, then the lone chip 4 in a dashed red outline, "missed!". L3 E 32: `16 × 2 = 32`, an empty loop with ✗ "0 numbers, no average".

**variant**: card "How many nonempty subsets of {1, 2, 3, …, 12} have an average of exactly 10?" L0 marks the 10, L1 marks "How many".
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-answer**: small seesaw on the left with the fulcrum at 10 (x = 702), colours as before (below purple, above amber); table on the right with the SHORT side first: above, steps, below, ways.
L0: 11 and 12 light up, steps 1 and 2. L1 three rows: none | 0 | none | 1; 11 | 1 | 9 | 1; 12 | 2 | 8 | 1. L2 row: 11, 12 | 3 | 7 · 8,9 | 2.
L3 `1 + 1 + 1 + 2 = 5`, then the 10 lands on the fulcrum, `5 × 2 = 10`. L4 `10 − 1 = 9`: the 9 lands at the END of the line with the chime.
During the scene's hold, show the nine groups: 10 / 9 11 / 9 10 11 / 8 12 / 8 10 12 / 7 11 12 / 7 10 11 12 / 8 9 11 12 / 8 9 10 11 12.

**recap**: L0 the big seesaw with the balance point labelled "the average you want", "steps below = steps above". L1 three check chips: "short side first", "middle number: in or out", "empty group: out".
L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- 31 only in the choice row before sol1-four L4; never tint or enlarge D before then. 16 as a count never before sol1-four L0 (the needed total 16 in solution 2 is fine), 32 never before sol1-four L2 (both are in the choice row, unmarked).
- {4} alone never appears before sol1-four L2.
- The variant's 9 as an answer, and its groups, never before variant-answer.
- The beam is level only for balanced groups (or while visibly locked in sol1-balance L1).

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Why Not 11?"** at 96 px, the 11 in red `#ef4343`. Figure: the big seesaw tipped right (at most 6°), fulcrum labelled 4, purple tiles 1, 2, 3 on the left, a red-outlined tile 11 on the right, distances to scale.
Never 31, no choice row, no captions.
