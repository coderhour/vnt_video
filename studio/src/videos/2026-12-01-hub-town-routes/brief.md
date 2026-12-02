# Build brief: 2026-12-01-hub-town-routes

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-481` (difficulty 5). Answer **21** (fourth
choice, index 3). Variant (8 towns on the ring + hub, A and B straight across) answer **39**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Six towns sit around a ring road, with a town \(O\) in the middle joined to
each of them, as shown. How many routes go from \(A\) to \(B\) along the roads if no town is visited twice?"
Choices (in this order): 15, 17, 19, 21, 23.

Hook pattern: **person + question** ("Wren drives from A to B and never visits a town twice. How many routes?"). No size
claim, no method named, no choice ruled out.

## LETTER COLLISION (most important rule)
Towns are named A and B, and the choices are normally lettered A–E. The narration NEVER says "choice A/B…".
- Choice row: five value chips **without letters** (no A–E labels anywhere). The reveal highlights the **21** chip by value.
- Town letters always appear inside town circles (or as town chips in route strings), never next to a value chip.

## Figure: the wheel (counting figure, no lengths, so no off-scale issue)
Redraw the bank SVG (regular hexagon + hub; it is fine as a shape, nothing is measured). Main position, center (480, 500),
radius 290:
A (190, 500) · P (335, 249) · Q (625, 249) · B (770, 500) · R (625, 751) · S (335, 751) · hub O (480, 500).
Ring roads A–P, P–Q, Q–B, B–R, R–S, S–A; spokes O–each. Town circles r = 42, letter 48 px bold. A and B get a soft
primary-green ring (start / end); O in secondary purple `#7b61ff` (the hub). Roads 6 px grey `#9aa3ad`.
A route is shown by drawing its roads over in a thick (12 px) colored stroke that grows along the path (`evolvePath`
style), with the town letters of the route as a small chip string beside it (e.g. `A → P → O → B`). Never draw a route
that revisits a town. Keep a compact copy (scale 0.55) at top-left for solution scenes where the right side holds lists.

Variant wheel (8 towns): regular octagon, same center/radius, A at the left (190, 500), B at the right (770, 500), three
unlabelled towns on top and three on the bottom (small grey dots labelled only by position; do NOT add letters), hub O.

## Global rules
- Never show 21, a ✓ on the 21 chip, or `= 21` before sol1-total L3. The sum `2 + 5 + 8 + 6` appears on L1 WITHOUT `= 21`;
  L2 ("So the number of routes is…") shows nothing new; `= 21` + ✓ + chime at the end of L3.
