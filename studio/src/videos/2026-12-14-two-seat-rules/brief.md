# Build brief: 2026-12-14-two-seat-rules

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-199` (difficulty 5). Answer **144** (choice C,
index 2). Variant (seven friends: Pim joins, same two rules) answer **960**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different, space them apart when publishing):** `2026-11-17-kids-row-ann-ben-cal` (Ann+Ben
together, Cal not next to the pair; glue-and-subtract + gaps; its variant is also 144) and `2026-11-18-six-kids-not-next`
(both pairs apart, inclusion-exclusion, 240/96 appear). This video's own look: a row of six CHAIRS (seats, not standing kids),
the pair SLIDING through its 5 spots in Solution 1. Don't reuse those videos' layouts.

**No bank figure.** The figure is our own: a row of six equal chairs. No lengths, nothing to measure, so no off-scale issue.

Bank prompt (verbatim on the question card): "Six friends sit in a row. Ann and Bo must sit next to each other, but Cal and
Dee must not sit next to each other. How many seatings are possible?"
Choices (in this order, lettered A–E): 96, 120, 144, 192, 240.

Hook pattern: **trap-first**. The bank's most tempting trap is 240 (E), not next to the answer (C), so trap-first is safe.
Intro line: "Bo counts two hundred forty seatings. Cal and Dee say he's wrong!" No size claim, no method named.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (question L1 at the latest).
- Never show 144, a ✓ on the 144 chip, or "36" before sol1-total. "36" first appears on sol1-total L1; 144 and the ✓ on
  choice C on sol1-total L4 (its own line). sol2-both L5 shows 144 again.
- Before the pause (intro, question, asked, try1): no 12, 6, 8, 36, 96-as-a-result, 48, no chair numbers 1–6, no "glue"
  block. The 96 only appears as a choice chip there.
- Never show the variant's 1440, 480 or 960 before variant-answer (1440 on L1, 480 on L2, 960 on L4 its own line). The
  variant and try2 cards show only the variant question (no choices).
- No factorial "!" anywhere: write 5 × 4 × 3 × 2 × 1 = 120. Never chained equations (`5×4×3×2×1=120×2=240` is false):
  one equation per row.
- Shown == said: the numbers listed per line are the NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (there are none).
- Answer reveals (sol1-total L4, sol2-both L5, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Shared visual: the chair row
Six identical chairs (rounded squares ~150×150 px, 20 px gap, light grey `#eef0f3`, dark outline) centered, y ≈ 380 in the
full-size version. From sol1-spots on, small grey chair numbers 1–6 (48 px) sit under each chair; never before the pause.
People = round tokens (~120 px) with the name inside (Nunito bold ≥ 40 px, or initial + name tag below):
- Ann, Bo: primary green `#0cc281`; when "glued", a thick green bar/bracket joins them.
- Cal, Dee: secondary violet `#7b61ff`; the "must NOT touch" rule = a red dashed link with a ✗ between them.
- Dagny, Hollis: grey `#9aa3ad`.
- Pim (variant only): grey, with a small "new" pill.
Keep tokens in their chairs; when moving people, step chair to chair (never pass through half-seats).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: chair row with Ann + Bo glued in chairs 2–3, other tokens seated. A speech bubble from Bo: "240!" (big). On
"Cal and Dee say he's wrong" a red ✗ / frown pops between Cal and Dee (seated side by side in chairs 5–6, which breaks rule 2).
Numbers: 240.

### question, 5 lines
L1: the prompt card appears (verbatim, top-right or top half) with the choice row A–E (96, 120, 144, 192, 240) under it;
chair row shrinks to the left/bottom. L2: highlight "Ann and Bo must sit next to each other" (green Mark); Ann and Bo tokens
pulse. L3: highlight "must not" (red Mark, matches the capitalized NOT); Cal/Dee red dashed ✗ link. L4: choice row pulses.
L5 "Hi, I'm Vantee.": nothing new.

### asked, 2 lines
L1: small example: two tokens side by side with a green ✓ "next to", and two with one empty chair between them ✗ "not next to".
L2: Dagny and Hollis tokens get name tags and a soft "anywhere" sparkle. Goal pill: "Count seatings: Ann–Bo together, Cal–Dee apart".

### try1 (pause), 1 line, hold 5
PauseCard with `<Countdown seconds={5}>`; question card + choices still visible.

### sol1-spots (chapter "Solution 1: slide the pair"), 2 lines
L1: empty six chairs with numbers 1–6. Ann+Bo glued block drops into chairs 1–2.
L2: the block STEPS (not slides smoothly through half-seats) 1–2 → 2–3 → 3–4 → 4–5 → 5–6, leaving faint ghosts; a counter
"5 spots" ticks 1…5. Numbers: 6 (chairs), 5. End with the block back at 1–2.

