# Builder brief: 2026-11-18-point-in-equilateral

Question `amc_practice_amc8_geometry_template:c1-527` (difficulty 5). Answer **C = 12√3** (side 4√3, height 6). Variant answer **27√3**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean and prints every figure coordinate below).
Don't change maths or meaning; list any reworded line. Line numbers are 0-indexed within each scene (L0 = first line).
50 lines total. `caption_digits: true` plus a `captions` map for every line with roots, squares or ½ (keys = exact line text).
All on-screen maths as KaTeX ≥ 48 px (`\dfrac{1}{2}`, `4\sqrt{3}`, `(2x)^2`). Remember doubled backslashes in JS strings.

Prompt (bank wording): "Point P is inside an equilateral triangle. The distances from P to the three sides are 1, 2 and 3. What is the area of the triangle?"
Choices (letters fixed): A `6√3`, B `9√3`, C `12√3`, D `24√3`, E `36√3`.

Hook pattern: **real-world setup** (a sprinkler in a triangular yard, 1, 2 and 3 meters from the three fences). The story appears
only in the intro; the question scene reads the bank prompt plainly. No units after the intro.

## Figure (bank SVG as the base; y DOWN)
Bank SVG coordinates (viewBox −8 −8 256 223.8), scale ×3 or so (≈ 720 px wide) on the left of the stage, above y ≈ 860:
- Corners: top **T (120, 0)**, bottom-left **L (0, 207.8)**, bottom-right **R (240, 207.8)**. Bottom midpoint **M (120, 207.8)**.
  No corner letters on screen (narration never names them; it says "the bottom", "the left side", "the right side", "the bottom corner" = L).
