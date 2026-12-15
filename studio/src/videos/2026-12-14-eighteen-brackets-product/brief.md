# Build brief: 2026-12-14-eighteen-brackets-product

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-103` (difficulty 5). Answer **19/10**
(choice C, index 2). Variant (brackets 1 + 1/(2×4) up to 1 + 1/(9×11)) answer **15/11**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-01-triangle-fraction-chain`** (its VARIANT ∏(1 − 1/n²) is the reciprocal family of this product:
(n+1)²/(n(n+2)) = 1/(1 − 1/(n+1)²); main problem: product of 1 − 1/T, solved by a running-product LEFT COLUMN and two
split teal/purple chains). Keep visuals different: no left-column running list, no teal/purple "first parts / second
parts" chains. This video's signature visuals are the **square tops** and the **tally board** (sol1) and the **bracket
track** (sol2). Our sol2 (running product, 3/2 → 6/4, tops +2 / bottoms +1) parallels that video's sol1, so
its look must differ most there: one badge riding the track, never a stacked list. Also related: `2026-10-30-telescoping-product`, `2026-11-18-triple-product-fractions` (different problems).

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card):
"What is \(\left(1+\frac{1}{1\times3}\right)\left(1+\frac{1}{2\times4}\right)\left(1+\frac{1}{3\times5}\right)\cdots\left(1+\frac{1}{18\times20}\right)\)?"
Choices (in this order): A 19/20, B 36/19, C 19/10, D 40/21, E 20/9 (render with `\dfrac`).

Hook pattern: **real-world setup** (one story line: Wendell, 18 brackets, dead calculator; then "Can you help?"). No size
claim, no method named, no choice ruled out.

## Global rules
- Never show 38/20 before sol1-tally L6, or 19/10 / a ✓ on choice C before sol1-tally L7 (reveal); the "tops +2 /
  bottoms +1" rule first appears in sol2 L5.
  "Perfect squares" / the word "square" first appears in sol1-squares L5. No tally board before sol1-tally L3.
- Never show the variant's answer 15/11, 30/22, or "3 and 10 stay" before variant-answer. The variant and try2 cards show
  only the variant product (no choices).
