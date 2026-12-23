# Build brief: 2026-12-21-couples-side-by-side

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-195` (difficulty 5). Answer **16** (choice C,
index 2). Variant (two couples + two single friends, six-chair round table, couples together, turns count as the same)
answer **24** (not one of the choices).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for lines whose "one" / chair pairs must show as digits.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Three couples sit around a round table with six chairs. Seatings that are
rotations of each other count as the same. Each couple must sit next to each other. How many seatings are there?"
Choices (in this order): A 8, B 12, C 16, D 48, E 96.

Hook pattern: **surprise claim** ("At Kirsten's round table, chair one and chair six sit side by side."): a true fact that
sounds odd (the table wraps around). No size claim, no method named, no choice ruled out. It pays off in Solution 3
(the pairing 6-1).

## Near-twins (keep visuals different, space them when publishing)
- `2026-12-21-couples-round-table` (THIS batch, c1-219): three couples, round table, partners **apart** (answer 32). Its
  sol1-three computes our 16 as an inclusion-exclusion step ("three blocks, fix one, two ways, eight flips"). Its names
  are Hazel, Ivy/Ian, Nora/Ned, Tess/Tom, its look is a fixed-block circle. Ours: names Kirsten/Max, Lena/Paul, Gina/Ted,
  couple colours (below), the "curved row" unrolling in Sol 1, the two chair pairings in Sol 3. Don't copy its scenes.
- `2026-11-18-boys-girls-round-table` (c1-208): round table, rotations, Leo next to Zoe. Its intro says "Spin the
  table…" — we avoid the word "spin" entirely (we say "turn").

## Global rules
- Never show 16, a ✓ on the 16 chip, or "2 × 2 × 2 × 2 = 16" before sol1-count L4 ("Sixteen! Choice C."). L3 ("So the
  number of seatings is…") shows `2 × 2 × 2 × 2 =` with an empty box at most. Chime at the END of sol1-count L4.
- Pre-pause scenes (intro, question, asked, try1): no blocks/ties, no "× 2", no flips, no row unrolling, no chair
  pairing. Only the table, chairs, the people (from asked L1) and the two highlighted chairs 1 and 6 in the intro.
- Never show the variant answer 24, "6 × 4", "4 things" or blocks for the variant before variant-answer. The variant and
  try2 cards show only the variant question (no choices). Variant answer reveal = variant-answer L4, chime at its end.
- Shown == said: each line's numbers below are the full set of NEW numbers on screen for that line.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, one idea per row, use `\dfrac`
  (never `\tfrac`). No chained equations (`2 × 8 = 16` and `96 ÷ 6 = 16` on separate rows; never `2×6×8=96÷6=16`).
- Trap cards red `#ef4343`; correct counts green `#21c45d`.
- The word "spin" never appears on screen; use "turn".
- No lengths anywhere, so no off-scale concern; but keep the six chairs evenly spaced (regular hexagon), so no pair of
  chairs looks closer than another.

## Shared visual: the round table
- Table: circle center (960, 470), radius 150, fill `#f3efe6`, soft shadow.
- Six chairs: circles radius 50 on a ring of radius 250 around the center, at angles (clockwise from top, screen
  coords) 0°, 60°, 120°, 180°, 240°, 300°. Chair k (k = 1..6) at angle (k−1)·60°: chair 1 top (960, 220), chair 2
  upper right (1177, 345), chair 3 lower right (1177, 595), chair 4 bottom (960, 720), chair 5 lower left (743, 595),
  chair 6 upper left (743, 345). Chair numbers are shown ONLY in the intro (1 and 6) and in Solution 3.
- People = round name chips (initial + name below, 28 px name). Couple colours: Kirsten & Max teal `#0cc281`,
  Lena & Paul violet `#7b61ff`, Gina & Ted amber `#f5a524`.
- "Touch" link: a short thick arc of the couple colour hugging the outside between two neighbouring chairs.
- Default solution seating (used in Sol 1/2 visuals): Kirsten 1, Max 2, Lena 3, Paul 4, Gina 5, Ted 6.
- Moving people: step chair to chair (no tween through the table centre).
- When the table is used beside equations, scale 0.75 and move to the left half (center x ≈ 560).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the table with six empty chairs, center stage. On "chair one" chair 1 glows teal with label "1"; on "chair six"
chair 6 glows with label "6"; on "side by side" a bright arc links chairs 6 and 1 across the top (small pulse). Numbers: 1, 6.

