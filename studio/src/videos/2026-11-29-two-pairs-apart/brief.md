# Build brief: 2026-11-29-two-pairs-apart

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-222` (difficulty 5, probability). Answer **1/3**
(choice D, index 3). Variant (six friends, six chairs, same two rules) answer **2/5**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and the `captions` overrides write fractions as `1/2` etc. (keep them; if you
reword a line, update its override key too). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Five friends sit at random around a round table with five chairs, with every
seating equally likely. What is the probability that Ann does not sit next to Ben and Cal does not sit next to Dee?"
Choices (in this order, KaTeX `\dfrac`): A 1/6, B 1/5, C 1/4, D 1/3, E 1/2.

Hook pattern: **question / guess prompt** ("Seat five friends at random. What are the odds both rival pairs sit apart?").
Not trap-first (the main trap 1/4 sits right next to the answer). No size claim, no method named.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: bring both in on question L1 ("Hi, I'm Vantee."). L4 only
  pulses each chip as it's read.
- Never show 1/3 as a result, a ✓ on chip D, "8 good", "8/24" or a "× 2/3 =" result before sol1-multiply L3. The pre-pause
  scenes (intro → try1) show no fraction other than the five choice chips, and no 2/4, 2/3, 24.
- sol2 must not show 8 or 8/24 before sol2-count L4, nor the 1/3 result before sol2-count L6.
- Never show the variant's 2/5, 3/5, 4/6 or 2/3 before variant-answer; the variant and try2 cards show only the variant
  question (no choices). 2/5 appears only on variant-answer L6.
- Shown == said: the numbers listed per line are the only NEW numbers on that line.
- No scale issue: the problem has no lengths or areas. Seats are evenly spaced (regular pentagon / hexagon).
- The fifth friend is unnamed in the bank; the narration names her **Eve** from asked L2 on. Before that, draw her chip as a
  grey "?" chip; it becomes a grey "Eve" chip on asked L2.
- Letter clash: friend chips show **names** ("Ann", "Ben", "Cal", "Dee", "Eve"), never single letters, because the choice
  chips are lettered A–E.
- Pair colors: **purple `#7b61ff`** for Ann/Ben, **amber `#f59e0b`** for Cal/Dee, Eve grey `#9ca3af`. Green `#21c45d` =
  allowed/good, red `#ef4343` = forbidden touch / traps.
- Fractions with `\dfrac`, digits ≥ 48 px. Answer reveals (sol1-multiply L3, sol2-count L6, variant-answer L6): chime at the
  END of the line.

## Shared visual: the round table
Round table = circle center (960, 450), radius ~170, light warm fill. Seats = circles r ≈ 62 on a ring of radius 270:
- 5 seats (seat k at angle −90° + 72k, clockwise): k0 (960,180) top, k1 (1217,367), k2 (1119,668), k3 (801,668), k4 (703,367).
- 6 seats (variant, −90° + 60k): h0 (960,180), h1 (1194,315), h2 (1194,585), h3 (960,720), h4 (726,585), h5 (726,315).
An empty seat is a light grey ring; a filled seat shows the friend's name chip in the pair color. "Touching" = neighbors on
the ring; show a touch with a short arc between the two seat circles (red when it is a forbidden touch).
In solution scenes, shift the table left (center ≈ (620, 450), scale 0.85; recompute seats from the same angles) and use the
right half (x 1100–1880) for rows.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 5-seat table with five name chips (Ann, Ben purple; Cal, Dee amber; "?" grey) shuffling into seats (seeded,
deterministic, stepping seat to seat, never between seats). Top-right badges "Ann ✕ Ben", "Cal ✕ Dee" in red outline.
Numbers: 5.

### question, 4 lines
Table shrinks to the left (center (480, 430), scale 0.7); prompt card on the right (x 860–1880) + choice row under it
(A–E chips, `\dfrac`), both in on L1.
- L2: highlight "around a round table with five chairs" and "every seating equally likely". Numbers: 5.
- L3: highlight "Ann does not sit next to Ben" (purple) and "Cal does not sit next to Dee" (amber).
- L4: pulse each choice chip as read: 1/6, 1/5, 1/4, 1/3, 1/2.

