# Build brief: 2026-11-30-quadratic-mirror-rule

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c6-057` (difficulty 5, algebra / polynomial identity).
Answer **4** = **choice D** (index 3): x², x² − x, x² + x + 1, x² − 2x + 1. Variant (linear P(x) = ax + b) answer **2**: −x, 1 − x.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus caption overrides in `captions` for every algebra line.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down).
Stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"`; its description has a `CHAPTERS` placeholder line to
replace with the chapter lines from `tts.py`.

Bank prompt (verbatim on the question card): "How many polynomials \(P(x)=ax^2+bx+c\) with real coefficients and \(a\ne0\)
satisfy \(P(x)P(-x)=P(x^2)\) for every real number \(x\)?"  Choices (A–E): 1, 2, 3, 4, 6.

**No figure** (bank has no SVG). Visual language (keep fixed for the whole video):
- **Mirror motif**: a vertical dashed "mirror" line at x = 960. `P(x)` card on the left, `P(−x)` card on the right.
  The steady part `ax² + c` is green `#0cc281` on both sides; the flipping middle term is purple `#7b61ff`: `+bx` left,
  `−bx` right (the sign flips with a quick flip animation as it crosses the mirror).
- **Coefficient table** (sol1-match, variant-answer): 3 columns `x⁴ | x² | constant`, two rows `left` / `right`,
  each matched column lights up in turn and drops its equation underneath.
- **Case tree** (sol1-cases): root `b² + b = 2c` → branches `c = 0` (left) and `c = 1` (right) → leaves are four polynomial
  cards. Cards stay up into sol2 and become the "candidates" there.
- KaTeX rows ≥ 56 px, one idea per row, longest row ends before x ≈ 1880. Real minus signs (−), `\cdot` for times.

Hook pattern: **real-world setup** (assigned): one line of story, "Miss Lee writes a rule on the board". No invented stat,
no answer, rules out no choice.

## TTS notes
- "Miss Lee" must be heard as "Miss Lee" (not "Mislee"/"misled"). If it mishears, use "Coach Lee" and list it.
- "a x squared": the article-like "a" can be swallowed. If the check flags it, reword to "a times x squared" and list it.
- CAPITALISED emphasis to keep: "EVERY" (asked L1), "TWO" (traps L2), "NEGATIVE" (variant-answer L6).
- "two a c x squared": if heard as "two A C X squared" that's fine; if "to a" appears, use "two times a c, x squared".

## Global rules
- Full question card AND the A–E choice row on screen by ~8–10 s (question L2–L3 build the card, L4 the choices).
- Never show "4", a ✓ on D, or the count of leaves before sol1-cases L7 ("Four!"). The four polynomial cards may appear
  one by one (L2 and L5) but with no total and no counter. Never show the four answer polynomials before sol1-cases L2.
- Variant: never show "2" as the count, or `−x` / `1 − x` before variant-answer L5; the count "2 lines" only on L6.
  variant/try2 cards show only the variant question (no choices).
- Shown == said: each line's numbers/expressions below are what must be on screen while spoken.
- Reveals (sol1-cases L7 "Four!", variant-answer L6 "Two lines!"): chime at the END of the line; strong motion beat
  only there. Trap cards in error red `#ef4343`; correct values in success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines (≤ 8 s total)
Frame 0: a green chalkboard panel (rounded, x 360–1560, y 160–620) with the rule already written in chalk-white KaTeX:
`P(x) · P(−x) = P(x²)` at ~96 px, and a small "Miss Lee" name chip at its top-left corner.
- L1: the rule underlines itself left to right as it is read (P(x), then P(−x), then P(x²)).
- L2: a big "How many quadratics?" with a "?" pulse below the board.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): board shrinks to the top-left; prompt card fades in (chip "AMC 10-style").
- L2: highlight `P(x) = ax² + bx + c` and "a ≠ 0" (green), "real coefficients".
- L3: highlight `P(x)P(−x) = P(x²)` and "for every real number x".
- L4: choice row A 1, B 2, C 3, D 4, E 6, each chip in as said.

### asked, 2 lines
- L1: two badges: `a ≠ 0 → a true quadratic` and `for EVERY x` (EVERY in bold purple).
- L2: three blank slots `a = ?  b = ?  c = ?` with a counter label "how many triples (a, b, c)?" (no number).

### try1 (pause, hold 5)
`<PauseCard>`, `<Countdown seconds={5}>`; prompt card + choice row visible.

### sol1-pair (chapter "Solution 1: match coefficients"), 5 lines
- L1: `P(x) = ax² + bx + c` on the left of the mirror; `−x` slides in for each x; the purple `bx` term flips to `−bx`.
  The green `ax²` and `c` stay unchanged ("(−x)² = x²" small note under ax²).
- L2: right of the mirror: `P(−x) = ax² − bx + c`.
- L3: both cards regroup: `(ax² + c) + bx` and `(ax² + c) − bx`, green brackets around ax² + c.
- L4: text chip "(sum) × (difference) = (first)² − (second)²" with the generic `(A + B)(A − B) = A² − B²`.
- L5: row `P(x) · P(−x) = (ax² + c)² − (bx)²` (top of the stage, stays through sol1-expand).

### sol1-expand, 3 lines
- L1: under it: `(ax² + c)² = a²x⁴ + 2acx² + c²`.
- L2: `Left = a²x⁴ + 2acx² + c² − b²x²` (the `− b²x²` in purple slides in).
- L3: `Right = P(x²) = ax⁴ + bx² + c`: animate each x in `ax² + bx + c` being replaced by `x²`.

