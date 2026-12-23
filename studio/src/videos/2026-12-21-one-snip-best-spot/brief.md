# Build brief: 2026-12-21-one-snip-best-spot

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-955` (difficulty 5). Answer **5** (choice D,
index 3). Variant (square folded in half just ONCE, 2 layers, one cut, greatest number of pieces) answer **3**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene. Coordinates are px on the
1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A square sheet of paper is folded in half, and then in half again, to make a
smaller square. One straight cut is made through all the layers. After unfolding, what is the greatest number of pieces
there can be?"
Choices (in this order, lettered A–E): 2, 3, 4, 5, 8.

Hook pattern: **puzzle prompt to the viewer** ("Nadia gets one snip through her folded paper. Where would you aim it?").
Not trap-first (assigned) on purpose: both bank traps (4 and 8) sit right next to 5 in the choice row, and on a "greatest"
question, knocking out the top choice 8 points straight at the next one. The hook makes no size claim and names no method.

**Near-twins (same topic, different problem) — keep the visuals different:** `2026-11-18-folded-square-paper` (diagonal
folds, area), `2026-12-14-stepped-cut-unfold` (half-half to a 6×6, folds on LEFT and BOTTOM, grid path, area),
`2026-12-21-quarter-fold-cut` (8×6 rectangle, diagonal cut, perimeter), `2026-12-21-snowflake-snip-hole` (half, half,
diagonal; hole area), `2026-12-14-letter-fold-snip` and `2026-11-29-fold-and-snip` (strips, piece counts). So here:
folds on the **TOP and RIGHT** of the folded square, a cream paper with a **violet dashed fold / amber solid open edge**
colour code, a **fanned stack of 4 layer cards** to show the layers, and a **tally board** of cut kinds. No grid, no
lengths, no area or perimeter labels.

**No lengths anywhere**, so the off-scale rule has nothing to check: the figure has no labelled length, pair, sum or area.
Keep the cut positions exactly as given below (they are the ones checked in verify.py).

## Colour code (all scenes)
- Paper: cream `#fdf3dc`, thin dark outline.
- Fold side: violet `#7b61ff`, dashed, 6 px, small label "fold".
- Open edge: amber `#f5a623`, solid, 6 px, small label "open".
- Cut: magenta `#e0457b`, 5 px, with a small scissors icon riding along it as it draws.
- Corner K (holds the 4 paper corners): small star `★` badge, label "4 paper corners" when first named.
- Corner C (paper's center): small violet dot, label "center".
- Pieces after unfolding: each piece gets its own soft fill (teal, sky, lilac, peach, mint…) so the count is visible.
  The big middle piece is always pale grey-blue `#dfe7f3`.

## Shared figure geometry
Folded square F: 300×300, unit coords (u, v) ∈ [0,1]², origin at **bottom-left = K**, u right, v UP.
Screen: F's bottom-left at (360, 700) → screen x = 360 + 300u, y = 700 − 300v. Folds: right side (u=1) and top side
(v=1). Open edges: left (u=0) and bottom (v=0). C = (1,1) top-right.
Unfolded sheet S: 600×600 (twice F), unit coords (x, y) ∈ [0,2]², bottom-left at (1000, 790) → screen x = 1000 + 300x,
y = 790 − 300y. Fold creases at x=1 and y=1 (draw as thin violet dashed creases on S). A folded point (u,v) appears on S at
(u,v), (2−u,v), (u,2−v), (2−u,2−v).
When F and S are on screen together, F on the left (as above), S on the right. Unfolding animation: F flips open across
its top fold (to a 1×2 rectangle), then across its right fold (to S) — a 3D card flip, ~0.6 s each.

Cuts (unit coords on F; on S draw all four mirror images):
- Cut 1 "across": (0, 0.35) → (1, 0.35). On S: lines y = 0.35 and y = 1.65 across the full width → 3 strips.
- Cut 2 "across, turned": (0.35, 0) → (0.35, 1). On S: x = 0.35 and x = 1.65 → 3 strips.
- Cut 3 "center corner": (1, 0.7) → (0.7, 1). On S: a diamond with vertices (1,0.7), (1.3,1), (1,1.3), (0.7,1) → hole + frame = 2.
- Cut 4 "open side to fold beside it": (0, 0.7) → (0.3, 1). On S: triangles (0,0.7)-(0.3,1)-(0,1.3) on the left edge
  and its mirror on the right edge → 2 notches + rest = 3.
- Cut 5 "the other one": (0.7, 0) → (1, 0.3). On S: notches at the middle of the bottom and top edges → 3.
- Cut 6 "corner K": (0, 0.35) → (0.35, 0). On S: four corner triangles at the sheet's corners → 4 bits + middle = 5.
- Cut 7 (sol2 L6 only) "through the center corner": (1, 1) → (0, 0.4). On S: an X of four arms from the center to
  (0,0.4), (2,0.4), (0,1.6), (2,1.6) → 4 pieces (top, bottom, left wedge, right wedge).

## Global rules
- **Never show 5, a ✓ on the 5 chip, a "4 + 1" row, or the fully unfolded corner-K sheet with its pieces counted before
  sol1-open L4.** The corner-K cut is first drawn on sol1-cases L6 (on F only, no unfold yet).
- Never show the variant's answer 3, a "2 + 1" row, or any cut on the variant figure before variant-answer. The variant
  and try2 cards show only the folding and the question (no cut, no choices).
- Pre-pause scenes (intro, question, asked, try1) show no cut on the figure except the intro's moving scissors (which
  hovers and never touches the paper) — no hint of where to cut.
