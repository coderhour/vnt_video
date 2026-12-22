# Builder brief: 2026-12-21-stick-triangle-tenth

Question `amc_practice_amc10_counting_template:c2-016` (AMC 10, level 5). Answer **11/50 (choice B)**.
Choices on screen (KaTeX `\dfrac`, ≥ 48 px): A 3/20, B 11/50, C 1/4, D 37/100, E 49/100.
Variant (every piece at least 1/5) answer **13/100**.
Contract: `narration.json` (60 lines, `caption_digits: true`, fraction captions in `captions`) + `verify.py`
(exact polygon clipping with Fractions, a 2000×2000 grid count, a seeded Monte Carlo; asserts every number below).
Don't change maths or meaning. `meta.json` has `"mp4": "pending"`: app-first, do NOT render video.mp4. Replace its
`CHAPTERS` placeholder line with tts.py's chapter list.
Hook pattern: which is bigger / guess first ("triangle, or no piece under 1/10: which is more likely?"), paid off on L40
(49/100 beats 1/4). Sign-off: "Now go try the variant again without me!"
(`<SignOff start={at('recap', 3, 0.1)} text="Now go try the variant again without me!" />`).
Related older video (same setting, different trick, NOT a duplicate): `2026-11-07-broken-stick` (longest < 2 × shortest,
c1-981). Its stick + "random dot in a square" code is a good base; here everything is the area of right-triangle copies.

Title: "Broken Stick Triangle, No Tiny Pieces | AMC 10 Probability" (58 chars). **Thumb hook: "Which Is Likelier?"**
(no word shared with the title). Pairs considered:
1. **"Broken Stick Triangle, No Tiny Pieces | AMC 10 Probability" / "Which Is Likelier?"** (chosen)
2. "Think It's 1/4? Add One Rule | AMC 10 Probability" / "Snap It Twice!"
3. "Every Piece Over 1/10, and a Triangle? | AMC 10 Probability" / "Snap It Twice!"
4. "Broken Stick, Plus a 1/10 Rule | AMC 10 Probability" / "Triangle or Not?"
5. "Snap a Stick: Triangle AND No Tiny Piece? | AMC 10 Probability" / "Guess First!" (62 chars, too long)
Chosen over #2 because it holds the exact search phrase "broken stick triangle" (query test: "broken stick triangle
probability", "AMC 10 broken stick problem", "stick broken at two points triangle") while #2 has none of those words.

## Global rules
- L-numbers are 1-based over the whole narration (L1 = intro first line … L60 = sign-off).
- Never show **11/50** or **22/100** as a result before L29 (only as plain choice B in the choice row from L5).
- Never show **49/100** as a result before L22, **9/100** before L26, **1/4** as the triangle-rule share before L34
  (plain choices C/E in the choice row are fine). The hook cards (L1–2) show NO numbers for the chances, just "?".
- Variant: never show **16/100** before L53, **13/100** before L55.
- Picture: maths plane, **y UP**, x across. Suggested: origin at screen (260, 800), 1 unit = 680 px, so (1, 1) is at
  (940, 120). Right panel x ≈ 1000–1880 for the stick, rules and sums. Stage above y ≈ 860 (captions).
- **The big triangle** = top half of the unit square, corners (0,0), (0,1), (1,1) (right angle at (0,1), top-left).
  Draw the unit square faint, the diagonal y = x, and the big triangle as the main shape from L13 on.
  Axis ticks at every 1/10 (labels at 0, 1/10, 1/2, 1 only, plus the ones a line speaks, ≥ 48 px).
- **The stick** (right panel, top, e.g. x 1060–1820, y 150): length 1, marks at x and y, pieces coloured
  left = primary green `#0cc281`, middle = purple `#7b61ff`, right = orange (pick one warm, not the error red).
  Keep these piece colours for the matching walls: x-wall green, slanted wall purple, y-wall orange, in BOTH solutions.
