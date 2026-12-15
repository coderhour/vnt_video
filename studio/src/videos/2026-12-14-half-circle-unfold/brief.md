# Build brief: 2026-12-14-half-circle-unfold

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-967` (difficulty 5). Answer **3** (choice A,
index 0). Variant (48 by 10 sheet, folded in half four times, strip 3 wide, same half circle on the right side) answer **7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-11-18-strip-folded-thrice` (same "fold three times" strip, crease directions),
`2026-11-29-fold-and-snip` (fold + cut → pieces), and this batch's `2026-12-14-letter-fold-snip` (pieces) and
`2026-12-14-stepped-cut-unfold`. This video is about HOLES vs NOTCHES: the visual identity is the mirror-unfold of a
half circle (Solution 1) and the end view of the layer stack with crease arcs (Solution 2). Don't reuse their layouts.

Bank prompt (verbatim on the question card): "A \(24\) by \(10\) sheet of paper is folded in half three times, each time
bringing the left edge onto the right edge, to make the strip \(3\) wide shown. The two loose side edges of the sheet end up
on the right side of the strip. A half circle is cut from the middle of the right side. After unfolding, how many holes are
completely inside the sheet?"
Choices (in this order): A 3, B 4, C 5, D 7, E 8.

Hook pattern: **direct challenge** ("Can you call the hole count first?"), character Otis (the bank names no one). No size
claim, no method named, no choice ruled out. Different wording from `letter-fold-snip`'s "Bet you can't predict the pieces!".

## Global rules
- Full question card AND the answer-choice row (A 3 … E 8) on screen by ~8 s (question L2–L3 at the latest).
- **Before the pause (intro, question, asked, try1) never show:** crease lines on the strip, the layer stack / end view,
  any count of layers (8), the unfolded sheet, any copy of the cut, or more than one half circle on the strip. The strip is
  one solid outline exactly like the bank figure.
- Never show 3 as a COUNT (✓ on choice A, "3 holes", hole numbers) before sol1-first L7. Hole labels "1", "2", "3" appear only
  on sol1-second L2, sol1-first L2, sol1-first L3 (these are the reveal steps, after the pause, fine).