### sol1-match, 4 lines
Coefficient table: columns `x⁴ | x² | constant`; row Left: `a² | 2ac − b² | c²`; row Right: `a | b | c`.
- L1: table builds; caption-free note "same polynomial ⇒ same number in front of each power".
- L2: x⁴ column lights: `a² = a` → `a ≠ 0` → `a = 1` (boxed green).
- L3: constant column: `c² = c` → `c = 0 or 1`.
- L4: x² column: `2ac − b² = b` → with a = 1 → `b² + b = 2c` (boxed; this is the tree root next scene).

### sol1-cases, 7 lines (case tree)
- L1: root `b² + b = 2c`; left branch `c = 0`: `b² + b = 0` → `b(b + 1) = 0`.
- L2: `b = 0 or −1` → two leaf cards: `x²`, `x² − x`.
- L3: right branch `c = 1`: `b² + b = 2` → `b² + b − 2 = 0`.
- L4: `(b + 2)(b − 1) = 0` → `b = −2 or 1`.
- L5: two leaf cards: `x² − 2x + 1`, `x² + x + 1`.
- L6: leaves pulse in turn (no number shown) "2 cases × 2 each".
- L7: big `4` badge + ✓ on choice D (row reappears at the bottom of the stage). Chime at end of line.

### sol2 (chapter "Solution 2: smart numbers"), 12 lines
Left panel = steps, right panel = the four candidate cards (reused) once L8 lands.
- L1: title card "Plug in smart numbers" with chips `x = 0`, `x = 1`.
- L2: `a²x⁴` (left) vs `ax⁴` (right) → `a = 1`.
- L3: `x = 0`: `P(0) · P(0) = P(0)` → `c² = c` → `c = 0 or 1` (show c² = c as the middle row: P(0) = c).
- L4: `x = 1`: `P(1) · P(−1) = P(1)` (note: 1² = 1).
- L5: `P(1) · P(−1) − P(1) = 0` → `P(1) · (P(−1) − 1) = 0` → `P(1) = 0` or `P(−1) = 1`.
- L6: `P(1) = 1 + b + c = 0` → `b = −1 − c`.
- L7: `P(−1) = 1 − b + c = 1` → `b = c`.
- L8: small 2×2 table: c = 0 → b = −1, 0; c = 1 → b = −2, 1. The four candidate cards appear (same cards as sol1).
- L9: "clues ≠ proof" sticker; each card gets an empty check box.
- L10: highlight `x² − 2x + 1 = (x − 1)²`; all four boxes tick ✓ in turn as "Each one passes" is said.
- L11: row `(x − 1)² · (x + 1)² = (x² − 1)² = P(x²)` (P(−x) = (−x − 1)² = (x + 1)² as a small note).
- L12: "pick this when…" card: "expanding gets messy → smart numbers find candidates fast".

### traps (chapter "Common traps"), 7 lines (red trap cards, each with its sum)
- L1–L2: card "B: 2": tree with only the `c = 1` branch lit, the `c = 0` branch greyed: `x² + x + 1`, `x² − 2x + 1` → "2".
  L2: `c² = c ⇒ c = 0 or c = 1` with both branches lighting up green.
- L3–L4: card "C: 3": `b² + b = 0` → `÷ b` (red) → `b + 1 = 0` → `b = −1` only. The `x²` leaf card fades out with a red ✗
  "lost!" → remaining cards `x² − x`, `x² + x + 1`, `x² − 2x + 1` → "3". Banner "Never divide by something that could be 0".
- L5–L6: card "A: 1": `bx` struck out; `b = 0` → `b² + b = 2c` → `0 = 2c` → `c = 0` → only `x²` → "1".
  Then the `x² − x` card pops in with a green ✓ ("works too!").
- L7: card "E: 6": "each case: at most 2 values of b" → `2 × 2 = 4 < 6`.

### variant (chapter "Your turn: a straight line"), 2 lines
- L1: board again with `P(x) · P(−x) = P(x²)`.
- L2: `P(x) = ax + b`, `a ≠ 0`; "How many?" No choices.

### try2 (pause, hold 5)
PauseCard + Countdown 5 with the variant card.

### variant-answer (chapter "Straight line: the answer"), 6 lines
Use the mirror again: `ax + b` | `−ax + b` (here the x term is the purple flipping one).
- L1: `P(−x) = −ax + b` → `(b + ax)(b − ax) = b² − a²x²`.
- L2: `P(x²) = ax² + b`.
- L3: table columns `x² | constant`: `−a² = a` → `a ≠ 0` → `a = −1` (green box).
- L4: `b² = b` → `b = 0 or 1`.
- L5: two cards `−x`, `1 − x`.
- L6: big "2" badge; "a < 0!" sticker on a = −1. Chime at end of line.

### recap (chapter "Recap"), 3 lines
- L1: card "Holds for every x → match the coefficients" with the coefficient table icon.
- L2: second card "Solve case by case · never ÷ by something that could be 0".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, red `#ef4343` trap): **"Only x²?"** (the trap of choice A; not the answer 4, shares
no word with the title "One Rule, How Many Quadratics? | AMC 10 Polynomials"). Figure, big: the mirror motif, `P(x)` and
`P(−x)` cards on either side of the dashed mirror, with `= P(x²)` below and a large purple "?" . No choices, no 4.