- Shades: allowed region light green; cut-off corners red `#ef4343` at ~35 % with a solid red outline; never stack
  more than 2 translucent layers.
- Both solutions end on the **same green hexagon** (good to point out visually, not in words):
  (0.1,0.5), (0.4,0.5), (0.5,0.6), (0.5,0.9), (0.4,0.9), (0.1,0.6).
- Never animate through an invalid state: walls slide in from their own side only (no sweeping past the answer region).

## Scenes

### intro (L1–2) — chapter "The question"
- Frame 0: the stick snapping at two spots (a crack mark each), three coloured pieces drift apart a little.
- L2: two cards side by side with "VS": left "Triangle?" with the three pieces forming a small triangle;
  right "No piece < 1/10?" with the three pieces each over a ruler tick. Both show "?" for the chance. Pulse on "Guess now!".

### question (L3–6)
- Full question card by ~8 s (L3 start): prompt text + stick figure (length 1, two break marks).
- L4: highlight "triangle" and "at least 1/10".  L5: choice row A–E. L6: name line, nothing new.

### asked (L7–9)
- L7: three pieces; the longest one laid next to the other two end to end (they must reach past it).
- L8: equation row "other two = 1 − piece", then "piece < 1 − piece ⟹ piece < 1/2".
- L9: sticky rule card, pinned top-right until the end of sol2: **"each piece: ≥ 1/10 and < 1/2"**.

### try1 (L10) — pause card, `<Countdown seconds={5}>`, question + choices still visible.

### sol1-setup (L11–14) — chapter "Solution 1: shrink, then cut corners"
- L11: label the stick marks x and y.
- L12: unit square appears; one dot at (x, y) linked to the stick marks (e.g. x = 0.3, y = 0.7). Optional: dot hops
  to 2–3 other positions with the stick marks following (any position is valid, so smooth motion is fine).
- L13: diagonal y = x; bottom half fades out (mirror icon / flip hint), top half stays = **big triangle**.
- L14: piece labels on the stick: x, y − x, 1 − y (coloured). "share of this triangle's area" → big triangle outline glows.

### sol1-shrink (L15–22)
- L15: "Rule 1: each piece ≥ 1/10".
- L16: green wall x = 1/10 (vertical, from (0.1,0.1) up to (0.1,1)); the strip left of it fades/greys.
- L17: orange wall y = 9/10 (horizontal); strip above it greys. Show "1 − y ≥ 1/10 ⟹ y ≤ 9/10".
- L18: purple slanted wall y = x + 1/10; strip under it greys.
- L19: the leftover is the **shrunk copy** (0.1,0.2), (0.1,0.9), (0.8,0.9): outline it in green; arrows marking each
  wall parallel to the big triangle's side.
- L20: measure its top side from x = 1/10 to 8/10 with a bracket: "7/10". (Also its left side 0.2→0.9 = 7/10.)
- L21: row "area × (7/10)²".  L22: row "(7/10)² = 49/100 of the big triangle" (first time 49/100 as a result).

### sol1-cut (L23–30)
- L23: "Rule 2: each piece < 1/2".
- L24: green line x = 1/2 inside the copy; corner (0.5,0.6), (0.5,0.9), (0.8,0.9) shades red.
- L25: bracket on its top side 5/10 → 8/10 = "3/10".  L26: row "(3/10)² = 9/100".
- L27: the other two red corners: middle-too-long (0.1,0.6), (0.1,0.9), (0.4,0.9) [line y − x = 1/2, purple] and
  right-too-long (0.1,0.2), (0.1,0.5), (0.4,0.5) [line y = 1/2, orange]. Each labelled 9/100.
- L28: stick shows two half-length pieces filling the whole stick, third piece 0 → "can't both be ≥ 1/2".
- L29: the three red corners separate (gaps visible); row "49 − 3 × 9 = 22"; leftover hexagon glows green.
- L30: "22/100 = 11/50" → answer badge **B 11/50** (chime at END of the line).