### question, 5 lines
The full prompt card + choice row appear at L1 start (~4 s), so both are on screen by ~8 s. Table shrinks to the left
(scale 0.6, center x ≈ 430), card on the right (x 820–1860). Remove the 1/6 labels.
- L1 "Hi, I'm Vantee.": card + choice chips (A 8 · B 12 · C 16 · D 48 · E 96) all visible already.
- L2: highlight "Three couples" and "six chairs". Numbers: 3, 6.
- L3: highlight "rotations … count as the same".
- L4: highlight "next to each other" and "How many seatings".
- L5: pulse each chip as it is read. Numbers: 8, 12, 16, 48, 96 (on the chips only, already visible).

### asked, 2 lines
Table back to center-left (scale 0.85, center x ≈ 700); right panel "What we know".
- L1: the six people drop into chairs one at a time in the default seating, each couple in its colour; a legend on the
  right: three coloured pairs "Kirsten + Max", "Lena + Paul", "Gina + Ted".
- L2: panel row "Partners must touch" (the three touch-arcs draw). Then row "Everyone moves 1 chair over = same seating":
  all six chips step one chair clockwise together (one step), a ghost of the old seating fades, and an "=" badge
  "same seating". Numbers: 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-fix (chapter "Solution 1: seat by seat"), 3 lines
Table at left-center (scale 0.8, center x ≈ 640), chairs empty. Right side: a "factor bar" that will collect the
choices (four empty slots `□ × □ × □ × □`, slots appear only as each choice is said — start with none).
- L1: Kirsten's chip appears beside the table.
- L2: she drops into the top chair; a small lock icon on the top chair + caption chip "turned so she's on top".
- L3 ("on one side or the other"): two ghost Max chips blink in the two chairs beside her (screen-right chair 2 and screen-left chair 6); first factor slot
  fills "2" with tag "Max's side". Numbers: 2.

### sol1-row, 4 lines
- L1 ("just clockwise"): Max settles in chair 2 (screen-right of the top chair; a small clockwise arrow). The four empty chairs (3, 4, 5, 6) get a dashed curved band along the ring and
  small row tags "1st 2nd 3rd 4th" (ordinal tags, not chair numbers). Optional beat: the band "unrolls" into a straight
  row of 4 seats under the table for the next lines. Numbers: 4.
- L2: 1st seat glows; its two neighbours highlighted: Max (red ✗ "taken") and the 2nd seat (green "open").
- L3: a "?" person in the 1st seat, a link arrow to the 2nd seat with the same colour: bracket "one couple" over seats
  1st–2nd. Numbers: 2 (from "first two chairs").
- L4: bracket "other couple" over seats 3rd–4th. Numbers: 2.

### sol1-count, 4 lines
- L1: the two brackets swap colours once (violet/amber ↔ amber/violet): second factor slot "2" tag "which couple".
  Then each pair's two chips swap places once: (no new slot yet). Numbers: 2.
- L2: slots 3 and 4 fill "2" "2" tags "Lena & Paul order", "Gina & Ted order". Row `2 × 2 × 2 × 2` complete.
  Numbers: 2, 2, 2, 2.
- L3: `2 × 2 × 2 × 2 =` with an empty answer box.
- L4: box fills **16**; the C chip turns green with a ✓ (the strong motion beat). Chime at line end. Numbers: 16.

### sol2 (chapter "Solution 2: tie each couple together"), 6 lines
Different look from the same-batch video: draw each couple as a rounded "capsule" (a ribbon tied around the two chips,
bow icon) rather than a plain block.
- L1: three capsules form (ribbons tie around each pair).
- L2: a ring of 3 slots around the table; the teal capsule (Kirsten & Max) locks at the top. Numbers: 3.
- L3: violet and amber capsules fill the other two slots, then swap once (2 orders shown as two mini tables side by side).
  Row `2 × 1 = 2`. Numbers: 2, 1, 2.
- L4: ribbons untie; each pair flips with a small card-flip, one by one; row `2 × 2 × 2 = 8 flip patterns`. Numbers: 2, 8.
- L5: row `2 × 8 = 16` in green. Numbers: 2, 8, 16.
- L6: tip card "Many couples: tie → place the blocks → flip" (no numbers).