- **Full question card AND the answer-choice row on screen by ~8 s** (by question L2 at the latest).
- Shown == said: the numbers per line are exactly the numbers spoken; nothing else new appears. Every spoken result stays on
  screen ≥ 2 s.
- Numbers ≥ 48 px, text rows ≥ 56 px, longest row ends before x ≈ 1880. Never chain equations (`4 × 2 = 8`, not more).
- Answer reveals (sol1-open L4, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: folded square F (center stage, scale 1.3) with its fanned stack edge visible (4 thin paper edges on the open
sides), a name tag "Nadia" above it, and a scissors icon that drifts around the square with a "?" bubble (never touching
the paper). No numbers.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): F shrinks and moves to the left half; the full prompt card appears on the right (top), and the
  choice row (A 2, B 3, C 4, D 5, E 8) appears under it **on this line** (so both are up by ~6–8 s).
- L2: a quick fold animation above the card's figure area: a full square folds in half (right onto left), then in half
  again (top onto bottom), ending as F. Highlight "folded in half, and then in half again".
- L3: highlight "One straight cut … through all the layers" and "After unfolding".
- L4: highlight "greatest number of pieces"; the choice chips pulse once each as they're said: 2, 3, 4, 5, 8.

### asked, 2 lines
- L1: the 4 layers fan out from F like cards (4 slightly offset squares) with a label "4 layers"; then a dashed magenta
  line sweeps around at several angles over F (no stopping position). Numbers: 4 (the "two folds" are shown as the two
  violet sides, no number label needed; if a label, "2 folds").
- L2: goal pill "Most pieces after unfolding?".

### try1 (pause, hold 5)
PauseCard / Countdown 5, prompt card + choice row visible, F visible, calm.

### sol1-sides (chapter "Solution 1: try every kind of cut"), 4 lines
F large (scale 1.5) center-left.
- L1: the top and right sides turn violet dashed with "fold" labels.
- L2: the left and bottom sides turn amber with "open" labels; the bottom-left corner gets the ★ badge and the label
  "4 paper corners" (a tiny inset of S with its 4 corners blinking can point to it). Numbers: 4.
- L3: the top-right corner gets the violet dot, label "center of the paper".
- L4: a magenta line enters through one side and leaves through another, twice (two quick different examples, no unfold),
  then the 4 sides get small letters-free tags for pairing. Start the empty tally board on the right of F, columns
  "the cut crosses" | "pieces". No numbers.

### sol1-cases, 6 lines
F on the left at the base geometry (bottom-left (360,700)), S on the right (bottom-left (1000,790)); tally board moves to
the right column above or beside S (keep it ≤ 420 px wide, or put it as a strip under the stage if space is tight).
For each cut: draw it on F, run the unfold flip, show the cut lines on S, tint the pieces, add a tally row.
- L1: Cut 1 on F; unfold; S shows the two lines across. (No count yet on this line.)
- L2: S tints 3 strips, tally row "open → fold across: 3". Then Cut 2 on F; S shows x-lines, tally row "the other pair:
  3". Numbers: 3, 3.
- L3: Cut 3; S shows the diamond hole; tally "fold → fold: 2". Numbers: 2.
- L4: Cut 4; S shows notches on the left and right edges; tally "open → fold beside it: 3". Numbers: 3.
- L5: Cut 5; S shows notches on top and bottom edges; tally "the other one: 3". Numbers: 3.
- L6: Cut 6 drawn on F only (snipping the ★ corner); tally row "open → open: ?". No unfold yet. No numbers.

### sol1-open, 5 lines
Unfold Cut 6 step by step on S's spot (the half-open 1×2 stage shows first).
- L1: unfold across the top fold: the snipped bit (magenta outline, peach fill) shows as **two** separate bits, at the two
  corners of the 1×2 rectangle. Small label "misses the fold → 2 bits". Numbers: 2.
- L2: unfold across the right fold: four corner triangles on S, each its own colour. Label "4 corner bits". Numbers: 4.
- L3: the middle piece tints pale grey-blue and pulses; small chips "4 corner bits" + "1 middle piece" side by side (no
  sum shown). Numbers: 4.
- L4: big "5 pieces" on S, the tally "?" becomes **5** (green), the 5 chip in a mini choice row turns green with ✓. Chime
  at line end. Numbers: 5.
- L5: the tally board highlights the other rows (all 3 or 2) in grey and the 5 row in green. Numbers: 3.

