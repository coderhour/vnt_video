# Build brief: 2026-11-29-no-block-twice

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-478` (difficulty 5). Answer **20** (choice B,
`correct_index` 1). Variant (same grid, the up block from corner (1,1) to (1,2) closed) answer **12**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Leo walks from \(A\) to \(B\) and then back to \(A\). Going, he moves only
right or up; coming back, only left or down. He never walks along the same block of street twice. How many different
round trips can he make?"
Choices (in this order): A 10, B 20, C 40, D 90, E 100.

Hook pattern: **challenge question** ("To the far corner and back, never repeating a block. How many round trips?"), no
name, no size claim, no method named. Trap-first is out (the most tempting trap, 10, sits next to the answer).
**Full question card AND the answer-choice row must be on screen by ~8 s** (question L1–L2 at the latest).

Near-twin warning: `2026-11-29-round-trip-roads` (c1-474, a town map, "count the loops") is a different problem with a
similar theme. Don't reuse its visuals' wording ("loop", "journey", "There and Back").

## Grid figure (main, redraw; no off-scale concern)
Nothing in this problem is measured: no lengths, areas or labelled sizes, so no ruler can hint at the answer. Draw the
3-wide, 2-tall street grid (NOT square overall) with square cells, A bottom-left, B top-right, "up" = screen-up.
- Corner (x, y), x = 0..3, y = 0..2 → screen `(300 + 180x, 800 − 180y)`. A = (300, 800), B = (840, 440).
- 17 blocks: streets as rounded 10 px grey `#c9ccd1` lines, corners as 12 px dots. Labels "A" (below-left of A) and "B"
  (above-right of B), 56 px, bold.
- Routes are strings of R/U from A (e.g. `RRRUU` = right, right, right, up, up). Route out drawn in primary `#0cc281`,
  the way home in secondary `#7b61ff`, each as a 14 px line offset ±6 px from the street centre when both are on screen so
  corner-touching is visible. Animate a route by drawing it block by block from A (never tween through off-street points).
- **The middle block** = corners (1,1)–(2,1), screen (480, 620)–(660, 620). It is the shared block in sol2 (both cases).
- **The closed block (variant only)** = corners (1,1)–(1,2), screen (480, 620)–(480, 440): the up block one street in
  from the left, between the middle and top streets.
- Mini grids (for the list of 10 routes): same layout, unit 36 px, route stroke 6 px.
  Order of the 10 (two rows): up-first row `UURRR, URURR, URRUR, URRRU`; right-first row `RRRUU, RRURU, RURRU, RRUUR, RUURR, RURUR`.
  (This order matches the spoken counts 3,3,2,2 and 3,3,2,1,1,0.)

## Global rules
- Never show 20, "×2 = 20", a ✓ on the 20 chip, or a running total of the counts before sol1-list L8. Per-route counts
  appear only on the line that says them. The lead-in sol1-list L7 shows only the ten counts (no sum).
- Before the pause (intro, question, asked, try1): no route drawn, no "corner A has two blocks", no counts.
- Never show the variant's answer 12 or its "6 pairs" total before variant-answer L5/L6 (see there). The variant and try2
  cards show only the grid with the closed block and the question (no choices).