- Pre-pause scenes (intro, question, asked, try1) show only the product and the choices: no 4/3, no squares, no 38.
- Full question card (product) AND the A–E choice row on screen by ~8 s: the card appears at question L1 ("Hi, I'm
  Vantee.", ~5 s), with the choice row already in place (dimmed until L4–L5 voice it).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. `\dfrac` everywhere, never `\tfrac`.
- Never chain false equations: every `=` in a row must be true from its left neighbour. E.g. write `2 × 4 + 1 = 9` and
  `9 = 3 × 3` as two rows, or `2 × 4 + 1 = 9 = 3 × 3` (true chain) — never `2×4=8+1=9`.
- Reveals (sol1-tally L7, variant-answer L4): chime at the START of the answer line, strong motion beat on the answer.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. Tops of brackets / squares use primary
  `#0cc281`; bottoms use secondary `#7b61ff` (keep this mapping all video long).

## Shared visual: the bracket track
A horizontal strip of 18 small bracket tiles (≈ 90 px wide each, two rows of 9 if needed, or a scrolling strip showing
tiles 1–4, a "⋯" gap and tile 18). Each tile shows `1 + \dfrac{1}{n×(n+2)}` in compact form. In the intro the strip is
big; later it sits at the top (y ≈ 120, scale 0.6). Variant strip: tiles 2×4 … 9×11 (8 tiles).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the full product (KaTeX, ~64 px) center stage, plus a small cartoon calculator icon (flat, grey) with a dark
screen and a tiny "✕" / dead battery glyph. A name tag "Wendell" over the calculator. "Can you help?" pill fades in on
the last words. Numbers on screen: 18 (a "18 brackets" chip over the product, fades in on "eighteen").

### question, 5 lines
Product slides up to y ≈ 200; prompt card ("What is …?") with the product + choice row under it on L1.
- L2: highlight the first two brackets (1×3, 2×4) as spoken.
- L3: highlight the "⋯" and the last bracket (18×20).
- L4: choice chips A 19/20, B 36/19, C 19/10 light up as said. L5: D 40/21, E 20/9.

### asked, 2 lines
"What we know" panel:
- L1: under brackets 1×3 and 2×4, little "two apart" arcs (+2) linking 1→3 and 2→4. Numbers: 1, 3.
- L2: row `first number: 1, 2, 3, …, 18` → chip `18 brackets`; goal row "product = ?". Numbers: 1, 18.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, product card + choice row visible, calm.

### sol1-squares (chapter "Solution 1: squares on top"), 8 lines
Four bracket cards in a row (big, ~260 px wide), each morphing into one fraction.
- L1: three cards appear showing `1 + 1/(1×3)`, `1 + 1/(2×4)`, `1 + 1/(3×5)` (all on the question card already);
  card 1 lit, the others dim. Numbers: none new.
- L2: card 1: `1 × 3 = 3`, then `1 + 1/3 = 4/3`. Numbers: 1, 3, 4.
- L3: card 2: `2 × 4 = 8`, then `1 + 1/8 = 9/8`. Numbers: 2, 4, 8, 9.
- L4: card 3 morphs to 16/15; a 4th card slides in already showing 25/24 (no 4×6 label: unsaid). Tops pulse green.
  Numbers: 16, 15, 25, 24.
- L5: the four tops lift above the cards and become little SQUARE dot grids: 2×2, 3×3, 4×4, 5×5 dots (green), labelled
  4, 9, 16, 25 and "perfect squares!" (the aha: one strong motion beat). Numbers: 4, 9, 16, 25.
- L6: a 3×3 dot grid; a 2×4 rectangle of dots (purple) plus one extra green dot rearranges into the 3×3 square. Rows
  `2 × 4 + 1 = 9` and `9 = 3 × 3`. Numbers: 2, 4, 1, 9, 3.
- L7: on a small number line, a number k with its neighbours k−1, k+1 marked; row `(k − 1) × (k + 1) + 1 = k × k`
  (spoken "neighbors"). Numbers: 1 (from "add one").
- L8: last bracket card: `1 + 1/(18×20)` morphs to `\dfrac{19 × 19}{18 × 20}` (19 green, 18 and 20 purple; 19 sits
  between them on the number line). Numbers: 19, 18, 20.

### sol1-tally, 7 lines
One huge fraction across the stage, top row green, bottom row purple, written as products (not multiplied out):
- L1: top row `2·2 × 3·3 × 4·4 × ⋯ × 19·19` builds left to right. Numbers: 2, 3, 19.
- L2: bottom row `1·3 × 2·4 × ⋯ × 18·20`. Numbers: 1, 3, 2, 4, 18, 20.
- L3: the **tally board** slides in below the fraction: columns 1–20 (compact, ~80 px each), two counter rows "top" and
  "bottom" with tick marks. Columns 3…18 fill with 2 green ticks and 2 purple ticks (fast sweep left to right).
  Numbers: 3, 18.
- L4: columns 3…18 grey out with a strike (cancelled pairs) — "cancel" beat. Then columns 2 and 19 glow: top 2 ticks,
  bottom 1 tick. Numbers: 2, 19.
- L5: columns 1 and 20 glow: bottom 1 tick, top 0. Survivors fly out to a row `\dfrac{2 × 19}{1 × 20}`.
  Numbers: 1, 20, 2, 19.
- L6: row `\dfrac{2 × 19}{1 × 20} = \dfrac{38}{20}`, then a "÷2" tag on top and bottom (no result yet).
  Numbers: 38, 20.
- L7: `= \dfrac{19}{10}` big in green; choice C chip turns green with ✓. Numbers: 19, 10.

### sol2 (chapter "Solution 2: multiply as you go"), 7 lines
The bracket track at top (tiles 1–4 … 18). A single "running product" counter badge rides along the track above the
current tile (it moves tile to tile; never a column list).
- L1: badge appears over tile 1. Numbers: none.
- L2: `\dfrac{4}{3} × \dfrac{9}{8} = \dfrac{3}{2}`; badge moves to tile 2 showing 3/2. Numbers: 4, 3, 9, 8, 2.
- L3: badge to tile 3: `× \dfrac{16}{15}` → 8/5; tile 4 → 5/3. Numbers: 16, 15, 8, 5, 3.
- L4: the four badge values drop onto the track as `4/3, 6/4, 8/5, 10/6` (3/2 morphs into 6/4, 5/3 into 10/6).
  Numbers: 4, 3, 6, 8, 5, 10.
- L5: "+2" arrows between the tops (green), "+1" arrows between the bottoms (purple). Badge flies along the track to
  tile 18 and reads `\dfrac{38}{20}`. Numbers: 2, 1, 18, 38, 20.
- L6: badge shows `= \dfrac{19}{10}` (green); the badge does a quick hop across all 18 tiles ("same way every time").
  Numbers: 19, 10.
- L7: "When to use it" pill: "no shortcut in sight? a few steps show the pattern".

### traps (chapter "Common traps"), 7 lines
Bracket track at top (tiles 1–4 … 17, 18); badge values appear only as spoken.
- L1 (B 36/19): red card "B  36/19"; on the track, badge stops at tile 17, value 36/19 under it, tile 18 dimmed.
  Numbers: 36, 19.
- L2 (D 40/21): red card "D  40/21"; an extra red ghost tile "19×21" after tile 18, value 40/21 under it.
  Numbers: 40, 21.
- L3: track brackets from `1×3` to `18×20` and a count chip `18`. Numbers: 1, 3, 18, 20.
- L4 (A 19/20): red card "A  19/20"; recall row `\dfrac{2 × 19}{1 × 20}` with the 2 struck in red → `\dfrac{19}{20}`.
  Numbers: 19, 20, 2.
- L5: row `each bracket > 1` → `product > 1`, while `19/20 < 1` gets a red ✗. Numbers: 1.
- L6 (E 20/9): red card "E  20/9"; row `\dfrac{20}{9} > 2`, then a words row "top < 2 × bottom" (no extra numbers).
  Numbers: 20, 9, 2.
- L7: row `38 < 2 × 20 = 40` (true chain) → `answer < 2`, E gets the red ✗. Numbers: 38, 2, 20, 40.
Every wrong chip ends red ✗; C stays green.

### variant (chapter "Your turn: start at two times four"), 2 lines
Variant product card: `\left(1+\dfrac{1}{2×4}\right)\left(1+\dfrac{1}{3×5}\right)\cdots\left(1+\dfrac{1}{9×11}\right)`.
- L1: highlight the first two brackets. Numbers: 1, 2, 4, 3, 5.
- L2: highlight the last bracket and "= ?". Numbers: 9, 11.
### try2 (pause, hold 5) — variant card + countdown, no choices.

### variant-answer (chapter "Start at two times four: the answer"), 4 lines
- L1: square dot-grid tops again: 3×3 … 10×10 (show 3×3, "⋯", 10×10 as small grids). Numbers: 3, 10.
- L2: compact tally board columns 2–11: columns 4–9 cancel (struck), 3 and 10 glow on top, 2 and 11 on the bottom.
  Numbers: 4, 9, 3, 10, 2, 11.
- L3: rows `3 × 10 = 30`, `2 × 11 = 22`, then `\dfrac{30}{22}` with "÷2" tags. Numbers: 3, 10, 30, 2, 11, 22.
- L4: `= \dfrac{15}{11}` big, green; chime. Numbers: 15, 11.

### recap (chapter "Recap"), 3 lines
- L1: one bracket card morphing to a fraction with a square top (dot grid). 
- L2: mini tally board with everything struck except the two ends.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Square tops are everywhere once you start looking. Happy hunting!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook **"Multiply Them All?"** at 96 px; figure: the product written big (first three brackets,
"⋯", last bracket 18×20) with the dead-calculator icon. No answer, no choices, no squares hint.

## Title options (title | thumb hook)
1. **18 Brackets, No Calculator | AMC 8 Telescoping Product** | Multiply Them All?  ← picked
2. (1 + 1/(1×3))⋯(1 + 1/(18×20)) = ? | AMC 8 Telescoping | Calculator Dead?
3. Wendell's Calculator Died: 18 Brackets | AMC 8 Fractions | Help Wendell?
4. Multiply 18 Fractions by Hand? | AMC 8 Telescoping Product | Find the Product
5. 1 + 1/(n(n+2)), 18 Times | AMC 8 Telescoping Product | Do It by Hand?
Picked 1 over 2: a number + a concrete challenge reads in ~26 chars on phones, and "Telescoping Product" is the search
phrase; the raw-formula title (2) is unreadable at feed size and was used by the near-twin.