### sol2 (chapter "Solution 2: count what stays glued"), 6 lines
F large on the left with its 4 layers fanned (4 offset squares); the right side holds rule rows.
- L1: Cut 6 on the fan: every layer gets the cut; each layer splits into a corner part (peach) and a big part (grey-blue).
  Row "4 layers, each cut in 2". Numbers: 4.
- L2: zoom on the right fold edge of two layers: a little hinge glyph joins the two big parts. Row "touches a fold →
  stays joined to the layer folded against it". No numbers.
- L3: the four grey-blue parts slide together into one (they all touch both violet folds). Row "center part: 1 piece".
  Numbers: 1 (shown as "1 piece"; "four layers" = 4).
- L4: the four peach parts stay apart; row "touches no fold → 4 pieces". Numbers: 4.
- L5: two small example rows: "touches 1 fold → pairs join → 2" and "touches both folds → 1". Numbers: 1, 2, 1.
- L6: a small F with Cut 7 (through the center corner): rows "2 + 2 = 4" then "1 + 4 = 5 — the most". Numbers: 2, 4, 1, 5.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1 (E, 8): row `4 × 2 = 8`, with 8 loose pieces drawn (4 grey-blue + 4 peach). Numbers: 8, 4, 2.
- L2: the 4 grey-blue pieces snap together along the violet folds into one; the `4 × 2 = 8` row gets a red strike (trap
  product). Numbers: 4.
- L3 (C, 4): S with only the 4 corner triangles lit; the middle piece greyed out with a "forgot me" tag. Numbers: 4.
- L4 (A, 2): small S with Cut 3's diamond: "hole + frame = 2 pieces". Numbers: 2.
- L5 (B, 3): small S with Cut 1's two lines: "3 strips". Numbers: 2 (two lines), 3.
- L6: the B card gets a note "real, but not the most"; the D chip glows green. Numbers: 3.

### variant (chapter "Your turn: just one fold"), 2 lines
- L1: a new cream square folds in half ONCE (right onto left) into a tall rectangle (1 wide × 2 tall). Same colour code:
  the right side violet dashed "fold", the other three sides amber "open". Variant card text: "Fold a square in half
  once. One straight cut through both layers. Greatest number of pieces?" No choices.
- L2: the 2 layers fan briefly. Numbers: 2 ("both layers").

### try2 (pause, hold 5)
Countdown 5 with the variant card and the folded rectangle. No cut.

### variant-answer (chapter "One fold: the answer"), 5 lines
Variant geometry: folded rectangle R in unit coords (u, v) ∈ [0,1]×[0,2], fold at u=1 (right side); draw it 200×400 at
bottom-left (420,760) (200 px/unit, v up). Unfolded sheet 400×400 at bottom-left (1100,760); a folded point (u,v) appears
at (u,v) and (2−u,v). The shown cut: from (0.3, 0) to (0.6, 2) (bottom open edge to top open edge, missing the fold).
- L1: R with its fold side violet and 3 open sides amber; small tags "1 fold", "3 open". The cut draws on R, clearly
  away from the fold. Numbers: 1, 3.
- L2: unfold: the strip left of the cut (peach) appears on the left edge AND its mirror on the right edge, two separate
  strips; label "2 pieces". Numbers: 2.
- L3: the middle part (grey-blue) lights up as one piece across the crease, "1 piece". Then a small inset: R with a cut
  straight across hitting the fold (from (0,1) to (1,1)), and its unfolded sheet with one line across, "2". Numbers: 1, 2.
- L4: chips "2 pieces" + "1 piece" (no sum shown). Numbers: 2, 1.
- L5: big "3 pieces", green, chime at line end. Numbers: 3.

### recap (chapter "Recap"), 3 lines
- L1: two rule cards side by side: "runs along a fold → opens up joined" (violet) and "misses every fold → opens up apart"
  (amber).
- L2: F with the ★ corner snip and a small S with the 4 corner bits; caption "snip where the corners stack up".
- L3: `SignOff` with the exact text: "Fold a napkin twice and test every kind of cut. Happy snipping!"

## Title + thumbnail
Candidates (title / thumb hook):
1. One Cut, Four Layers: Most Pieces? | AMC 8 Paper Folding / Aim the Scissors (too close to quarter-fold-cut's title)
2. Fold Twice, Snip Once: Max Pieces? | AMC 8 Paper Folding / Where Does It Go? (echoes folded-square-paper)
3. Where Should the Snip Go? | AMC 8 Paper Folding / Aim the Scissors  ← **picked**
4. Folded Square, One Snip: How Many Pieces? | AMC 8 Paper Folding / Pick Your Cut
5. 4 Layers, 1 Snip: Greatest Count | AMC 8 Paper Folding / Aim Carefully

Thumb: chip "AMC 8 Practice"; hook "Aim the Scissors"; figure = the folded square F (violet folds top/right, amber open
edges) with three faint dashed candidate cuts across it and a big scissors icon with "?"; no unfolded sheet, no numbers,
no answer.
