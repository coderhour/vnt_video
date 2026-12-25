# Build brief: 2026-12-24-bare-ties-one-face
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_counting_template:c1-765`. Answer **512 (E, index 4)**. Variant answer **2744 (edge 14)**.
Parent: 2026-12-21-box-from-two-counts (NEAR: no shared scenes to copy, only helpers). The bank has no figure. Siblings: 2026-12-24-twice-as-many-one-face (edge rows and piles), 2026-12-24-one-in-eight-no-paint. Here the key visual is each side's middle square flying onto one layer of the bare cube.
Title: No Paint Ties One Face: How Many Cubes? | AMC 8 Counting
Prompt (verbatim): "A cube is painted on all six faces and then cut into equal unit cubes. The number of unit cubes with no paint equals the number with exactly one painted face. How many unit cubes are there in all?"
Choices: A \(64\), B \(125\), C \(216\), D \(343\), E \(512\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  A `captions` map writes fractions and short lists as digits: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from the question scene and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Any unit grid or edge length on the big cube before the pause: draw a plain painted cube. The intro's two heaps are not countable (behind "?" tags).
- Inside length 6 and edge 8 first at sol1 L7; 512 as a result first at sol1 L9 (L8 shows `8 × 64 = ?`). Until L6 draw the bare cube with an open number of layers ("...").
- Variant: no choices on the card; 12 from variant-answer L2, 14 from L3, 2744 first at L5.
## Scenes
Reuse the isometric cube helpers of `2026-11-29-painted-cube-roll/Composition.tsx` (bare wood `#f3ead8`, paint blue `#3b82f6`); one-face cubes amber `#f59e0b`, bare cube violet `#7b61ff`.
- intro: a balance, bare heap left, one-face heap right, level.
- question: plain painted cube left, card right. L3 a bare cube and a cube with one blue face, "=" between. L4 "?" on the big cube; L5 pulse the choices.
- asked: L1 tint the middle zone of each visible side amber (zones, no grid), violet block hinted inside; L2 `bare = one-face`, then ring the whole cube.
- sol1: L1 the painted shell lifts off. L2 bracket "inside length" on the violet cube. L3 one side seen flat, border zone greyed. L4 the amber middle square with the bracket on both edges.
  L5 the square lands on one layer of the violet cube. L6 six squares land on six layers. L7 `6 + 2 = 8`. L8 `8 × 8 = 64`, `8 × 64 = ?`. L9 `512`, tick E. L10 a 1-cube and a 2-cube, "0 = 0", "not a choice".
- sol2: table "edge | bare | one-face", L1 edges 4-8 matched to the choices; L2 `edge − 2`; L3 `8 | 24`, `27 | 54`; L4 `64 | 96`, `125 | 150`; L5 `216 | 216`, green "tie"; L6 `8 × 8 × 8 = 512`, tick E; L7 tip card.
- traps: L1 C, violet cube alone, `216`. L2-L3 D, `6 + 1 = 7`, `343`, then the second end cube appears. L4 A, `8 | 24`; L5 B, `27 | 54` (from the table).
- variant: L1 balance chip "bare = 2 × one-face"; L2 "some of each kind", "?". variant-answer: L1 six amber layers; L2 twelve violet layers; L3 `12 + 2 = 14`; L4 `14 × 14 = 196`, `14 × 196 = ?`; L5 `2744`.
- recap: L1 square onto layer; L2 `+ 2` with both end cubes; L3 `<SignOff text="Take care!" />`.
## Traps in one line each
A 64 = edge 4, 8 against 24; B 125 = edge 5, 27 against 54; C 216 = bare cubes only (bank note); D 343 = adds one end cube, not two.
## Thumb
"A Perfect Tie?": level balance with a bare cube and a cube with one blue face, plain painted cube behind. No counts.