### asked, 2 lines
Right panel "Two rules": L1 rows "Ben ✕ next to Ann" (purple), "Cal ✕ next to Dee" (amber). Numbers: 2.
L2: an "AND: both at once" tag; the "?" chip morphs into a grey "Eve" chip labelled "no rule".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-ben (chapter "Solution 1: one rule at a time"), 4 lines
Table left, all seats empty.
- L1: a soft rotation of the empty table (spinning changes nothing), then Ann's chip drops into the top seat k0.
- L2: the four empty seats k1–k4 glow; a "4 seats" counter. Numbers: 4.
- L3: k1 and k4 turn red (red arcs k0–k1, k0–k4, label "2 touch Ann"); k2 and k3 turn green ("2 across"). Numbers: 2, 2.
- L4: row `\dfrac{2}{4} = \dfrac{1}{2}` with the label "Ben not next to Ann". Numbers: 2, 4, 1, 2.

### sol1-caldee, 4 lines
- L1: Ben's chip drops into k2. A dashed mirror line through k0 and the table center briefly shows a ghost Ben at k3
  ("same by mirror"), then the ghost fades.
- L2: the three empty seats k1, k3, k4 glow; Eve's grey chip waits at the side. Numbers: 3, 2.
- L3: step through the three seat pairs on the table, one highlight at a time: {k1,k3}, {k1,k4}, then {k3,k4}; on "Only this
  one", {k3,k4} turns red with a red arc ("side by side"); the other two get green "gap" ticks. Numbers: 2, 3.
- L4: row `\dfrac{2}{3}` with the label "Cal and Dee apart". Numbers: 2, 3.

### sol1-multiply, 3 lines
- L1: row `\dfrac{1}{2} \times \dfrac{2}{3}` (no result yet). Numbers: 1, 2, 2, 3.
- L2: add "=" and a "?" box. No new numbers.
- L3: `= \dfrac{1}{3}` in green; chip D turns green with ✓ (the one strong motion beat). Chime at line end. Numbers: 1, 3.

### sol2-row (chapter "Solution 2: seat Eve first"), 4 lines
- L1: fresh table; Eve's grey chip drops into the top seat k0. No numbers.
- L2: arcs Eve–k1 and Eve–k4 (her 2 neighbors); a dotted line k1…k4 with a red "✕ not touching" (two seats sit between
  them). Then the four seats k1, k2, k3, k4 slide into a straight row of four boxes (center x ≈ 1490, y ≈ 450, 150 px apart)
  in that order, and the table fades. Numbers: 2, 4.
- L3: row `4 × 3 × 2 × 1 = 24`, built factor by factor. Numbers: 4, 3, 2, 1, 24.
- L4: seat labels 1–4 under the boxes; three green brackets for the apart pairs (1,3), (2,4), (1,4), one per spoken pair.
  Numbers: 1, 3, 2, 4, 1, 4.

