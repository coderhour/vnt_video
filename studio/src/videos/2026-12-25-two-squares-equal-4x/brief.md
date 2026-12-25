# Builder brief: 2026-12-25-two-squares-equal-4x

Question `amc_practice_amc10_algebra_template:c6-149` (AMC 10, level 4).
Prompt: What is the sum of \(x+y\) over all ordered pairs \((x,y)\) of integers with \(x^2-2xy+2y^2=4x\)?
Choices: A 16, **B 24** (correct), C 28, D 32, E 40. Variant (= 6x): **36**.
Core trick: (x − y − 2)² = 4 + 4y − y² fences y into 0…4 and must be a perfect square (only y = 0, 4). Second way: with d = x − y, (d − 2)² + (y − 2)² = 8 = 4 + 4.
Hook pattern: **trap-first** (as assigned: "The tempting answer is sixteen"), paid off in `traps` L0–L1 and `recap` L1. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace its `CHAPTERS` line with the chapter lines from tts.py.
`verify.py` asserts every number below. 59 lines, numbered L0, L1… inside each scene. `caption_digits: true`; `captions` is keyed by the exact line text, so if a line is reworded, move its key.
Nearest videos, not duplicates: `2026-12-25-tilted-oval-49` (count pairs, no linear term, second way = a third number) and `2026-12-22-hidden-square-lock` (positive pairs, sum of two squares = 425).
Keep it looking different: the picture here is a **fence** around y, then the oval that turns into a circle.