- Shown == said: numbers on screen per line = numbers spoken on that line (plus the grid, which has no numbers).
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`. A shared block flashes red.
- Answer reveals (sol1-list L8, variant-answer L6): chime at the END of the line. sol2 L10 "Twenty again!" gets a small
  green pop (no second big beat).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, ends before x ≈ 1880.

## TTS notes
- "Leo walks from A to B, then back to A." If the voice reads "a" as the article, reword minimally ("from corner A to
  corner B") and list the change. No line starts with a bare letter.
- "The zigzag, right, up, right, up, right, …" must keep all five moves.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the grid figure, big, centered (shift whole grid so it is centered at x ≈ 960 at scale 1.2). A small walking dot
at A. On "far corner" B pulses; on "and back" a curved double-arrow A ⇄ B over the grid (no route on the streets). On
"never repeating a block" one block flashes with a red ✕ tag reading "twice". No numbers.

### question, 4 lines
Grid slides to the left (positions as in "Grid figure"); the full prompt card appears on the right (x 1000–1860) on L1
("Hi, I'm Vantee."), together with the choice row under it (chips "A 10 … E 100"), so both are up by ~6 s.
- L2: highlight "A to B and then back to A" and "right or up".
- L3: highlight "left or down" and "never … the same block of street twice".
- L4: each choice chip (already visible) pops as it is said. Numbers: 10, 20, 40, 90, 100.

### asked, 2 lines
- L1: one block (bottom-left, corners (0,0)–(1,0)) glows green with a label "1 block". No numbers beyond the label.
- L2: two short demo strokes (green from the left, purple from below) meeting at corner (1,1): the corner gets a green ✓
  "corner: OK"; then the two strokes overlapping on one block: red ✕ "same block: no". (These are fragments, not full
  routes and not answers.)

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, prompt card + choice row + grid visible, calm.

### sol1-flip (chapter "Solution 1: cross off blocks"), 4 lines
- L1: draw one route, `RRRUU`, block by block, with labels "3 rights + 2 ups = 5 blocks". Numbers: 5, 3, 2.
- L2: five move slots `_ _ _ _ _`; two slots fill "U", the rest "R"; then the 10 mini grids appear in the two-row order,
  stepping in quickly. Label "10 routes". Numbers: 2, 5, 10.
- L3: the aha: a purple way-home route (`UURRR` walked B→A as left/down arrows) — then its arrows flip direction (A→B,
  right/up). Rule pill: "way home, backwards = a right-and-up route". No numbers.
- L4: the flipped purple route lands on its own mini grid in the list of 10 (highlight it). Numbers: 10.

### sol1-list, 8 lines
Big grid left, the 10 mini grids at right (x 1000–1860), each with an empty count bubble.
- L1: route out `RRRUU` in green on the big grid; its 5 blocks get crossed red ✕ marks one by one. Numbers: 5.
- L2: arrows: A's up block and B's left block glow green ("leave A going up", "reach B along the top street"). No numbers.
- L3: the three homes `UURRR`, `URURR`, `URRUR` slide in one at a time in purple on the big grid (one at a time, ghosts
  remain faint); bubble on `RRRUU` shows 3. Numbers: 3.
- L4: the zigzag `RURUR` in green; its crosses leave no purple route possible (try one, it hits a red ✕); bubble 0.
  Numbers: 0.
- L5: up-first row bubbles fill 3, 3, 2, 2 as said. Numbers: 4, 3, 3, 2, 2 ("4 routes" label on the row).
- L6: right-first row bubbles fill 3, 3, 2, 1, 1, 0 (the 0 already shown at L4 just glows). Numbers: 6, 3, 3, 2, 1, 1, 0.
- L7: all ten bubbles glow; a "+" between them. Show `3 + 3 + 2 + 2 + 3 + 3 + 2 + 1 + 1 + 0 =` with the result hidden.
  Numbers: the ten counts, 10 ("all ten").
- L8: `= 20` and the 20 choice chip turns green with ✓ (strong motion beat; chime at line end). Numbers: 20.

### sol2 (chapter "Solution 2: split at the corners"), 11 lines
Big grid center-left; a case panel on the right.
- L1: zoom/ring on corner A: its right block and up block glow, labels "right" and "up", and a text label "2 blocks". Numbers: 2.
- L2: green takes the right block, purple the up block (both short stubs); then same ring on B: one arrives from the left,
  one from below. No numbers.
- L3: labels "up-first route" (purple stub) and "right-first route" (green stub). No numbers.
- L4: Case 1 card: up-first ends → (arrives at B from the left), right-first ends ↑ (arrives from below). No numbers.
- L5: three up-first routes (`UURRR`, `URURR`, `URRUR`) as purple minis, three right-first (`RURRU`, `RRURU`, `RRRUU`)
  as green minis, a 3×3 table of pairs; row `3 × 3 = 9`. Numbers: 3, 3, 9.
- L6: the pair `URRUR` + `RURRU` drawn on the big grid: both use the middle block, which flashes red; that table cell
  gets a red ✕. Row `9 − 1 = 8`. Numbers: 1, 8 ("one pair", "eight").
- L7: Case 2 card: up-first ends ↑ → only `URRRU`, drawn running along the whole middle street (y = 1). No numbers.
- L8: right-first routes ending → : `RUURR`, `RRUUR`, `RURUR` (green minis); the zigzag `RURUR` with `URRRU` flashes
  the middle block red, ✕. Label "2 work". Numbers: 3, 2.
- L9: row `8 + 2 = 10 pairs`, then "× 2" with a swap icon (green ⇄ purple: either route can go out). Do NOT show "= 20"
  yet. Numbers: 8, 2, 10.
- L10: `10 × 2 = 20` with a small green pop. Numbers: 20 (10 and 2 already shown).
- L11: "When to use it" pill: "Every route must pass through the same few corner blocks". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice value; the voiced card full opacity, others dimmed.
- L1 (10): the 10 mini routes, only green, with a "ways home?" tag. Numbers: 10.
- L2 (10, second story): `10 pairs` with the "× 2" from sol2 struck/missing. Numbers: 10.
- L3 (100): row `10 × 10 = 100`; on the big grid one pair that shares blocks (`RRRUU` with itself: same route
  home) flashes red. Numbers: 100 (and 10, 10 in the row).
- L4 (90): row `10 × 9 = 90` with tag "only bans the same route". Numbers: 90, 10, 9.
- L5: big grid: `RRRUU` (green) and `RURRU` (purple) both start on block (0,0)–(1,0), which flashes red. No numbers.
- L6 (40): row `10 × 2 × 2 = 40`; the second "× 2" struck red, tag "already counted". Numbers: 40, 10.

### variant (chapter "Your turn: a closed block"), 2 lines
Same grid; on L1 ("the block marked here") the closed block (480,620)–(480,440) gets a roadwork barrier icon and a red
dashed stroke, label "closed". L2: "How many round trips?" card. No choices, no counts. No numbers.

### try2 (pause, hold 5)
PauseCard over the variant grid (barrier visible). Countdown 5.

### variant-answer (chapter "A closed block: the answer"), 6 lines
Mirror the sol2 case panel (same mini order), barrier on the big grid throughout.
- L1: case 1 up-first minis (`UURRR`, `URURR`, `URRUR`): `URURR` runs up the closed block → struck red. Label "2 left".
  Numbers: 1, 2.
- L2: right-first minis (`RURRU`, `RRURU`, `RRRUU`), all three green ✓ (none touch the barrier). A 2×3 pair table; row
  `2 × 3 = 6 pairs`. Numbers: 3, 2, 3, 6.
- L3: the cell `URRUR` + `RURRU` gets a red ✕ (middle block flashes red on the big grid, as in sol2); row `6 − 1 = 5`.
  Numbers: 5 (and 6, 1 in the row).
- L4: case 2: `URRRU` drawn (it misses the barrier); its two good partners from sol2, `RUURR` and `RRUUR`, shown as
  minis; `RUURR` runs up the closed block → struck red. Label "1 pair". Numbers: 2, 1.
- L5: row `5 + 1 = 6 pairs`, then `× 2` (result hidden). Numbers: 5, 1, 6, 2.
- L6: `= 12` and a green "12 round trips" badge (chime at line end). Numbers: 12.

### recap (chapter "Recap"), 3 lines
- L1: card "Walk the way home backwards → it's a second route out" (purple route flipping arrows on a mini grid). No numbers.
- L2: card "Count pairs that share no block. Split the cases at the corners." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the walk!" />`.
  Spoken sign-off: "Map out a few streets near your home, and count your own round trips. Enjoy the walk!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Home a New Way?"** (shares no word with the title). Figure: the 3×2 grid big, A
and B labels, one green route out (`RRRUU`) and one purple way home (`UURRR`, arrows pointing left/down) so the two routes
visibly avoid each other. Never 20, no counts, no choice row.

## Title + thumb options (picked: 1)
1. `3×2 Grid Out and Back, No Block Twice | AMC 8 Grid Paths` (56) + "Home a New Way?"
2. `Out and Back, Never the Same Block | AMC 8 Counting` (51) + "Count the Trips?"
3. `Walk to B and Back, No Block Twice | AMC 8 Grid Paths` (53) + "Never Retrace?"
4. `A to B and Home, Never the Same Block | AMC 8 Counting` (54) + "Different Way Home?"
5. `3×2 Street Grid Round Trips: How Many? | AMC 8 Counting` (55) + "No Repeats!"
1 beat 2: the grid size is a concrete number from the problem and "Grid Paths" matches what parents search
("AMC 8 grid paths"); "round trip" (the other main query) is in description line 1. Avoided "Round Trip"/"There and Back"
in the title because the near-twin `round-trip-roads` uses them.