### sol3 (chapter "Solution 3: number the chairs"), 6 lines
Empty table center-left (scale 0.85), chair numbers 1–6 shown.
- L1: numbers 1–6 appear on the chairs. Numbers: 1, 6 (the labels 2–5 appear with them; they're said in L2/L3).
- L2 ("side-by-side pairs"): pairing A: arcs 1-2, 3-4, 5-6 in grey-blue; label "Pairing 1". Numbers: 2, 1, 2, 3, 4, 5, 6.
- L3: pairing B: arcs 2-3, 4-5, 6-1 (6-1 across the top, it glows like the intro). Label "Pairing 2". Numbers: 2, 3, 4, 5, 6, 1.
- L4: row `3 × 2 × 1` (couples to pairs) and `8` flips. Numbers: 3, 2, 1, 8.
- L5: row `2 × 6 × 8 = 96` "numbered chairs". Numbers: 2, 6, 8, 96.
- L6: one seating turns through 6 positions (6 small thumbnails in a row, each one step), bracket "same seating";
  row `96 ÷ 6 = 16` (shown as `\dfrac{96}{6} = 16`). Numbers: 6, 96, 16.

### traps (chapter "Common traps"), 7 lines
Trap cards in red, one per choice, with the fix in green underneath.
- L1: card "A · 8": three capsules flipping, the capsule positions frozen; row `2 × 2 × 2 = 8`. Numbers: 8, 2.
- L2: two mini tables (the 2 block orders); "8 covers only half" (8 under one of the two tables). Numbers: 2, 8.
- L3: card "D · 48": the three capsules in a straight row; row `3 × 2 × 1 × 8 = 48`. Numbers: 48, 3, 2, 1, 8.
- L4: bend the row into the table: three rows (cut at each of the 3 gaps between couples) collapse into one seating;
  row `\dfrac{48}{3} = 16`. Numbers: 3, 48, 16.
- L5: card "E · 96": point back to Solution 3's `96` row, before the `÷ 6` (spoken "Solution three"). Numbers: 96, 3, 6.
- L6: card "B · 12": row `2 + 2 + 2 = 6`, then `6 × 2 = 12` (separate rows). Numbers: 12, 2, 6.
- L7: green words only: "flips multiply, not add". No equation row, no numbers.

### variant (chapter "Your turn: two friends join"), 2 lines
New table, same geometry. Two couples (teal and violet chips, new names not needed) + two grey "friend" chips beside it.
- L1: card "2 couples + 2 single friends, round table, 6 chairs". Numbers: 2, 2, 6.
- L2: card adds "couples together · turns count as the same · How many seatings?".

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two friends join: the answer"), 4 lines
- L1: capsules tie; four items on the ring: 2 capsules + 2 friends. Numbers: 4, 2, 2.
- L2: teal capsule locks at top; row `3 × 2 × 1 = 6`. Numbers: 3, 2, 1, 6.
- L3: flips: row `2 × 2 = 4`, then `6 × 4 =` with empty box. Numbers: 2, 4, 6.
- L4: box fills **24**, green badge. Chime at line end. Numbers: 24.

### recap (chapter "Recap"), 2 lines
- L1: three-step card "Tie each couple → place the blocks around the table → flip each couple" (no numbers).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Enjoy the meal!" />` (sign-off line: "At your next family dinner, try
  counting the seatings. Enjoy the meal!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Never Apart?"**. Figure: the round table big, six chairs, three couples in
their colours with thick touch-arcs linking each pair (one pair across the 6-1 gap at the top). No numbers, no 16, no
choice row.

## Title options (5 title + thumb pairs)
1. **3 Couples Side by Side at a Round Table | AMC 8 Counting** (56) + "Never Apart?" ← picked
2. 3 Couples, 6 Chairs, Partners Together | AMC 8 Counting (55) + "Turn It, Same Seat?"
3. Partners Must Touch: Round Table Seatings | AMC 8 Counting (59) + "Count Them All?"
4. Seat Three Couples Together Around a Table | AMC 8 Counting (60) + "Who Sits Where?"
5. Round Table, Couples Together: How Many? | AMC 8 Counting (58) + "Never Apart?"
Why 1: a number from the problem first, "side by side" + "round table" are what a parent types, and it reads apart from
the same-batch "Keep Every Couple Apart at a Round Table" title. Runner-up 2 uses the overused "<n> things, <n> things" shape.

## meta.json
Written to `videos/2026-12-21-couples-side-by-side/meta.json` (no chapters; the builder adds them).