- Pre-pause scenes (intro, question, asked, try1) show no route highlighted, no counts, no "2 skip", no "through the hub".
- Never show the variant's answer 39, its "7 ways", "6/5/4", "15" or "× 2" before variant-answer. The variant and try2
  cards show only the variant question and the octagon wheel (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (`2 + 5 + 8 + 6` then on the reveal `= 21` on the same row is fine; no `a = b = c` with a false link).
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the wheel, big, center-left; A and B pulse gently. A small pill "No town twice!" fades in on "never visits a
town twice". A faint dotted car icon / dot sits on A (optional). Numbers: none.

### question, 4 lines
Wheel stays left (scale 0.8, center ~ (420, 460)); the full prompt card appears on the right on L1 ("Hi, I'm Vantee.")
so the full question card AND the choice row are on screen by ~8 s (put the choice chips under the card from L1 already,
then pulse each on L4 as it is said).
- L2: highlight "Six towns … ring road" and "town O in the middle"; on the wheel, the ring glows, then the spokes.
- L3: highlight "no town is visited twice".
- L4: chips pulse one per value: 15, 17, 19, 21, 23.

### asked, 2 lines
- L1: the ring order A, P, Q, B, R, S lights up town by town around the wheel; a dashed line A–B across through O with tag
  "straight across". Numbers: none.
- L2: O's label gets a "hub" tag. Two rule rows: "Ends at B" and "No town twice (the hub too!)".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + wheel + chips visible.

### sol1-split (chapter "Solution 1: split at the hub"), 2 lines
Wheel center-left. Right side: a two-column tally board "skip the hub" | "through the hub".
- L1: board headers appear. Numbers: none.
- L2: draw A→P→Q→B (teal) then A→S→R→B (teal); under "skip the hub" two route chips, then `2`. Numbers: 2.

### sol1-entry, 2 lines
- L1: under "through the hub" the template `ring … → turn in → hub → … → B`. Animate one example only as a ghost arrow
  along A→P, then a spoke into O (no full route, no count).
- L2: entry towns light up as said: A, then P and S, then Q and R (three colors: A green, P/S purple, Q/R amber); B gets a
  red ✗ "route ends here". Numbers: none.

### sol1-fromA, 3 lines
- L1: route so far: just A→O (green spoke). P, Q, R, S get a "free" glow. Numbers: none.
- L2: draw the five ways on, one at a time as spoken, each as a chip: `O → B`; `O → Q → B`, `O → R → B`;
  `O → P → Q → B`, `O → S → R → B`. Numbers: none (the "two" in "two more roads" → show `2 roads` tag on the last pair).
- L3: row `1 + 2 + 2 = 5` and a green tag "5 ways on". Numbers: 1, 2, 2, 5.

### sol1-fromP, 3 lines
- L1: route A→P→O drawn (purple); A and P greyed "used". Numbers: none.
- L2: four chips one by one: `O → B`, `O → Q → B`, `O → R → B`, `O → S → R → B`; tag "4 ways on". Numbers: 4.
- L3: mirror: S flashes with A→S→O; row `2 × 4 = 8`. Numbers: 2, 4, 8.

### sol1-fromQ, 3 lines
- L1: route A→P→Q→O (amber); A, P, Q greyed. Numbers: none.
- L2: three chips: `O → B`, `O → R → B`, `O → S → R → B`; tag "3 ways on". Numbers: 3.
- L3: R flashes (A→S→R→O); row `2 × 3 = 6`. Numbers: 2, 3, 6.

### sol1-total, 3 lines
- L1: tally board summary: row `2 + 5 + 8 + 6` (each term colored by its group). Numbers: 2, 5, 8, 6.
- L2: nothing new (a short drum-roll pulse on the row).
- L3: `= 21` appears; the 21 chip turns green with a ✓ (the one strong motion beat). Chime at line end. Numbers: 21.

### sol2 (chapter "Solution 2: a way-in, way-out table"), 6 lines
A 5×5 grid. Rows = ways in: `A`, `A→P`, `A→P→Q`, `A→S`, `A→S→R` (labelled "in at A / P / Q / S / R").
Columns = ways out: `B`, `Q→B`, `P→Q→B`, `R→B`, `S→R→B` ("out at B / Q / P / R / S"). Cells ~110 px.
- L1: compact wheel top-left; a route splits into an "in" half and an "out" half on the wheel.
- L2: row labels appear (A, P, Q, S, R), then column labels (B, Q, P, R, S); then `5 × 5 = 25` and all cells fill grey.
  Numbers: 5, 25.
- L3: red ✗ cells: (in P, out P), then (in Q, out P), (in Q, out Q), each with the clashing town flashing red on the wheel.
- L4: mirror ✗ cells: (in S, out S), (in R, out S), (in R, out R); the top/bottom mixed blocks flash green "never clash";
  tag `6 crossed out`. Numbers: 6.
- L5: row `25 − 6 = 19`, then a second row `19 + 2 = 21` (green). Numbers: 25, 6, 19, 2, 21.
- L6: a "When to pick it" pill: "ways in and ways out easy to list". Numbers: none.

### traps (chapter "Common traps"), 6 lines
Red trap cards, one per wrong value, the value chip shown red (no letters).
- L1: card "19": row `21 − 2 = 19`, the two skip-routes fade out on the compact wheel. Numbers: 19, 2 (21 OK now).
- L2: card "15": the Q/R entries struck through on the tally; row `21 − 6 = 15`. Numbers: 15, 6.
- L3: card "17": Q entry with only `O → B` kept. Numbers: 17.
- L4: row `2 + 5 + 8 + 2 = 17` (the last 2 red); ghosted chips `O → R → B`, `O → S → R → B` labelled "lost". Numbers: 2, 5, 8, 17.
- L5: card "23": Q and R get a red "4 ways on" tag. Numbers: 23, 4.
- L6: on the wheel, A→P→Q→O with P greyed "used"; a red ✗ over the would-be `O → P …` way on; row `2 + 5 + 8 + 8 = 23`
  with tag "2 too many". Numbers: 2, 5, 8, 23.

### variant (chapter "Your turn: a variant"), 3 lines
Octagon wheel (see above), A and B labelled, hub O.
- L1: octagon fades in, spokes grow. Numbers: 8.
- L2: brackets "3 towns" above and "3 towns" below. Numbers: 3.
- L3: the question card "How many routes from A to B, no town twice?" Numbers: none.

### try2 (pause, hold 5) — octagon + question visible, no choices.

### variant-answer, 6 lines
- L1: two teal skip-routes (over, under); tally `2`. Numbers: 2.
- L2: spoke A→O; the 6 other ring towns glow; tag `1 + 6 = 7 ways on`. Numbers: 1, 6, 7.
- L3: route A→(top town 1)→O; tags "B: 1", "ahead on top: 2", "below: 3", then `1 + 2 + 3 = 6`. Numbers: 1, 2, 3, 6.
- L4: top towns 2 and 3 get tags `5` and `4`; row `6 + 5 + 4 = 15`. Numbers: 5, 4, 6, 15.
- L5: the bottom towns mirror the tags; row `2 + 7 + 2 × 15` (no result yet). Numbers: 2, 7, 15.
- L6: `= 39` (green), chime at line end. Numbers: 39.

### recap (chapter "Recap"), 2 lines
- L1: key-idea card: "Split at the hub. Count by where you turn in and turn out." with the wheel (hub glowing).
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Find the hub, count the routes!" />` (spoken sign-off:
  "Next time you look at a map, find the hub and count your own routes. Have a great trip!").

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook **"No Repeats?"** (96 px; does not reuse the title's words "towns", "hub", "routes");
the wheel big, A and B rings, one route (A→P→O→R→B) drawn in a bright stroke, no counts, no choices, no answer.

## Titles considered (title + thumb hook)
1. **6 Towns and a Hub: How Many Routes? | AMC 8 Counting** + "No Repeats?" ← picked: a number from the problem, the
   hub image, and "routes" = what parents search ("counting routes").
2. A to B Without Repeating a Town: How Many? | AMC 8 Counting + "Through the Middle?"
3. Ring Road + Center Town: Count the Routes | AMC 8 Counting + "No Town Twice?"
4. Wheel of Roads: Every Route From A to B | AMC 8 Counting Paths + "Skip the Hub?"
5. How Many Ways From A to B, No Town Twice? | AMC 8 Counting + "Hub or Ring?"
Runner-up 2 is clearer on the rule but longer and wordier; 1 reads in 35 chars on a phone.
