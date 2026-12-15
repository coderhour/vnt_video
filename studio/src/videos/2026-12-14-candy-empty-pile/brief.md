# Build brief: 2026-12-14-candy-empty-pile

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-594` (difficulty 5). Answer **30** (choice B,
index 1). Variant (3 kids, 8 identical candies, at least one gets none) answer **24**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-11-12-stars-and-bars` (formula video; its hook IS "ten identical candies,
three kids" = 66, drawn as star/bar rows) and `2026-11-16-candies-one-to-five`, `2026-11-29-grandma-candy-table`
(same topic). This video's signature visual is the **triangle of dots** (one dot per split), not star/bar rows; the
dividers appear only as one small side card (sol1-all L8). Publish spaced from those.

**No bank figure, nothing to scale.** The triangle is a counting picture (one dot = one split), not a ruler, so there's no
off-scale concern. The intro/question bowls must not show any count other than 10 (no 30, 33, 36, 66, 11 as drawings).

Bank prompt (verbatim on the question card): "Three kids share \(10\) identical candies. In how many ways can they share
the candies so that at least one kid gets no candies?"
Choices (in this order): (A) 11, (B) 30, (C) 33, (D) 36, (E) 66.

Hook pattern: **real-world setup** (one story line: Dax and his two sisters; the question comes on the card). No size
claim, no method named, no choice ruled out.

## Global rules
- Full question card AND the 5-choice row must be on screen by ~8 s: show the card + choice row at the START of `question`
  (L1 "Hi, I'm Vantee."), not when L4 reads the choices. L4 just pulses each chip as it's said.
- Never show 30, a ✓ on the B chip, or "= 30" before sol1-answer L2. sol1-answer L1 shows "66 − 36" with no result.
- The pre-pause scenes (intro, question, asked, try1) show NO triangle, no 12 / "choose", no 66 or 36 except as choice chips,
  no "7 left". Sisters stay unnamed until sol1-all L1 (names Fern and June appear there first).
- Never show the variant's 45, 21, 24, a 9-row triangle, or "27" before variant-answer. The variant and try2 cards show only
  the variant question (no choices). 24 first appears on variant-answer L4 (L3 shows "45 − 21 =" with a blank).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. No chained equations (write "3 × 11 = 33" and
  "33 − 3 = 30" as two rows). Use `\dbinom{12}{2}` (never `\tbinom`/`\tfrac`).
- Answer reveals (sol1-answer L2, sol2-edges L7, variant-answer L4): chime at the END of the line; strong motion beat only on
  sol1-answer L2.
- Colors: edge dots (splits with an empty pile = the answer set) primary green `#0cc281`; inside dots (every kid gets
  some) secondary `#7b61ff`; traps error red `#ef4343`; the correct count success `#21c45d`.
- Kids: three name chips/avatars (simple circles with initials, no faces needed): Dax (green outline), Fern, June
  (purple shades). A split is always written in the order (Dax, Fern, June); show a small legend "(Dax, Fern, June)" in
  every solution scene.

## Shared visual: the triangle of splits (3 kids, 10 candies)
66 dots. Row r = Dax's share (r = 0..10), drawn bottom-up: r = 0 is the bottom row (11 dots), r = 10 the apex (1 dot).
In row r, dot i = Fern's share (i = 0..10 − r), left to right; June gets 10 − r − i.
Position: x = 560 + (i − (10 − r)/2)·56, y = 820 − r·48.5 (equilateral spacing). Dot radius 13. Triangle spans
x 280–840, y 335–820. Right half (x ≥ 960) is for equations and labels.
- Bottom edge (r = 0) = Dax gets 0; left edge (i = 0) = Fern gets 0; right edge (i = 10 − r) = June gets 0.
- Corners: apex (10, 0, 0); bottom-left (0, 0, 10); bottom-right (0, 10, 0).
- Inside dots (r ≥ 1, i ≥ 1, 10 − r − i ≥ 1): 36, inner rows r = 1..8 with 8, 7, …, 1 dots.
Optional hover label: a small "(d, f, j)" tag beside one dot when a line names it (only the triples spoken).
Variant triangle (8 candies): same layout, 9-dot bottom row, 45 dots, side 9.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: Dax + two sister avatars behind three bowls; a bag above pours 10 candies (count chip "10" on the bag). Candies
drop into two of the bowls; the third bowl stays empty and gets a small red "0" tag on "none". Numbers: 10, 0.

### question, 4 lines
Kids + bowls shrink to top-left (scale 0.5). Prompt card (verbatim) + choice row (A 11, B 30, C 33, D 36, E 66) appear
on L1.
- L2: highlight "Three kids" and "10 identical candies".
- L3: highlight "at least one kid gets no candies".
- L4: pulse each chip as it's said.

### asked, 3 lines
Panel "What we know":
- L1: row "Identical candies → only the amounts matter". Two candies with "=" between them.
- L2: two little split rows: Dax 3 · sister 7 · sister 0 and Dax 7 · sister 3 · sister 0, with "≠" between. Numbers 3, 7
  (the 0 is just an empty bowl, no digit).
- L3: row "0 is allowed" and "Goal: at least one pile empty". Numbers: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-all (chapter "Solution 1: count the opposite"), 8 lines
- L1: avatars get names Fern and June; legend "(Dax, Fern, June)". Numbers: none (or "3 numbers" chip: 3).
- L2: right panel, two rows: "Every split" − "no empty pile" = "with an empty pile" (words only).
- L3: bottom row of 11 dots builds left to right; tag "(0, 0, 10)" on the first dot and "(0, 10, 0)" on the last; label
  "Dax = 0". Numbers: 0, 10.
- L4: row count "11" beside the bottom row; row r = 1 builds (10 dots), label "Dax = 1: 9 left", count "10".
  Numbers: 11, 1, 9, 10.
- L5: rows r = 2..10 build fast (stepped, one row at a time, no tweening through half-rows); apex labelled "Dax = 10",
  count "1". Numbers: 10, 1.
- L6: faint triangle outline draws around the dots.
- L7: right panel: "11 + 10 + 9 + ⋯ + 1 = 66". Numbers: 11, 10, 9, 1, 66.
- L8: small side card (x ≥ 1000, y ≈ 650): 10 candy icons + 2 divider sticks in a row of 12 spots, then
  `\dbinom{12}{2} = 66`. Numbers: 10, 2, 12, 66.

### sol1-full, 4 lines
- L1: panel title "Every kid gets at least 1". Numbers: 1.
- L2: three candies fly from the bag, one to each avatar; chip "7 left". Numbers: 1, 7.
- L3: the INSIDE dots turn purple row by row (inner rows of 8, 7, 6, …, 1), counts beside them; panel row
  "8 + 7 + 6 + ⋯ + 1 = 36". Numbers: 7, 8, 6, 1, 36.
- L4: edge dots turn green; inside stays purple. Labels "inside: every kid gets some", "edge: a zero". Numbers: none.

### sol1-answer, 2 lines
- L1: row "66 − 36" (no result). Numbers: 66, 36.
- L2: "= 30" in success green, big beat; the B chip gets a ✓. Numbers: 30.

### sol2-edges (chapter "Solution 2: walk the edges"), 7 lines
Triangle back to neutral grey dots.
- L1: the three edges trace in green around the triangle (no counts yet).
- L2: bottom edge glows, label "Dax = 0: 11". Numbers: 0, 11.
- L3: left edge glows "Fern = 0: 11", then right edge "June = 0: 11". Numbers: 0, 11.
- L4: row "3 × 11 = 33". Corners pulse on "corners". Numbers: 3, 11, 33.
- L5: apex dot turns red with tag "(10, 0, 0)"; both edges through it flash (it's on two). "×2" badge. Numbers: 10, 0.
- L6: the two bottom corners get the same red ring; row "33 − 3". Numbers: 3.
- L7: "= 30" green. Numbers: 30.

### sol2-cases, 3 lines
- L1: the 9 non-corner dots of each edge glow (three groups of 9); chip "pick the kid: 3"; tag "1 to 9" on the bottom
  edge. Numbers: 3, 10, 1, 9.
- L2: rows "3 × 9 = 27" and "27 + 3 = 30" (two rows); corners glow on "three corners". Numbers: 9, 3, 27, 10, 30.
- L3: tip card "Pick the edges when the zero cases are easy to see. Watch the corners!" Numbers: none.

### traps (chapter "Common traps"), 5 lines
Four red trap cards, each with a mini triangle (scale 0.45) highlighting the counted dots:
- L1: E 66: all 66 dots red. Numbers: 66.
- L2: D 36: only the inside dots. Numbers: 36.
- L3–L4: C 33: "3 × 11" with all three edges, corners double-ringed; L4 points at (10, 0, 0). Numbers: 33, 3 / 11, 2, 10, 0.
- L5: A 11: bottom row only, label "Dax = 0". Numbers: 11.

### variant (chapter "Your turn: eight candies"), 1 line
Card: "Your turn! Three kids share 8 identical candies. In how many ways can they share them so that at least one kid gets
no candies?" Three bowls, bag "8". No triangle, no choices. Numbers: 3, 8, 1.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Eight candies: the answer"), 5 lines
- L1: 9-row triangle builds (rows 9..1), row "9 + 8 + ⋯ + 1 = 45". Numbers: 9, 8, 1, 45.
- L2: 3 candies to the kids, "5 left"; inside dots purple (rows 6..1); "6 + 5 + ⋯ + 1 = 21". Numbers: 1, 3, 5, 6, 21.
- L3: "45 − 21 =" with a blank. Numbers: 45, 21.
- L4: "24" in green. Numbers: 24.
- L5: edges glow; rows "3 × 9 = 27" and "27 − 3 = 24". Numbers: 3, 9, 27, 24.

### recap (chapter "Recap"), 3 lines
- L1: rule card "At least one empty pile = every split − no empty pile".
- L2: the 10-candy triangle, green edges, purple inside, corners ringed once.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy sharing!" />` (sign-off line: "Next time you split a snack three
  ways, sketch the triangle of dots. Happy sharing!").

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 8 Practice", hook **"Who Goes Empty?"** (96 px), figure: three bowls under a candy bag, two bowls with candies,
the third empty with a red "?". No triangle with counts, no numbers except maybe "10" on the bag, no answer.

## Title + thumb pairs
1. Share 10 Candies So Someone Gets None | AMC 8 Counting · "Who Goes Empty?"  ← picked
2. Someone Gets No Candy: Count the Ways | AMC 8 Counting · "10 Candies, 3 Kids"
3. 10 Candies, 3 Kids, One Gets Nothing? | AMC 8 Counting · "Empty Bowl Allowed"
4. At Least One Kid Gets 0 Candies | AMC 8 Stars and Bars · "Count the Splits?"
5. Who Gets No Candy? Count Every Way | AMC 8 Counting · "Left Out!"
Pick 1 over 2: it carries the numbers from the problem and the search words "share candies" a parent types, and its hook
reads on its own in 40 chars; the thumb's words don't repeat it.