- Distance labels: **bottom = 1, left side = 2, right side = 3** (as in the bank). Each perpendicular gets a right-angle mark at its foot.
- **Two versions of P:**
  - **OFF-scale P0 (117.8, 147.8)** — feet: bottom (117.8, 207.8), left (55.4, 111.8), right (183.5, 109.9) (pixel lengths 60 / 72 / 75.8,
    NOT 1 : 2 : 3, so the picture can't be measured for the answer). Use P0 in **intro, question, asked, try1 and the Thumb**.
  - **True-scale P (100, 173.2)** (the bank's) — feet: bottom (100, 207.8), left (40, 138.6), right (190, 121.2) (34.6 / 69.3 / 103.9 = 1 : 2 : 3,
    1 unit = 34.64 px, height 207.8 = 6 units). From **sol1 L0 on**, glide P0 → P (smooth move is fine: every inside point is valid;
    the feet follow as perpendicular projections).
- Projection helper for moving points: foot of p on line ab = a + t(b − a), t = ((p − a)·(b − a)) / |b − a|².
- Colors: the three pieces in sol1 = three light tints (primary `#0cc281`, secondary `#7b61ff`, a warm third), each matched with its
  distance label; traps red `#ef4343`; the answer green `#21c45d`.

## intro — chapter "The question" (1 line, 15 words). Figure (P0 version) on screen from frame 0.
- L0: the triangle drawn as a "yard" outline (fence-post dots at the corners are fine, keep it simple), P0 as a small sprinkler dot,
  the three perpendiculars labelled **1 m, 2 m, 3 m**; a "Area = ?" tag inside the triangle. Shown: 1, 2, 3.

## question (5 lines). Prompt card + figure (P0, labels 1, 2, 3, no "m") + choices row, all up by L0 (full question on screen by ~8 s).
- L0: "AMC 8-style" chip + prompt text; label P on the dot; triangle outline pulses ("equilateral"). No numbers.
- L1: the three perpendiculars pulse in turn as 1, 2, 3 are said; "Area = ?" tag. Shown: 1, 2, 3.
- L2: highlight chips A `6√3`, B `9√3`, C `12√3`. Shown: those.
- L3: highlight chips D `24√3`, E `36√3`. Shown: those.
- L4: "Hi, I'm Vantee." — no new visual.

## asked (3 lines)
- L0: tick marks on all three sides (equal); one side gets a "side = ?" label. No numbers.
- L1: the three right-angle marks at the feet pulse; a dashed "longer" slanted path from P to the bottom side fades in and out next to
  the perpendicular to show the perpendicular is the shortest. No numbers.
- L2: goal row: `1, 2, 3 → area = ?`. Shown: 1, 2, 3.

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question + P0 figure visible.

## sol1 — chapter "Solution 1: split at P" (true-scale P from here on)
- L0: P0 glides to P; draw lines P→T, P→L, P→R (draw-on); the three pieces get their tints: piece PLR (bottom), piece PLT (left), piece PRT (right).
- L1: highlight piece PLR: its base LR (bold, labelled "side") and its height = the perpendicular 1 (same tint). Briefly repeat for the
  other two (base LT with height 2, base RT with height 3). Shown: (labels 1, 2, 3 already on the figure).
- L2: rows on the right panel: `½ × side × 1`, `½ × side × 2`, `½ × side × 3` (each row in its piece's tint). Shown: ½, 1, 2, 3.
- L3: sum row `½ × side × (1 + 2 + 3) = ½ × side × 6`. Shown: ½, 1, 2, 3, 6.
- L4: dashed height from T down to M (label "height"); row `whole area = ½ × side × height`. Shown: ½.
- L5: the two rows line up; "side" and "½" match → `height = 6` (strong beat; label TM "6"). Chime at END of line. Shown: 6.
- L6: fact card: "Distances from any inside point add up to the height" (equilateral triangle icon). No numbers.

## sol1b (7 lines) — same figure; tint the left half T-L-M.
- L0: TM drawn solid; split into two right triangles, right-angle mark at M. No numbers.
- L1: on half TLM: TM "6", LM "x", TL "2x". Shown: 6, x, 2x.
- L2: row `x² + 6² = (2x)²`, then `x² + 36 = 4x²` (keep `(2x)² = 4x²` as its own visible step). Shown: 36, 2x, 4x².
- L3: row `3x² = 36` → `x² = 12`. Shown: 3x², 36, 12.
- L4: rows `x = √12 = √4 × √3 = 2√3`, then `side = 2x = 4√3`; label LM `2√3`, TL / LR `4√3`. Shown: √12, √4, √3, 2√3, 4√3.
- L5: row `Area = ½ × 4√3 × 6 = 12√3` → Answer badge "C · 12√3" (the one strong motion beat + chime at END of line; confetti ok). Shown: ½, 4√3, 6, 12√3.
- L6: back-reference row from sol1: `½ × side × 6 = 3 × side`, then `3 × 4√3 = 12√3` ✓. Shown: 3, 4√3, 12√3 (and ½, 6 in the row).

## sol2 — chapter "Solution 2: walk the point" (fresh copy of the true-scale figure, no pieces; live labels driven by the formula)
Distances shown as live numbers on the three perpendiculars (no sum readout: the voice never reads one out). Move P in small steps or a smooth tween — every position is inside or on the boundary, so all states are valid.
In units: bottom distance = (207.8 − y)/34.64, left/right from the projection lengths / 34.64. Round displayed values to 1 decimal
while moving, and land on exact integers at the stops.
- L0: P pulses; its three labels 1, 2, 3 stay on the figure; a dashed "height" line from T to M flashes once. No new numbers.
- L1: P starts moving straight left (level arrow ←), the bottom label stays "1" (highlight it). Shown: 1.
- L2: 60° arcs at L and at R (the two bottom corners), mirror tick marks on the two slanted sides. Shown: 60°.
- L3: P continues left; the left distance label counts down, the right one counts up (left red-ish shrinking arrow, right green growing).
- L4: P arrives at **Q (20, 173.2)** on the left side: left distance "0", right "5" (rows `2 → 0`, `3 → 5`).
  Right foot from Q: projection onto TR. Shown: 2, 0, 3, 5 (bottom label 1 stays).
- L5: P slides down the left side from Q to the corner **L (0, 207.8)** (arrow along LT); 60° arcs at L (between LT and LR) and at T
  (between TL and TR). Shown: 60°.
- L6: during the slide the bottom label counts 1 → 0, the right label 5 → 6 (rows `1 → 0`, `5 → 6`). Shown: 1, 0, 5, 6.
- L7: at L, the right-side perpendicular from L lands at the midpoint of TR, **(180, 103.9)**, length 6 = the height from that corner
  (highlight it, label "height = 6"). Shown: 6.
- L8: small tag "sum doesn't depend on where P sits". No numbers.

## traps — chapter "Common traps" (red cards; write each wrong work as its own red row, never strike a ½ in a correct row)
- L0: card D `24√3`: row `4√3 × 6 = 24√3` with a red "forgot ½" tag. Shown: 24√3, ½, 4√3, 6.
- L1: card E `36√3`: small half-triangle sketch with the **6 on the bottom** (x = 6) in red, height "?". Shown: 36√3, 6, x.
- L2: rows `side = 2 × 6 = 12`, `12² − 6² = 108`, `√108 = 6√3` (height label 6√3 on the sketch). Shown: 12, 6, 108, 6√3.
- L3: row `½ × 12 × 6√3 = 36√3`, tag "too big!". Shown: ½, 12, 6√3, 36√3.
- L4: card B `9√3`: small equilateral sketch with side **6** in red, half-bottom "3". Shown: 9√3, 6, 3.
- L5: rows `6² − 3² = 27`, `√27 = 3√3` (height label). Shown: 6, 3, 27, √27, 3√3.
- L6: row `½ × 6 × 3√3 = 9√3`. Shown: ½, 6, 3√3, 9√3.
- L7: card A `6√3`: the half-triangle TLM (bottom 2√3, height 6) tinted, the other half faded; row `½ × 2√3 × 6 = 6√3`;
  "one half only" tag. Shown: 6√3, 2√3, 6, ½.

## variant — chapter "Your turn: a variant" (1 line)
- L0: new figure, **OFF-scale P_v (114.9, 132.8)** — feet: bottom (114.9, 207.8), left (61.2, 101.8), right (176.2, 97.4)
  (pixel lengths 75 / 62 / 70.8, NOT 2 : 3 : 4). Labels **bottom 2, left 3, right 4**; "Area = ?" tag. Shown: 2, 3, 4.

## try2 — pause card, hold 5, `<Countdown seconds={5}>`, the variant figure stays visible (still off-scale).

## variant-sol (4 lines) — may keep the off-scale picture (no measuring needed now) or glide P_v to true scale for 9 units:
true-scale P_v' = feet distances 46.2 / 69.3 / 92.4 px (1 unit = 23.09 px); either is fine.
- L0: row `2 + 3 + 4 = 9` → `height = 9` (label the height). Shown: 2, 3, 4, 9.
- L1: half triangle: bottom x, height 9, long side 2x; rows `x² + 9² = 4x²`, `3x² = 81`. Shown: x², 9², 4x², 3x², 81.
- L2: rows `x² = 27`, `x = √27 = 3√3`, `side = 6√3`. Shown: 27, √27, 3√3, 6√3.
- L3: row `Area = ½ × 6√3 × 9 = 27√3` → green answer badge `27√3` (chime at END of line). Shown: ½, 6√3, 9, 27√3.

## recap — chapter "Recap" (3 lines)
- L0: summary card: equilateral triangle, a point with three perpendiculars, `d₁ + d₂ + d₃ = height` written in words
  ("the three distances add up to the height"). No numbers.
- L1: three-step strip: "split at the point → height → side → area" (icons). No numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />`. No numbers.

## Thumb (`ThumbFrame`, chip "AMC 8 Practice")
Hook (96 px): **"Area From 1, 2, 3?"** — the off-scale P0 figure, big, with the three perpendiculars labelled 1, 2, 3 and a "?" inside.
Never the answer, no 6 or height, no choices row.

## meta.json (write as is; add the chapter lines from tts.py at the end of the description)
- **title**: `No Side Length Given? Find the Area Anyway | AMC 8 Geometry` (59 chars)
- **description**:
  ```
  A point inside an equilateral triangle is 1, 2 and 3 away from its sides. Can you find the triangle's area?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the area of an equilateral triangle from a point's distances to its sides, solved by splitting the triangle at the point and with the Pythagorean theorem (Level 5 of 5)
  ```
- **pinned_comment**: `Point P is inside an equilateral triangle, 1, 2 and 3 away from its three sides. What is the triangle's area: 6√3, 9√3, 12√3, 24√3 or 36√3? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_geometry_template:c1-527"`, `"created": "2026-11-18"`, `"posts": []`.