## Fixed look
- Colours: x purple `#7b61ff`, y green `#0cc281`, d amber `#e08a00`, text `#333`, traps red `#ef4343`, correct `#21c45d`. Maths ≥ 48 px, everything above y ≈ 860, right edge ≤ 1880.
- **Oval figure** (left panel): integer grid x −1…9, y −1…5, 80 px per unit both ways, origin at screen (180, 640), y up (so x 100–900, y 240–720). Tick labels only 4 and 8 on x, 4 on y. These labels first appear at sol1-pairs L0 (before that, the axes and grid carry no numbers, so y = 4 isn't hinted).
  Draw the curve from the formula, for t in [0, 2π]: `y = 2 + √8 sin t`, `x = 2 + √8 cos t + y`. It spans x 0…8 and y about −0.83…4.83, centre (4, 2), leaning up to the right. Never draw it upright or as a circle on x–y axes.
- The 4 dots: (0, 0), (4, 0), (4, 4), (8, 4). They are a leaning parallelogram, not a rectangle.
- **Circle figure** (sol2-eight only): same scale and origin, axes d and y, centre (2, 2), radius √8 ≈ 2.83 (226 px). The same 4 pairs are at (d, y) = (0, 0), (4, 0), (0, 4), (4, 4): a true square.
- **Fence table** (right panel, x 960–1860), columns `y`, `4 + 4y − y²`, verdict; rows in order of y, slots fixed from the start:
  −1: −1 ✗ | 0: 4 = 2² ✓ | 1: 7 ✗ | 2: 8 ✗ | 3: 7 ✗ | 4: 4 = 2² ✓ | 5: −1 ✗.

## Global rules
- No dots on the oval before sol1-pairs, and no tick label or mark hinting that y = 0 and 4 hit before their line in sol1-fence.
- Never show "24" (other than as a neutral choice), a lit choice B, or the four sums together before sol1-total. In the intro, 16 has a red cross and no working; its reason waits for `traps` L0.
- Table values appear only on their own line. Nothing of the variant's pairs or 36 before variant-sol L4 / L5.
- Brackets are always on screen when the voice says "…, squared": `(y + 2)²`, `(x − y − 2)²`, `(d − 2)²`.
- Steps between whole y values are jumps, never a slide with a changing label.

## Scenes
**intro** (L0–1): frame 0 has the big equation `x² − 2xy + 2y² = 4x` above the bare oval (no dots, no ticks) and a tile `16`. L0: red cross on the tile. L1: a neutral row of blank pair cards `( ▢ , ▢ )` (draw them running off the edge, so their number isn't a hint), an arrow to the crossed 16.

**question** (L0–3): the full question card and the figure from L0. L0: highlight "sum of x + y" and "ordered pairs of integers". L1: sweep the equation. L2: choice row A–E, neutral, each lit as read.

**asked** (L0–1): L0: number line −3…3, 0 and the negatives lit. L1: three step chips `find every pair` → `x + y for each` → `add them all`; `x + y` gets the strongest highlight.

**try1** (pause, hold 5): question + choices, `<Countdown seconds={5}>`.

**sol1-tidy** (chapter "Solution 1: Fence in y"; equation rows, one per line)
- L0: chip "fix y, find x"; `x² − 2xy + 2y² − 4x = 0`, the two terms −2xy and −4x in purple.
- L1: they travel together: `x² − (2y + 4)x + 2y² = 0`; side note `−2xy − 4x = −(2y + 4)x`.
- L2: side note `(2y + 4) ÷ 2 = y + 2`.
- L3: `x² − (2y + 4)x = −2y²`, then `x² − (2y + 4)x + (y + 2)² = (y + 2)² − 2y²`, both added terms in green.
- L4: left side folds into `(x − (y + 2))² = (x − y − 2)²`.
- L5: `(y + 2)² = y² + 4y + 4`. L6: `y² + 4y + 4 − 2y² = 4 + 4y − y²`; boxed result `(x − y − 2)² = 4 + 4y − y²`.

**sol1-fence** (oval left, table right; boxed result as a header)
- L0: tag the left side "a whole number, squared", the right side "must be a perfect square".
- L1–L4: a horizontal line on the oval jumps to each y as it is named and its table row lands: hit = green row and line, miss = grey. At y = 5 and y = −1 the line misses the oval completely.
- L4: "?" arrows above y = 5 and below y = −1.
- L5: `8 − (y − 2)² = 8 − (y² − 4y + 4) = 4 + 4y − y²`.
- L6: chips `y = 5, −1: 8 − 3² = −1`, `y = 6, −2: 8 − 4² = −8`; a fence closes around rows 0…4, then only rows 0 and 4 stay lit.

**sol1-pairs** (oval left, rows right)
- L0: `y = 0: (x − 2)² = 4`, `x − 2 = 2` or `x − 2 = −2`. L1: `x = 4`, `x = 0`; dots pop at (4, 0) and (0, 0) with labels.
- L2: `y = 4: (x − 6)² = 4`, `x − 6 = 2 or −2`, `x = 8`, `x = 4`; dots pop at (8, 4) and (4, 4).
- L3: `8² − 2·8·4 + 2·4² = 64 − 64 + 32 = 32` and `4 · 8 = 32`, a tick.

**sol1-total** (hold 1.5): L0: four cards `(0, 0) → 0`, `(4, 0) → 4`, `(4, 4) → 8`, `(8, 4) → 12`, each sum landing on its number. L1: `0 + 4 + 8 + 12 = 24` in `Answer`, chip B green, chime at the END of L1.

**sol2-split** (chapter "Solution 2: Two squares"; rows, one per line)
- L0: `x² − 2xy + y² + y² = 4x`, 2y² splitting into two green tiles. L1: `(x − y)² + y² = 4x`.
- L2: `d = x − y`, `x = d + y`. L3: `4x = 4d + 4y`; `d² + y² = 4d + 4y`.
- L4: `d² − 4d + y² − 4y = 0`, then `(d² − 4d + 4) + (y² − 4y + 4) = 8` with the `0 + 4 + 4 = 8` side note. L5: boxed `(d − 2)² + (y − 2)² = 8`.

**sol2-eight** (hold 0.5)
- L0: tiles 0, 1, 4 (and `9 > 8` greyed). L1: `4 + 4 = 8`; small notes `8 − 0 = 8 ✗`, `8 − 1 = 7 ✗`; `d − 2 = ±2`, `y − 2 = ±2`.
- L2: 2 × 2 table, d = 0, 4 across and y = 0, 4 down. L3: its cells fill with x = d + y: (0, 0), (4, 0), (4, 4), (8, 4); then `0 + 4 + 8 + 12 = 24`.
- L4: the one strong motion beat: the oval with its 4 dots slides row by row (each height y moves left by y): `x_shown = d + k·y`, k from 1 to 0. Hide the grid and all point labels while k is between 1 and 0 (in-between points aren't whole);
  when it lands, relabel the horizontal axis d, show the grid again and outline the square of dots.
- L5: method cards "Fence in y" / "Two squares", the second lit, `−2xy` and the spare `y²` highlighted in the equation.

**traps** (chapter "Common traps"; choice row on top, one red card per choice)
- L0, A: `0 + 4 + 4 + 8 = 16`, tag "x only". L1: same card, green `y: 0 + 0 + 4 + 4 = 8`, then `16 + 8 = 24`.
- L2, D: `16 + 16 = 32`, the second 16 crossed with "y adds to 8". L3, C: `(4, 0) → (0, 4)`, `24 + 4 = 28`. L4, E: `(8, 4) → (4, 8)`, `28 + 12 = 40`.
- L5: test (0, 4): left `0² − 2·0·4 + 2·4² = 32`, right `4 · 0 = 0`, `32 ≠ 0`; both flips crossed out (small note for (4, 8): `80 ≠ 16`).

**variant** (chapter "Your turn: a variant"; L0–1): question card `x² − 2xy + 2y² = 6x`, the 6 highlighted; L1: `sum of x + y` highlighted. **try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-sol** (hold 1.5; no figure needed)
- L0: `d = x − y`, `d² + y² = 6d + 6y`. L1: `6 ÷ 2 = 3`, `3² = 9`, `(d² − 6d + 9) + (y² − 6y + 9) = 18`. L2: `(d − 3)² + (y − 3)² = 18`.
- L3: tiles 0, 1, 4, 9, 16; `9 + 9 = 18`; small note: 18, 17, 14 and 2 (what 0, 1, 4 and 16 leave) are not squares.
- L4: `d − 3 = ±3`, `y − 3 = ±3`; 2 × 2 table with d, y ∈ {0, 6}, cells x = d + y: (0, 0), (6, 0), (6, 6), (12, 6).
- L5: `0 + 6 + 12 + 18 = 36` in `Answer`, chime at the end of the line.

**recap** (chapter "Recap", hold 2): L0: `(d − 2)² + (y − 2)² = 8` over the oval with its 4 dots. L1: two chips `x: 16 ✗` and `x + y: 24 ✓`. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"Guess Forever?"** ("Forever?" in red). Figure: the equation `x² − 2xy + 2y² = 4x`, big, over two large empty tiles `x = ▢` (purple) and `y = ▢` (green).
No oval, dots, d, or fence on it (they give the idea away), no 16 or 24, no choice row.

## Title choice (5 pairs considered)
1. "x² − 2xy + 2y² = 4x: Find Every Pair | AMC 10 Algebra" / "Guess Forever?" ← chosen
2. "2 Unknowns, 1 Equation: Can You Solve It? | AMC 10 Algebra" / "Where to Start?"
3. "It Looks Endless: Which Integers Fit? | AMC 10 Algebra" / "x = ? y = ?"
4. "16 or 24? Add Up Every Pair | AMC 10 Algebra" / "Read It Twice"
5. "The Oval That Hides a Circle | AMC 10 Algebra" / "Which Dots Hit?"
#1 beat #2: it carries the exact equation a kid would search for, and the thumb asks whether the list ever ends.
Query test: "x^2 - 2xy + 2y^2 = 4x integer solutions", "AMC 10 algebra integer solutions", "completing the square two variables": all in the title or description lines 1–3.
