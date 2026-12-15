# Build brief: 2026-12-14-trio-no-neighbors

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-213` (difficulty 5). Answer **96** (third
choice, index 2). Variant (10 chairs round, same 3 friends) answer **300**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-01-round-table-committee`** (4 of 10 at a round table, no two adjacent; case split on seat 1 + gaps,
then a "leader" divide-by-4 route). Keep visuals different: no "seat 1 picked / not picked" case split, no gap-dropping
picture, no leader crown. Here route 1 = seat a NAMED person (Cora) first and pair-count the row left over; route 2 =
complement (cross out bad sets). Different table look too (see Shared visual).

Bank prompt (verbatim on the question card): "Eight chairs around a round table are numbered \(1\) to \(8\), and chair
\(8\) is next to chair \(1\). Three friends each pick a chair so that no two of them sit next to each other. How many
seatings are possible?"
Choices (in this order): A 48, B 60, C 96, D 120, E 336.

Hook pattern: **guess-first / which is bigger** ("Round table or straight row: where can Cora's trio sit more ways? Guess
now!"). It makes no size claim and names no method. The guess is resolved in traps L1–L3 (row 120 > round 96).

## Global rules
- Full question card AND the answer-choice row on screen by ~8 s (card appears at the start of `question`, choices on its
  L5 at the latest; the intro is one ~5 s line).
- Never show 96, 12 (seatings per chair), "16 sets", "6 good pairs" or a ✓ on the 96 chip before the line that says it
  (12 first in sol1-pairs L4, 96 in sol1-total L3, 16 in sol2-total L1).
- Never show 300, 15 good pairs, 21 pairs, or the row of seven for the variant before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- The pre-pause scenes (intro, question, asked, try1) show no chair highlighting that hints at a count, no row-of-5, no 20/120.
- Shown == said: numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` for any fraction (never `\tfrac`). One equation per row, never chained
  false equations. "56 − 8 − 32 = 16" is one true row, fine.
- Answer reveals (sol1-total L3, sol2-total L4, variant-answer L5): the answer has its own line; chime at the END of that line.
- Trap cards use error red `#ef4343`; good chairs/sets success `#21c45d`; Cora's chair brand purple `#7b61ff`; the two
  friends teal `#0cc281` and amber `#f5a524`.

## Shared visual: the round table
Big circle table (r ≈ 200, light wood/cream fill) with 8 chairs as rounded squares (~84 px) evenly spaced on a circle
r ≈ 300, chair 1 at the top (12 o'clock), numbering clockwise 1→8, number printed on each chair (≥ 48 px). Chairs are
evenly spaced, so there is nothing to measure: no off-scale concern. Make the 8–1 neighbour link visible on question L3:
a short glowing arc between chairs 8 and 1.
"Off limits" chairs: grey with a red ✕. People: round avatar tokens dropped on a chair (Cora = purple with "C", friends =
teal / amber, unnamed, no letters). A **straight row of 8 chairs** (same chair style, 1–8 left→right) is the second figure,
used only in intro and traps.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: left half the round table with 8 chairs, right half the straight row of 8 chairs; three tokens (purple, teal,
amber) hover above, bobbing. A "Round or row?" label between them, then a "Guess now!" pill on "Guess now". Numbers: none
(chair numbers 1–8 printed are fine). No highlighted chairs.

### question, 5 lines
Row figure fades out; the table shrinks to the left (center x ≈ 480, scale 0.7); the full prompt card on the right
appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "Eight chairs … numbered 1 to 8"; chair numbers pulse 1→8 in order. Numbers: 8, 1.
- L3: highlight "chair 8 is next to chair 1"; glowing arc between chairs 8 and 1. Numbers: 8, 1.
- L4: highlight "no two of them sit next to each other". Numbers: 3 (in "Three friends").
- L5: choice row slides in, chips A 48, B 60, C 96, D 120, E 336, one per value as said.

### asked, 2 lines
Right panel "What we know", 2 rows.
- L1: row "3 chairs, no 2 touching (8 and 1 touch too!)". The 8–1 arc glows again. Numbers: 3.
- L2: row "Different people → who sits where counts". Show tokens purple/teal/amber on chairs 1, 3, 5, then teal and amber
  swap (one ~0.5 s swap) to show it's a new seating. (Chairs 1, 3, 5 is a legal seating; it's a picture, no count.)

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible.

### sol1-cora (chapter "Solution 1: seat Cora first"), 4 lines
Table centred-left (x ≈ 560), equation panel right.
- L1: purple Cora token appears above the table with a "Cora" name tag.
- L2: all 8 chairs flash in turn (8 options), then Cora drops into chair 1. Row "Cora: 8 choices". Numbers: 8, 1.
- L3: chairs 2 and 8 grey out with red ✕. Numbers: 2, 8.
- L4: chairs 3,4,5,6,7 highlight green-outline, then (motion beat) they slide/unroll out of the circle into a straight row
  of 5 below or right of the table, labelled 3 4 5 6 7. A small tag between 3 and 7: "don't touch". Numbers: 3, 7, 5.

### sol1-pairs, 4 lines
Work on the row of five (3 4 5 6 7).
- L1: teal and amber tokens hover above the row. Numbers: 2, 5.
- L2: list all 10 pairs as small chips in a grid (34 35 36 37 45 46 47 56 57 67 as "3·4" style pairs, or arcs over the row),
  count tag "10 pairs"; then the 4 neighbour pairs (3·4, 4·5, 5·6, 6·7) turn red and strike. Numbers: 10, 4 (pair labels use
  chair numbers already shown).
- L3: row `10 − 4 = 6`; the 6 good pairs (3·5, 3·6, 3·7, 4·6, 4·7, 5·7) glow green. Numbers: 10, 4, 6.
- L4: on pair 3·5 show teal on 3 / amber on 5, then swap → two seatings, row `6 × 2 = 12`. Numbers: 2, 6, 12.

### sol1-total, 3 lines
- L1: the 8 chairs of the round table each get a small "12" badge, one after another (Cora's purple ring rotating to each
  chair). Numbers: 8, 12.
- L2: row `8 × 12 =` (no result). Numbers: 8, 12.
- L3: `= 96` lands; the 96 chip turns green ✓ (strong motion beat), chime at line end. Numbers: 96.

### sol2-sets (chapter "Solution 2: cross out the bad sets"), 6 lines
Table smaller (scale 0.6, left); right panel with rows. No people tokens here, only chair highlights.
- L1: three chairs light up (e.g. 2, 4, 7) as plain green, no people. No numbers beyond the word "three": Numbers: 3.
- L2: row `\dfrac{8 × 7 × 6}{3 × 2 × 1} = 56` with a "sets" label. Numbers: 3, 8, 7, 6, 2, 1, 56.
- L3: "Type 1: three in a row": chairs 1,2,3 red; then the red run of 3 steps around the ring 8 times (include the wraps
  7·8·1 and 8·1·2), tag "8". Numbers: 1, 2, 3, 8.
- L4: "Type 2: touching pair + loner" header. No numbers.
- L5: pair 1·2 red; chairs 8 and 3 grey ✕ (they touch the pair); chairs 4,5,6,7 glow as loner spots, tag "4". Numbers: 1, 2, 8,
  3, 4.
- L6: row `8 × 4 = 32` with label "bad sets". Numbers: 8, 4, 32.

### sol2-total, 5 lines
- L1: row `56 − 8 − 32 = 16` "good sets". Numbers: 56, 8, 32, 16.
- L2: one good set (1, 3, 5): fill with the three tokens in all 6 orders as a mini strip; row `3 × 2 × 1 = 6`.
  Numbers: 3, 2, 1, 6.
- L3: row `16 × 6 =` (no result). Numbers: 16, 6.
- L4: `= 96`; chip glows green again, chime at line end. Numbers: 96.
- L5: pill "When to use it: when the bad cases are easier to list". No numbers.

### traps (chapter "Common traps"), 6 lines
L1–L3 bring back the straight row of 8 (from the intro) next to the round table (resolving the guess).
- L1: row of 8; chairs 1 and 8 at the two ends with a "don't touch" tag (in the ring the 8–1 arc glows red for contrast).
  Numbers: 1, 8.
- L2: light chairs 1, 4, 8 on the row (the example said aloud) and a tag "+4 sets" (the four are {1,3,8}, {1,4,8},
  {1,5,8}, {1,6,8}, verify.py `extra`; show only {1,4,8}). Then row `20 × 6 = 120` ("20 sets"). Don't show `16 + 4`
  (not said). Numbers: 4, 1, 8, 20, 6, 120.
- L3: big "Row wins!" badge over the row (guess resolved); then trap card **D 120**, red, "forgot: chair 8 touches chair 1".
  Numbers: 120, 8, 1.
- L4: trap card **A 48**: `16 × 3 = 48`, struck, with `3 × 2 × 1 = 6` "orders" in green beside it. Numbers: 48, 16, 3, 6.
- L5: trap card **B 60**: `20 × 3 = 60` struck, tags "row" + "× 3". Numbers: 60, 20, 3.
- L6: trap card **E 336**: `8 × 7 × 6 = 336` struck, tag "no rule". Numbers: 336, 8, 7, 6.

### variant (chapter "Your turn: ten chairs"), 2 lines
Round table with **10** chairs (1 at top, clockwise), glowing 10–1 arc; three tokens above. L1 numbers: 10, 3. L2: card
"No two next to each other. How many seatings?" No choices, no hints, nothing removed or highlighted.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Ten chairs: the answer"), 5 lines
- L1: Cora into chair 1; chairs 2 and 10 ✕; chairs 3–9 unroll into a row of 7. Numbers: 1, 2, 10, 7.
- L2: rows `21 pairs`, `21 − 6 = 15`. Numbers: 7, 21, 6, 15.
- L3: rows `× 2` (swap) and `× 10` (Cora's chairs). Numbers: 2, 10.
- L4: row `10 × 15 × 2 =` (no result). Numbers: 10, 15, 2.
- L5: `= 300`, green badge "300 seatings", chime at line end. Numbers: 300.

### recap (chapter "Recap"), 3 lines
- L1: card "Seat one person first → the circle opens into a row" with a mini unrolling ring animation. No numbers.
- L2: card "Count the pairs that don't touch, then × the swaps". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Count the ways at dinner tonight!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"More Ways Where?"**. Figure: the round table with 8 numbered chairs on the left,
the straight row of 8 chairs on the right, a big "vs" between, three coloured tokens hovering. Never 96, 120 or any count;
no choice row.

## Title + thumb-hook candidates (picked: 1)
1. `Round Table vs Row: Seat 3, No Neighbors | AMC 8 Counting` / "More Ways Where?"
2. `3 Friends, 8 Round Chairs, Nobody Side by Side | AMC 8 Counting` / "Row or Round?"
3. `Chair 8 Touches Chair 1: How Many Seatings? | AMC 8 Counting` / "The Wrap Matters?"
4. `No Neighbors at a Round Table: Seat 3 Friends | AMC 8 Counting` / "Guess First!"
5. `8 Chairs in a Circle, 3 Friends Apart | AMC 8 Counting` / "Circle or Line?"
