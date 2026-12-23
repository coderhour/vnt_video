# Build brief: 2026-12-21-couples-round-table

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-219` (difficulty 5, concept inclusion_exclusion).
Answer **32** (Choice C, index 2). Variant (Hazel + two couples, round table of 5, rotations same, no partners adjacent)
answer **8**. `narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, and list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-11-30-four-couples-apart` (AMC 10, four couples in a ROW, probability,
same glue + inclusion-exclusion; it used letter words A/B/C/D and a row of 8 chairs), `2026-12-01-couples-ten-chairs`
(AMC 10, numbered chairs, men/women alternate, casework), `2026-11-18-couples-alternate-row`. Here: a ROUND table seen
from above, colored couples, glue = a colored band joining two neighboring chairs, and a running-total "ledger".
No letter-word visuals, no straight row of chairs (except the "row of three" highlight in sol2, which is an arc).

Bank prompt (verbatim on the question card): "Three couples sit around a round table with six chairs. Seatings that are
rotations of each other count as the same. No one may sit next to their own partner. How many seatings are there?"
Choices (in this order): A 16, B 24, C 32, D 40, E 48.

Hook pattern: **real-world setup** (one story line: Hazel, the host, is seating three couples). No size claim, no choice
ruled out, no method named. Hazel is the host only; she is NOT one of the six in the main problem (she sits down in the variant).

## Global rules
- Full question card AND the choice row (A 16 … E 48) on screen by ~8 s: show the card + choices at the START of the
  `question` scene (on "Hi, I'm Vantee."), then highlight phrases as they're read.
- Never show 32, a ✓ on choice C, "+72", "−16", or the sum 16 + 8 + 8 before sol1-end L3. Never show the sol2 case
  counts (16 / 8 / 8) before sol2. 48 / 144 appear first in sol1-one L3/L4; 72 in sol1-two L3; 16 in sol1-three L2.
- Never show the variant's answer 8, "24 − 24", or its glued counts 12 / 8 before variant-answer; variant and try2 cards
  show only the variant question (no choices).
- Shown == said: every number spoken is on screen on that line, and no other new number appears.
- Every spoken result stays on screen ≥ 2 s (keep the ledger rows up for the whole scene).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never chain equations (write `5 × 4 × 3 × 2 × 1`
  then on its own row `= 120`, not `… = 120 − 144 = …`). Fractions none. Use `\times`, `+`, `−`; no factorial "!" on
  screen (the narration never says factorial).
- Answer reveals (sol1-end L3, variant-answer L5): chime at the END of the line; the answer gets the one strong motion beat.
- Traps use error red `#ef4343`; the correct count uses success `#21c45d`.
- Direction words: chairs are numbered clockwise from the top. "Two chairs to the right" = clockwise from Ivy's top chair,
  which on screen goes to the RIGHT. "Left" = counterclockwise. Keep it that way in every drawing.

## Cast and colors (one color per couple, both partners same color; the person token shows the name)
- Ivy & Ian: green `#0cc281`
- Nora & Ned: violet `#7b61ff`
- Tess & Tom: orange `#f59e0b`
- Hazel (host / variant): grey-teal `#64748b`
Person token = a filled circle r ≈ 46 with the first name in white 30 px Nunito bold (names 3–5 letters fit).
Partners must be clearly matched by color AND a small ring of the same color around each name.

