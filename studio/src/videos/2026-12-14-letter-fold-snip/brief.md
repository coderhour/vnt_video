# Build brief: 2026-12-14-letter-fold-snip

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-933` (difficulty 5). Answer **7** (choice C,
index 2). Variant (letter fold, then letter fold again, one cut) answer **10**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**near-twin: keep visuals different** from `2026-11-29-confetti-strip-cuts` (same layers-then-plus-one idea, inverse
question; it used a bread-loaf analogy and a cuts table), `2026-11-29-fold-and-snip` (square, grid of cuts) and this
batch's `2026-12-14-stepped-cut-unfold`. Here the visuals are: a side-view layer stack, the open strip with six numbered
panels, and crease-in-every-middle-piece colouring. No loaf, no table.

Bank prompt (verbatim on the question card): "A paper strip is folded into three equal parts, like a letter, and then
folded in half. One straight cut is made across the folded strip, through all the layers. How many pieces are there after
unfolding?"
Choices (in this order): A 5, B 6, C 7, D 8, E 12.

Hook pattern: **direct challenge** ("Bet you can't predict the pieces!"), character Edie. No size claim, no method named,
rules out no choice.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (question L2–L4; the choice row is up by question L4 at
  the latest, ideally faded in with the card on L2).
- Never show 7, a ✓ on choice C, "6 + 1", or "two ends + five middles" before sol1-marks L5 ("Seven! Choice C.").
  "6 layers" first appears in sol1-layers L3; "6 cut marks" in sol1-marks L1.
- **Pre-pause figures (intro, question, asked, try1) must not give the count away:** draw the folded packet as ONE solid
  block (no visible layer lines), and the flat strip with at most the two "thirds" dashed lines (the prompt says three equal
  parts). Never draw sixths, 5 creases or 6 cut marks before the pause. No lengths anywhere (the answer is a count, so there
  is no ruler/off-scale issue; panels are equal because the prompt says so).
- Never show the variant's answer 10, "9 layers" or "9 marks" before variant-answer L1/L2. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never a chained equation (`3×2=6+1=7` is
  forbidden: write `3 × 2 = 6` and `6 + 1 = 7` as separate rows). No `\tfrac`.
- Answer reveals (sol1-marks L5, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- The cut is always drawn the same way: a dashed dark (not red) line in text colour `#333` with a small scissors glyph (SVG,
  not emoji), straight ACROSS the strip's width (vertical on a horizontal strip).

## Shared figures
**Open strip (front view):** x 210 → 1710 (1500 px), y 430 → 520 (90 px tall), pale paper fill `#fffaf0`, border `#333`.
Six equal panels of 250 px. Crease x: 460, 710, 960, 1210, 1460 (dashed grey `#999`; letter-fold creases 710 and 1210,
half-fold creases 460, 960, 1460). Cut marks (verify.py, cut at 0.3 of the folded packet): x = 285, 635, 785, 1135, 1285,
1635 (one per panel, mirrored across each crease). Pieces: ends 210–285 and 1635–1710 (75 px), middles 285–635, 635–785,
785–1135, 1135–1285, 1285–1635 (350/150/350/150/350 px); every middle piece contains exactly one crease.
**Side-view stack:** layers as thick horizontal lines 250 px long, 14 px apart, joined at alternating ends by small
half-circle bends (that's where the creases are). 3 layers after the letter fold, 6 after the half fold. The cut is a
vertical dashed line through the stack at 30 % of its length, with a small dot where it crosses each layer.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the folded packet (solid block, ~250×90, centre stage) with the scissors poised over it, and a ghost of the
long flat strip behind it. A "Bet you can't!" pill pops on "Bet you can't". A small name tag "Edie" by the scissors.
No numbers.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): the full prompt card slides in on the upper half; the choice row (A 5, B 6, C 7, D 8, E 12)
  sits under it. Figure moves to the lower-right corner, scaled ~0.6.