### sol2 (L31–41) — chapter "Solution 2: start from one over four"
- Fresh big triangle (no walls). L32: green x = 1/2 and orange y = 1/2 lines. L33: purple y − x = 1/2 line;
  the **middle triangle** (0,0.5), (0.5,0.5), (0.5,1) shades green; mark the three midpoints.
- L34: row "(1/2)² = 1/4". L35: small tag "famous broken-stick answer"; then "now trim pieces < 1/10".
- L36: zoom/highlight corner (0, 0.5): green line x = 1/10 cuts the tiny triangle (0,0.5), (0.1,0.5), (0.1,0.6) red.
- L37: bracket "1/10", row "(1/10)² = 1/100"; then the other two tiny corners red: (0.4,0.5), (0.5,0.5), (0.5,0.6)
  [purple line y − x = 1/10] and (0.4,0.9), (0.5,0.9), (0.5,1) [orange line y = 9/10].
- L38: stick with two tiny pieces → third piece > 1/2 (red), so no overlap.
- L39: row "1/4 − 3/100 = 22/100 = 11/50" + green hexagon (same one as sol1).
- L40: the two hook cards return with their numbers: left "Triangle: 1/4", right "No piece < 1/10: 49/100", the right
  card gets a ✓ (it is the likelier one). L41: "When to pick it" tag: "already know 1/4".

### traps (L42–48) — chapter "Common traps"
- One red trap card per choice, value + the sum:
  - L42 C 1/4: "triangle rule only" (middle triangle picture, no tiny corners cut).
  - L43 E 49/100: "1/10 rule only" (shrunk copy, no corners cut).
  - L44–46 D 37/100: shrunk copy with a red dashed WRONG wall at x = 6/10 (1/10 + 1/2) and the correct green wall at
    x = 1/2; wrong corner (0.6,0.7), (0.6,0.9), (0.8,0.9) bracket "2/10"; sum "49/100 − 3 × 4/100 = 37/100" (L46);
    then highlight "x ≥ 1/2", not 6/10.
  - L47–48 A 3/20: "1/4 − 1/10 = 3/20" struck through in red, next to the right "1/4 − 3/100" (L48).

### variant (L49–50) — chapter "Your turn: one over five"
- Card: "each piece ≥ 1/5, and a triangle. Chance?" with the stick. Choice-free.
### try2 (L51) — pause card, `<Countdown seconds={5}>`, the variant card still visible.

### variant-answer (L52–56) — chapter "One over five: the answer"
- Same plane. L52: walls x = 1/5, y = 4/5, y = x + 1/5 → copy (0.2,0.4), (0.2,0.8), (0.6,0.8); "1 − 3/5 = 2/5" side bracket.
- L53: "(2/5)² = 16/100".  L54: x = 1/2 cuts corner (0.5,0.7), (0.5,0.8), (0.6,0.8): bracket 5/10 → 6/10 = "1/10";
  "(1/10)² = 1/100"; the other two corners (0.2,0.7), (0.2,0.8), (0.3,0.8) and (0.2,0.4), (0.2,0.5), (0.3,0.5) red.
- L55: "16 − 3 = 13" → badge **13/100** (chime at end).  L56: row "1/4 − 3 × (1/5)² = 25/100 − 12/100 = 13/100" ✓.

### recap (L57–60) — chapter "Recap"
- L57: stick → dot → big triangle (small icons). L58: shrunk copy + 3 red corners (sol1 picture, small).
- L59: rule card "side × k ⟹ area × k²". L60: SignOff card.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 10 Practice". Hook 96 px: **"Which Is Likelier?"** (black, "Likelier?" in purple).
- Figure, big: the stick snapped in two places (three coloured pieces with jagged ends) across the top; below it two
  cards with a big "VS": left a triangle built from the three pieces, right the three pieces over a ruler with "≥ 1/10".
  No numbers for the chances, no answer, no choices, no captions.