### sol2-count, 7 lines
- L1: Ann, Ben in seats 1 and 4; Cal, Dee in 2 and 3 with a red touch mark; stamp "fails ✕". No new numbers (the "two
  ends" / "two middle" are said as words: show "2 ends", "2 middle" labels). Numbers: 2, 2.
- L2: the row fills purple, amber, purple, amber (e.g. Ann Cal Ben Dee), stepping one slot per spoken "pair". No numbers.
- L3: the second pattern amber, purple, amber, purple slides in below; label "2 patterns"; then swap arrows over the purple
  pair and over the amber pair. Numbers: 2.
- L4: row `2 × 2 × 2 = 8` good "out of 24". Numbers: 2, 2, 2, 8, 24.
- L5: row `\dfrac{8}{24} =` with a "?" box. Numbers: 8, 24.
- L6: `= \dfrac{1}{3}`, green, with a "same answer!" tag (chime at line end). Numbers: 1, 3.
- L7: "When to use it" pill: "Someone with no rule? Seat them first → the circle becomes a row." No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, the others dimmed.
- L1 (E, 1/2): card with only the `\dfrac{1}{2}` Ben step; the Cal–Dee row greyed with "forgotten!". Numbers: 1/2.
- L2 (C, 1/4): row `\dfrac{1}{2} \times \dfrac{1}{2} = \dfrac{1}{4}` in red (trap product, true arithmetic, no strike on
  the equals; strike the second 1/2 and write 2/3 beside it in green); a mini 3-seat picture "2 of 3 pairs work".
  Numbers: 1/4, 1/2, 3, 2, 3.
- L3 (A, 1/6): row `\dfrac{1}{2} \times \dfrac{1}{3} = \dfrac{1}{6}`, the `\dfrac{1}{3}` labelled "chance they DO touch". Numbers: 1/6, 1/3.
- L4 (B, 1/5): mini table with Ann seated and "4 seats left for Ben", a struck "5". Numbers: 1/5, 5, 4, 5.
- L5: the two step fractions `\dfrac{2}{4}` and `\dfrac{2}{3}` with their bottoms 4 and 3 circled, and "never 5". Numbers: 4, 3, 5.
(Trap math is checked in verify.py. The bank's choice_notes give E and C; A and B are worded "what you'd get if" / "might come from".)

### variant (chapter "Your turn: six chairs"), 2 lines
6-seat table (hexagon coordinates above) with six chips floating (Ann, Ben purple; Cal, Dee amber; two grey "?").
L1: "6 chairs" tag. L2: badges "Ann ✕ Ben", "Cal ✕ Dee". Numbers: 6. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Six chairs: the answer"), 6 lines
- L1: Ann at h0; five empty seats glow; h1, h5 red (touch), h2, h3, h4 green; row `\dfrac{3}{5}`. Numbers: 5, 3, 3/5.
- L2: Ben on a green seat (h2); "4 seats left", "6 pairs". Numbers: 4, 6.
- L3: two small hex tables side by side. Left: Ben "2 seats away" at h2 → empty h1, h3, h4, h5; red touching pairs h3–h4 and
  h4–h5. Right: Ben "straight across" at h3 → empty h1, h2, h4, h5; red touching pairs h1–h2 and h4–h5. Label each "2 touch".
  Numbers: 2, 2.
- L4: row `\dfrac{4}{6} = \dfrac{2}{3}`. Numbers: 4, 6, 2, 3.
- L5: row `\dfrac{3}{5} \times \dfrac{2}{3} =` "?". Numbers: 3, 5, 2, 3.
- L6: `\dfrac{2}{5}` green badge (chime at line end). Numbers: 2, 5.

### recap (chapter "Recap"), 3 lines
- L1: card "One rule at a time, given the seats already filled → multiply the chances." No numbers.
- L2: card "No rule? Seat that friend first: the circle becomes a row." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the meal!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Who Sits Where?"**. Figure: the 5-seat round table, big, with name chips Ann, Ben
(purple), Cal, Dee (amber), one grey "?" seat, and two red "✕" badges (Ann ✕ Ben, Cal ✕ Dee). Never 1/3, no choice row, no 2/3.

## Title + thumb pairs (picked: 1)
1. `Round Table: Keep 2 Pairs Apart? | AMC 8 Probability` (52) / thumb "Who Sits Where?". **Picked**: the puzzle in 33
   chars with "round table" as search words; the thumb gives a different promise with no shared word.
2. `Two Rival Pairs at a Round Table: Odds? | AMC 8 Probability` (59) / "Keep Them Away?" (runner-up: "Odds?" spends the
   hook on a generic word, and it's at the 60-char edge).
3. `5 Friends, Random Seats: Both Pairs Apart? | AMC 8 Probability` (62, too long) / "Odds of Peace?"
4. `Ben Can't Sit by Ann, Cal Can't Sit by Dee | AMC 8 Probability` (63, too long; "Ann" already used this batch) / "Random Seats?"
5. `Random Round Table, Two "No Neighbor" Rules | AMC 8 Probability` (63, too long) / "Who Sits Where?"
Query test: "AMC 8 probability round table", "probability not next to each other round table", "seating probability problem":
"Round Table" and "AMC 8 Probability" are in the title; "not sit next to", "seating", "probability" in description lines 1 and 3.