## Shared visual: the round table (top view)
Table = circle, center (560, 470), radius 190, fill warm wood `#f3e3c7`, stroke `#c9a86a` 6 px. Six chairs equally
spaced on a circle of radius 290 around the same center, chair k (k = 0..5, clockwise from the top) at angle
−90° + 60°·k: k0 (560,180), k1 (811,325), k2 (811,615), k3 (560,760), k4 (309,615), k5 (309,325). Empty chair = rounded
grey square 96 px. A token sits on its chair. Neighbor links (k, k+1 mod 6) are faint grey arcs; a forbidden pair (two
partners touching) flashes a red ✗ on the link.
"Glue" = a thick rounded band (16 px, the couple's color, 60% opacity) along the chair circle joining two neighboring
chairs, plus a small "↔ flip" icon beside it when the line mentions the flip.
"Spin" = rotate the whole ring of tokens by 60° steps (never tween through half-chairs: step chair to chair).
Right side x ≥ 1000: the **ledger** card (white, rounded, 820 wide): rows added as they're spoken.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the round table with six empty chairs, three couples' tokens standing beside it (pairs side by side, outside
the circle), Hazel's token with a small "host" tag near the top-left. On "No partners side by side!" a red ✗ pops on a
mini "Ivy-Ian touching" pair example to the right. No numbers except none spoken (3 couples are shown as 3 colored pairs;
no "3" text needed, or a "3 couples" label is fine since "three" is spoken).

### question, 5 lines
L1 ("Hi, I'm Vantee."): table shrinks to the left (scale 0.75); the full prompt card + choice row appear right/bottom
together (by ~8 s). L2: highlight "Three couples … round table with six chairs"; chairs labelled faintly. L3: highlight
"rotations … count as the same". L4: highlight "No one may sit next to their own partner" and "How many seatings". L5:
choice chips pulse one by one as said: A 16, B 24, C 32, D 40, E 48 (all five, letters shown).

### asked, 2 lines
L1: tokens sit on chairs (any valid-looking order, e.g. Ivy k0, Nora k1, Tom k2, Ian k3, Ned k4, Tess k5 — check: no
partners adjacent; this IS one of the 32, fine to show, it doesn't reveal the count). Spin the ring one chair (60°)
twice, step by step, with a "= same seating" check badge. L2: a legend row of the three couples with names and colors.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-total (chapter "Solution 1: glue the partners"), 2 lines
L1: clear the table. Ivy drops into k0 with a "pin" icon; caption chip "no more spins". L2: the five others drop into k1..k5
one at a time while ledger row 1 builds: `5 × 4 × 3 × 2 × 1` then `= 120` (row "All seatings: 120").

### sol1-one, 5 lines
L1: Ivy and Ian slide into neighbors k0–k1; green glue band; label "1 block". L2: now 5 things around the table
(block + Nora, Ned, Tess, Tom): show the block pinned at the top; small text "4 others: 24 ways". Numbers: 24 (the "five
things" may show as 5 items counted). L3: flip animation (Ivy/Ian swap inside the block), row `2 × 24 = 48`.
L4: ledger row "− 3 × 48 = − 144" in red, with the comparison "144 > 120" and a shocked mark; numbers 3, 48, 144, 120.
L5: example seating with two glued couples (green band + violet band) gets two red "subtracted" stamps.

### sol1-two, 3 lines
L1: glue Ivy-Ian and Nora-Ned: 2 bands + Tess + Tom (4 things). L2: pin one block; "rest: 6 ways"; both blocks flip:
`6 × 4 = 24`. L3: three mini-tables (or three color-pair chips: green+violet, green+orange, violet+orange), ledger row
`+ 3 × 24 = + 72` in green.

### sol1-three, 4 lines
L1: all three bands, three blocks around the table. L2: pin one block; the other two swap places (2 ways); 8 flip
patterns shown as `2 × 2 × 2 = 8` then `2 × 8 = 16` (two rows, no chaining). L3: a tally on one all-glued seating:
"−1 −1 −1" then "+1 +1 +1". L4: the tally shows "still counted as good" (1 − 3 + 3 = 1 as its own row is OK); ledger row
`− 16`.

### sol1-end, 3 lines
L1: ledger total row `120 − 144 + 72 − 16`. L2: lead-in, keep "= ?" (no number). L3: `= 32` in success green, big
pop; choice C chip gets ✓. Chime at end of L3.

### sol2-cases (chapter "Solution 2: where does Ian sit?"), 9 lines
Table full size again, Ivy pinned at k0.
L1: k1 and k5 get red ✗ (beside Ivy); k2, k3, k4 glow green: "3 chairs" (number 3).
L2: Ian at k3 (straight across). Empty k1,k2 bracketed as the right pair, k4,k5 as the left pair.
L3: each pair gets one violet + one orange slot (color dots in the empty chairs).
L4: rows `2 × 2 × 2 × 2` then `= 16` (case card "Across: 16"). Show one filled example.
L5: Ian moves to k2 (two chairs to the right = clockwise). k1 highlighted as the "lone chair" (between Ivy and Ian);
k3, k4, k5 highlighted as the row of three (an arc), k4 marked "middle".
L6: a person in k4 (middle), their partner jumps to k1 (lone chair); "4 choices" (4).
L7: the last couple fills k3 and k5, swap animation; rows `4 × 2` then `= 8` (case card "Right: 8").
L8: mirror: Ian at k4, mirror-image highlight; case card "Left: 8"; row `16 + 8 + 8 = 32` (32 already revealed).
L9: small takeaway chip "small table → cases by one partner's chair".

### traps (chapter "Common traps"), 4 lines
Choice row on screen; each trap highlights its chip in red with its own mini equation:
L1: E 48: `120 − 144 + 72 = 48` and "missing − 16" (numbers 48, 16). L2: A 16: only the "Across" case card lit.
L3: B 24: `16 + 8 = 24` with one side case card greyed out ("forgot one side": numbers 16, 8, 24).
L4: D 40: three glued blocks drawn with "1 way" (instead of 2), rows `120 − 144 + 72 − 8 = 40` — split as two rows:
`8 instead of 16` then `120 − 144 + 72 − 8 = 40`. (Numbers spoken: 40 and "three"; the equation is supporting text; keep
it smaller, ≥ 48 px.) If the builder prefers shown == said strictly, show only "1 way around → 8, not 16" and "40".

### variant (chapter "Your turn"), 2 lines
A five-chair round table (chairs at −90° + 72°·k, same center, radius 290). Hazel (grey-teal) + Nora & Ned (violet) +
Tess & Tom (orange) standing beside it. L2: "rotations same" spin icon + "no partners side by side" ✗ icon. No answer.

### try2 (pause, hold 5)
Countdown 5 with the variant card.

### variant-answer, 5 lines
L1: Hazel pinned at the top, `4 × 3 × 2 × 1` then `= 24` (ledger row "All: 24").
L2: violet band: "4 things, 6 ways", `6 × 2 = 12`; then `2 × 12 = 24` as "− 24" row. (Numbers 4, 6, 2, 12, 24.)
L3: both bands: "3 things, 2 ways", `2 × 4 = 8`, "+ 8" row.
L4: total row `24 − 24 + 8`, then "= ?". L5: `= 8` big, success green. Chime at end of L5.

### recap (chapter "Recap"), 2 lines
L1: the table with glue bands, and a sign strip "− + −" under the words "glue, subtract, add back, keep switching".
L2: `<SignOff start={at(scene, 1, 0.1)} text="Pull up a chair for the next puzzle!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"No Partners Touching?"** (doesn't repeat the title's words). Figure: the round
table, big, with six tokens seated, two partners side by side with a red ✗ on their link. No answer, no choices.

## Title + thumb pairs (picked #1)
1. "Keep Every Couple Apart at a Round Table | AMC 8 Counting" + "No Partners Touching?"  ← picked
2. "Dinner for Six, No Partners Together | AMC 8 Counting" + "Spin It: Same Seat?"
3. "Seat Three Couples Apart, Spins Don't Count | AMC 8 Counting" + "Who Sits Where?"
4. "Round Table Puzzle: Couples Can't Touch | AMC 8 Counting" + "Glue Them First"
5. "Six Chairs, Three Couples, Zero Neighbors | AMC 8 Counting" + "Can You Seat Them?"
#1 beats #2: it has the search words "couple" and "round table" a parent types, and its hook stands on its own in ~40 chars.
(#5 uses the overused number-list shape.)