### sol1-end, 5 lines
Block at 1–2. Free chairs 3,4,5,6 outlined as "one run".
L1: run bracket under chairs 3–6, label "4 chairs". L2: equation row `4 × 3 = 12` (Cal picks 4, Dee 3). L3: three small
arcs over 3–4, 4–5, 5–6 labelled "3 touching pairs" (red-ish). L4: Cal/Dee shown in one touching pair, then flip; row
`3 × 2 = 6` "bad". L5: row `12 − 6 = 6` good (green); then a mirrored mini row (block at 5–6) with "6" for the right end.
Spot tally on the right: `left end: 6`, `right end: 6`.

### sol1-middle, 4 lines
L1: block steps to 2–3; free chairs 1, 4, 5, 6 highlighted. L2: chair 1 alone (grey "alone" tag); arcs over 4–5 and 5–6:
"2 touching pairs". L3: rows `2 × 2 = 4` bad, `12 − 4 = 8` good. L4: block steps to 3–4 (free 1,2,5,6: arcs 1–2 and 5–6)
then 4–5 (free 1,2,3,6: arcs 1–2, 2–3); tally adds `2–3: 8`, `3–4: 8`, `4–5: 8`.

### sol1-total, 4 lines
L1: tally sums: `6 + 6 + 8 + 8 + 8 = 36`. L2: Ann/Bo swap animation `× 2`; Dagny/Hollis trade the two empty chairs `× 2`.
L3: row `36 × 4 = ?` (no answer). L4: `= 144` in green, ✓ on choice C. Chime at end of line.

### sol2-glue (chapter "Solution 2: glue, then subtract"), 4 lines
New look: pieces as cards in a line (no chairs). L1: Ann and Bo snap into one green block card. L2: five cards: block, Cal,
Dee, Dagny, Hollis. L3: row `5 × 4 × 3 × 2 × 1 = 120`. L4: block flips (Ann·Bo ↔ Bo·Ann), row `120 × 2 = 240`.

### sol2-both, 6 lines
L1: label "240 = all seatings with Ann–Bo together"; some include Cal–Dee touching (highlight). L2: Cal+Dee snap into a
violet block: four cards (2 blocks, Dagny, Hollis); row `4 × 3 × 2 × 1 = 24`. L3: both blocks flip; row `24 × 2 × 2 = 96`
"bad" (red). L4: row `240 − 96 = ?`. L5: `= 144` green, chime at end. L6: a "When to pick it" pill: "bad case easy to glue →
count it, subtract it".

### traps (chapter "Common traps"), 5 lines
One red trap card per choice, choice chip on the left:
L1: E 240 "ignores the Cal–Dee rule" (Bo's speech bubble callback). L2: A 96 "both pairs together = the part we remove".
L3: D 192 "if Cal and Dee couldn't swap". L4: rows `24 × 2 = 48` and `240 − 48 = 192` (two rows, not chained).
L5: B 120 "if you skipped the flip AND the Cal–Dee rule": `5 × 4 × 3 × 2 × 1 = 120`.

### variant (chapter "Your turn: a variant"), 1 line
Chair row of SEVEN chairs: Pim token joins ("new" pill). Rule chips: "Ann–Bo together", "Cal–Dee apart". Question:
"7 friends, same rules. How many seatings?" Numbers: 7, 2.

### try2 (pause), 1 line, hold 5
PauseCard `<Countdown seconds={5}>`, variant question visible.

### variant-answer, 4 lines
L1: rows `6 pieces: 720 orders`, `720 × 2 = 1440`. L2: `5 pieces: 120 orders`, `120 × 4 = 480`. L3: `1440 − 480 = ?`.
L4: `= 960` green, chime at end.

### recap (chapter "Recap"), 2 lines
L1: key-idea card: "Glue the pair that must touch. Subtract the seatings where both pairs touch." with the two blocks icon.
L2: `<SignOff start={at(scene, 1, 0.1)} text="Invent a seating rule. See you soon!" />`.

## Thumb (`<slug>-thumb`)
Chip "AMC 8 Practice"; hook "Bo Says 240?" (red "240?"), 96 px; figure: the chair row with the green Ann–Bo glue bar and
the red ✗ link on Cal–Dee, big. No answer, no choices, no captions.

## Title options (title | thumb hook)
1. Two Must Sit Together, Two Must Not | AMC 8 Counting | Bo Says 240?  ← picked
2. 6 Friends, 2 Seating Rules: How Many Ways? | AMC 8 Counting | Think It's 240?
3. Ann Beside Bo, Cal NOT Beside Dee | AMC 8 Counting | How Many Seatings?
4. Bo Says 240 Seatings. Cal and Dee Object! | AMC 8 Counting | One Rule Missed?
5. Together vs Apart: Seating 6 Friends | AMC 8 Counting | Who Sits Where?
Pick 1 over 2: it states both rules (the whole puzzle) in 35 chars and pairs with a trap thumb that shares no words.