- The "3" width label of the strip only appears in the question scenes (it's a given, not a hint). In solution scenes,
  don't label widths 3/6/12/24 except where spoken (sol1-third L2 "six wide", sol1-second L3 "twelve wide").
- Never show the variant's 7, "14 ends", "15 creases" or "8 on the left" before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Use `1/2` or `\dfrac`, never `\tfrac`. No chained equations.
- Answer reveals (sol1-first L7, variant-answer L3): chime at the END of the line. Trap cards in error red `#ef4343`;
  holes/correct in success `#21c45d`; notches in amber `#f5a524`; creases dashed `#7b61ff`; loose edges solid dark `#333`.
- Paper fill: white with a soft shadow on a light background; cut-out regions = background colour showing through.

## Figure geometry (all scenes; 60 px per unit)
- Sheet: 24 by 10 units → 1440 × 600 px. Unfolding grows LEFTWARD from a fixed right edge at x = 1680; top y = 200,
  bottom y = 800, middle y = 500.
- Strip (3 folds): x 1500 → 1680 (180 px wide). Half circle: centre (1680, 500), radius 60 px (1 unit), bites into the strip
  from the right edge (bank SVG ratio: radius = width / 3; ok, it's a count, scale doesn't matter, and no length is asked).
- After opening fold 3: x 1320 → 1680 (6 wide). After fold 2: 960 → 1680 (12 wide). After fold 1: 240 → 1680 (24 wide).
- Cut positions in sheet units (x from the left edge): notches at x = 0 and x = 24; whole holes at x = 6, 12, 18
  (px: 240, 1680 notches; 600, 960, 1320 holes). All at y = 500, radius 60 px.
- Creases (sheet units): 3, 6, 9, 12, 15, 18, 21. Right-side creases (holes) = 6, 12, 18 (made by folds 2, 1, 2).
  Left-side creases = 3, 9, 15, 21 (all made by fold 3).
- Unfold animation: the left part swings over the crease like a page (scaleX from −1 to 1 around the crease line),
  ~0.8 s, never skewing the cut. The mirror twin of each half circle appears as the flap lands.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the folded strip (as in the bank SVG) big, centre stage (x ≈ 880–1060), with the half-circle bite on its right
edge and a small pair of scissors icon resting by the bite. A little name tag "Otis" near the strip and a pill
"Call it first!" on "Can you call…". No numbers spoken, none shown (no labels yet).

### question, 6 lines
Strip shrinks to the right half (x ≈ 1300–1480, labels "3" under it and "10" on its left, as the bank). Prompt card on the
left half from L1 ("Hi, I'm Vantee."); the full prompt + choice row are on screen by L2–L3 (~8 s).
- L2: highlight "24 by 10" and "folded in half three times". Numbers: 24, 10, 3 (three times).
- L3: highlight "left edge onto the right edge" and "3 wide"; a small arrow left → right over the strip. Numbers: 3.
- L4: highlight "two loose side edges … right side"; the strip's right edge glows dark (no layer detail). Numbers: 2.
- L5: highlight "half circle … middle of the right side"; the bite pulses. No numbers.
- L6: highlight the question; choice chips A 3, B 4, C 5, D 7, E 8 pulse one by one as said. Numbers: 3, 4, 5, 7, 8.

### asked, 2 lines
A small generic example card (NOT the sheet; a plain 4 × 3 rectangle of paper):
- L1: one green circle inside it, tag "hole: paper all around". No numbers.
- L2: one amber half-circle bite on its edge, tag "notch: not a hole". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card, the strip and the choice row still visible.

### sol1-mirror (chapter "Solution 1: unfold one fold at a time"), 2 lines
Strip at its geometry position (x 1500–1680). Left side of stage: a "mirror" card.
- L1: label "newest fold first". No numbers.
- L2: a dashed purple crease line with a half circle on one side and its ghost twin appearing on the other (small demo,
  left side of stage, x ≈ 300–700). No numbers.

### sol1-third, 3 lines
- L1: the strip's left edge (x = 1500) turns dashed purple, tag "fold 3 crease". Numbers: 3 (third).
- L2: unfold: the flap swings left to x 1320–1500. The bite at x = 1680 keeps its place, its twin appears at the strip's
  new left edge x = 1320 as a half circle (opening left). Width tag "6 wide". Numbers: 6.
- L3: both half circles flash amber with tags "on an edge". No numbers.

### sol1-second, 3 lines
- L1: left edge x = 1320 turns dashed purple "fold 2 crease". Numbers: 2 (second).
- L2: unfold the flap to 960–1320; the half circle at 1320 meets its mirror half → a whole green circle at 1320, label "1".
  Numbers: 1.
- L3: the right bite (1680) gets its twin at the new left edge x = 960 (half circle). Width tag "12 wide". Numbers: 12.

### sol1-first, 7 lines
- L1: left edge x = 960 turns dashed "fold 1 crease". No numbers (first = ordinal).
- L2: unfold to 240–960; the half circle at 960 closes into a whole green circle, label "2". Numbers: 2.
- L3: hole 1 (1320) gets its mirror twin at 600, green, label "3" (strong beat but no chime yet). Numbers: 1, 3.
- L4: amber notch at 1680 (right) and its twin at 240 (far left) pulse. No numbers.
- L5: the two sheet side edges (x = 240 and x = 1680) glow dark with tags "loose edge"; notches keep amber tags "notch".
  No numbers.
- L6: zoom out slightly; the whole open sheet; the three green holes brighten. No numbers.
- L7: big "3 holes" badge; choice A chip turns green with ✓ (strong motion beat, chime at line end). Numbers: 3.

### sol2 (chapter "Solution 2: count the layer ends"), 6 lines
End view of the folded strip (looking along the strip, as if from its top end): 8 thin horizontal layer lines stacked,
centred (x 760–1160, y 300–720, ~55 px apart). Bottom → top, layers 0–7. Their real connections (from the fold
simulation in verify.py's model):
- Right ends: layer 0 and layer 1 = loose ends (free, dark dots); layers 2–3 joined by a small arc (crease at sheet x 12);
  layers 5–6 joined by a small arc (crease x 6); layers 4–7 joined by a bigger arc around 5–6 (crease x 18).
- Left ends: nested arcs 3–4 (x 15), 2–5 (x 9), 1–6 (x 3), 0–7 (x 21): all from fold 3.
Draw only the RIGHT ends' arcs in this scene; the left arcs appear in traps L3–L5.
- L1: layers appear doubling three times (1 → 2 → 4 → 8 lines, a small "×2" tick per doubling, no 2/4 labels), then the tag "8 layers". Numbers: 3 (three folds/times), 8.
- L2: right ends light up with small numbered dots 1–8 ("8 ends"). Numbers: 8.
- L3: the two loose ends (layers 0, 1) turn dark with tag "loose edge: 1 layer". Numbers: 2.
- L4: the three right arcs draw in purple, then rows `6 ends` and `6 ÷ 2 = 3 creases`. Numbers: 6, 2, 3.
- L5: each right arc flashes green with a small whole-circle icon; row "3 creases → 3 holes". Numbers: 3.
- L6: pill "When to use it: lots of folds — no drawing". No numbers.

### traps (chapter "Common traps"), 6 lines
Keep the end view (left part of stage, scaled 0.7) + one red trap card at a time on the right, headed by choice + value.
- L1 (C 5): row `3 + 2 = 5` (3 holes + 2 loose ends, the 2 pointing at the loose ends). Numbers: 5, 2, 3.
- L2: a single-layer strip with a half-circle bite → amber "notch", strike the `= 5` row result. No numbers.
- L3 (D 7): the left arcs draw in too; all 7 crease arcs glow; row "7 creases". Then the 3 right arcs green, tag
  "only 3 on the right". Numbers: 7, 3.
- L4: the 4 left arcs turn grey; scissors icon on the right only, tag "scissors never reach". Numbers: 4.
- L5 (B 4): the 4 left arcs red with tag "from fold 3, the last fold". Numbers: 4.
- L6 (E 8): row "1 hole per layer → 8" struck; one green hole icon spanning two layers (layers 2–3). Numbers: 8, 2.

### variant (chapter "Your turn: four folds"), 2 lines
Variant card: "A 48 by 10 sheet is folded in half four times (left edge onto right edge each time). The strip is 3 wide.
A half circle is cut from the middle of its right side. How many holes are completely inside the sheet?" + a strip drawing
like the intro (one solid outline, one bite, no creases, no layers).
- L1: numbers 48, 10, 4 (FOUR in caps on screen as "4 times").  L2: numbers 3.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four folds: the answer"), 5 lines
- L1: rows `4 folds → 16 layers`, "16 ends on the right". Numbers: 4, 16.
- L2: rows `16 − 2 = 14`, `14 ÷ 2 = …` (no result yet). Numbers: 2, 14.
- L3: `14 ÷ 2 = 7` completes; big green "7 holes" (chime at line end). Numbers: 7.
- L4: rows `16 layers → 15 creases`, `last fold: 8 creases on the left`. Numbers: 16, 15, 8.
- L5: row `15 − 8 = 7` ✓. Numbers: 15, 8, 7.

### recap (chapter "Recap"), 2 lines
- L1: two icons side by side: a crease with a half circle → green whole circle ("crease → hole"), a loose edge with a half
  circle → amber notch ("loose edge → notch"). No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep snipping!" />`. Sign-off line spoken: "Grab a scrap of paper, fold it
  three times, and test it yourself. Keep snipping!" (number 3 = "three times": show a tiny "fold ×3" before the SignOff card).

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Picture It Unfolded?"**. Figure: the folded strip big with the half-circle bite and
scissors, plus a faint dashed outline of the closed-up sheet behind it with "?" where the sheet would be. Never 3, no holes
drawn, no choice row.

## Title / thumb pairs (picked #1)
1. `One Half Circle, 3 Folds: How Many Holes? | AMC 8 Geometry` / "Picture It Unfolded?" ← picked: the figure's own
   objects (half circle, 3 folds) + the plain question; beats #2 because "Holes or Notches?" gives away the key distinction.
2. `Fold 3 Times, Snip Once: Holes or Notches? | AMC 8 Geometry` / "Call It First?"
3. `Cut a Folded Strip Once: How Many Holes? | AMC 8 Geometry` / "One Snip. Then Open."
4. `Unfold the Half Circle: How Many Holes? | AMC 8 Paper Folding` (61 chars, too long) / "Count Before Opening"
5. `24 by 10, Folded 3 Times, One Cut: Holes? | AMC 8 Geometry` / "Can You See It?"
Queries: "AMC 8 paper folding holes", "fold paper cut half circle how many holes": title + description line 1/3 cover them.