- L2: animate the strip: flat with two dashed thirds lines → right third flips over the middle → left third flips over
  (letter fold) → the 500-px packet folds in half to 250 px. Highlight "three equal parts, like a letter" then "folded in
  half" in the card. Numbers: 3 (from "three").
- L3: scissors cut once straight across the solid packet. Highlight "One straight cut… through all the layers".
- L4: choice chips pulse one by one as said: 5, 6, 7, 8, 12.

### asked, 2 lines
Right panel "What we know".
- L1: row "Both folds shorten the strip" with the strip shrinking 1500 → 500 → 250; row "Cut: straight across, edge to
  edge" with the cut line spanning the packet's full height.
- L2: row "Goal: open it flat, count the pieces". Show the open strip outline only (no marks, no creases). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-layers (chapter "Solution 1: count the layers"), 4 lines
Side-view stack, centre-left; a counter pill "layers: _" on the right.
- L1: the flat strip (side view = one line). Counter empty ("layers: ?"). No numbers.
- L2: animate the letter fold in side view: the right third folds over, the left third folds over → 3 stacked lines,
  colour each third (teal `#0cc281`, purple `#7b61ff`, amber `#f5a524`). Counter "layers: 3". Numbers: 3.
- L3: half fold: the stack folds onto itself, 3 → 6 lines (colours carried over, so each colour appears twice). Row
  `3 × 2 = 6`. Counter "layers: 6". Numbers: 3, 2, 6.
- L4: the dashed cut drops through the stack; a dot appears on each of the 6 lines, one after the other. Numbers: 6.

### sol1-marks, 6 lines
- L1: the stack unfolds back to the open front-view strip; the 6 dots travel with their layers and become 6 cut marks
  (dark ticks, not red, across the full strip height) at x = 285, 635, 785, 1135, 1285, 1635. Label "6 cut marks".
  Numbers: 6.
- L2: the 6 panels light up in turn (alternating pale tints), numbered 1–6 above the strip; each panel's single mark
  flashes as its panel lights. Numbers: 6.
- L3: a small ribbon icon below the strip: one snip → two coloured bits, row "1 cut → 2 pieces". Numbers: 1, 2.
- L4: the ribbon gets a few more snips (no counts shown), then row `6 cuts → 6 + 1`. Do NOT show the result.
  Numbers: 6, 1.
- L5: row becomes `6 + 1 = 7`; choice C chip turns green with ✓ (the strong motion beat: pieces of the open strip
  separate slightly, each a different colour). Chime at line end. Numbers: 7.
- L6: the two end pieces glow amber with label "2 ends"; the five middle pieces glow green with "5 middles". Numbers: 2, 5.

### sol2 (chapter "Solution 2: follow the creases"), 8 lines
Open strip again (pieces joined), marks hidden at first.
- L1: strip centred, a "fold lines" magnifier icon. No numbers.
- L2: draw the 2 letter-fold creases (x 710, 1210) in purple, label "2". Numbers: 2.
- L3: side-view inset (small, top-right) of the 3-layer stack bending in the middle; then on the open strip draw the 3
  half-fold creases (x 460, 960, 1460) in teal, label "3 more". Numbers: 3.
- L4: row `2 + 3 = 5 creases`; the 6 equal panels tint in turn. Numbers: 2, 3, 5, 6.
- L5: the 6 cut marks drop in, one into each panel. Numbers: none new.
- L6: highlight one middle piece (785–1135) with its crease at 960 pulsing; then all five middle pieces get a bracket, each
  with its one crease pulsing. Numbers: none new (say "one": show nothing).
- L7: rows `5 creases → 5 middle pieces` and `5 + 2 = 7` (ends glow amber). Numbers: 5, 2, 7.
- L8: a small card "Pick it when: creases easy to see, stack hard to count". No numbers.

### traps (chapter "Common traps"), 9 lines
Trap cards in red, one per choice, with the open strip small at the top for reference.
- L1–L2 (B 6): card "B · 6 = cut marks". Under it the strip with 6 marks and pieces numbered 1…7 in green as L2 says
  "seven pieces". Numbers: 6, 7.
- L3–L4 (A 5): card "A · 5 = 2 + 3 creases". On L4 the strip with creases drawn and a "still joined" link icon on each
  crease. Numbers: 5, 2, 3.
- L5–L6 (D 8): card "D · 8 = 6 + 2". L6: the two end pieces highlighted inside the 7-piece count, row `6 marks → 7 pieces`
  with "ends included". Numbers: 8, 6, 2, 7.
- L7–L8 (E 12): card "E · 12 = 6 × 2"; L7 shows the 6 side-view layers each split into 2 bits (12 bits, red); L8 unfolds
  and neighbouring bits snap together at the bends (the halves join). Numbers: 12, 6, 2.
- L9: habit card: "count the layers → count the pieces on the OPEN strip". No numbers.

### variant (chapter "Your turn: a variant"), 2 lines
- L1: card "Fold like a letter. Then fold the folded strip like a letter again." Show the first letter fold animated; the
  second only as an arrow icon (don't show the 9-layer stack). Numbers: none.
- L2: add "One straight cut across, through all layers. How many pieces?" + scissors over a solid packet. No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, the variant card visible.

### variant-answer, 5 lines
- L1: side view: 3 layers → the 3-layer stack letter-folds into 9 lines (3 colours × 3). Numbers: 3.
- L2: row `3 × 3 = 9 layers`; open strip (9 equal panels, 1500 px → ~167 px each) with 9 cut marks, one per panel.
  Numbers: 3, 9.
- L3: row `9 + 1` (no result). Numbers: 9, 1.
- L4: `9 + 1 = 10` big, green. Chime at line end. Numbers: 10.
- L5: creases drawn: 2 purple, then 6 teal; row `2 + 6 = 8 creases`, then `8 + 2 = 10`. Numbers: 2, 6, 8, 10.

### recap (chapter "Recap"), 3 lines
- L1: the 6-layer stack with the cut crossing each layer once (dots). No numbers ("once": nothing shown).
- L2: big rule card: "one cut across a folded strip: pieces = layers + 1". Numbers: 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy snipping!" />`. Exact sign-off line:
  "Grab a paper strip, fold a letter, and snip it yourself. Happy snipping!"

## TTS notes
- "Choice C" should not blur into "Choice see"; if `--check` flags it, reword minimally.
- If "six plus one" or "nine plus one" drops a word, give it a noun ("six marks plus one").

## Packaging
Title + thumb-hook pairs (≤ 60 chars):
1. Fold in Thirds, Then Half, Cut Once | AMC 8 Paper Folding (57) · thumb "How Many Bits?"  ← picked
2. Letter Fold + Half Fold, One Snip: Pieces? | AMC 8 Geometry (59) · thumb "Unfold It. Count!"
3. Thirds, Half, One Snip: Count the Pieces | AMC 8 Geometry (57) · thumb "Bet You Can't"
4. One Cut Through a Folded Strip: How Many? | AMC 8 Geometry · thumb "Unfold = ?"
5. Thirds, Then Half, One Cut: How Many Pieces? | AMC 8 Geometry (61, too long) · thumb "Snip Once!"
Picked 1 over 2: "fold in thirds" / "paper folding" are what a parent types; "letter fold" is less searched. Queries:
"AMC 8 paper folding problem", "fold paper in thirds then half cut how many pieces" → title + description line 1.

**Thumb** (`Thumb` on `ThumbFrame`): chip "AMC 8 Practice", hook "How Many Bits?" at 96 px, figure = the folded packet
drawn big in 3/4 view (a few visible layer edges are fine, no number on it) with a dashed cut line and scissors, and a
ghost of the long open strip with a "?" over it. No answer, no captions, no choice row. Shares no word with the title.
