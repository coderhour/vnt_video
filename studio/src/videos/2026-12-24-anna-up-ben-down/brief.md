# Build brief: 2026-12-24-anna-up-ben-down
AMC 8-style, `amc_practice_amc8_counting_template:c1-040` (Level 4). Answer **24** (index 1, choice B). Variant answer **11**.
Nearest video: 2026-11-19-reverse-multiples-4 (NEAR: unrelated question; no scene reused).

Prompt (verbatim): "Anna counts up by \(4\)s starting at \(17\): \(17, 21, 25, \ldots\). Ben counts down by \(6\)s starting at \(301\): \(301, 295, 289, \ldots\), and stops at his last positive number. How many numbers do both of them say?"
Choices: 23, 24, 25, 26, 48.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers are 1-based within each scene. `caption_digits` on; several `captions` overrides.
- Shown == said. Lists always carry "…" where they are cut; no number line drawn to scale and no spacing that lets a kid measure a count.
- Full prompt card + five neutral chips on screen from question L1; chips stay neutral until sol1-answer L2.
- try1 / try2: 5 s countdown; prompt stays visible.

## Shared visual
Two horizontal ribbons of equal tiles. Anna (top, green #0cc281) runs right with an arrow, first tile 17. Ben (bottom, purple #7b61ff) runs left with an arrow, first tile 301 at the far right. Shared tiles turn amber.

## Scenes
- intro: two speech bubbles, Anna with an up arrow, Ben with a down arrow; "?" where they overlap. No counts.
- question: L2 Anna's ribbon 17, 21, 25, …; L3 Ben's 301, 295, 289, …; L4 goal highlighted; L5 chips A–E.
- asked: L1 Anna's arrow keeps going, Ben's has a stop sign after "last positive number" (do not print the number 1). L2 two lists, one bracket "on both lists".
- sol1-rules: L1 `17 = 16 + 1`; L2 tag "Anna: multiple of 4, + 1"; L3 `301 = 300 + 1`; L4 tag "Ben: multiple of 6, + 1".
- sol1-both: L1 the "+ 1" is peeled off both tags; L2 multiples 4, 8, 12 and 6, 12 meet at 12; tag "shared: multiple of 12, + 1".
- sol1-ends: L1 tiles 1 and 13 greyed left of a gate at 17. L2 `25 = 2 × 12 + 1` amber. L3 `301 = 25 × 12 + 1`. L4 301 lights on both ribbons.
- sol1-answer: L1 row "2, 3, 4, … , 25 twelves" with a greyed 1; L2 **24**, chip B turns green, chime at the end.
- sol2-walk: Ben's ribbon alone; ticks and crosses: 301 ✓, 295 ✗, 289 ✓, 283 ✗; bracket "2 × 6 = 12".
- sol2-pairs: L1 gate at 17, last tile 19, "47 steps"; L2 "48 numbers", boxes of two; L3 last pair (25, 19), "24 pairs". L4 tip card.
- traps (red cards, matching chip lit):
  - 23: 301 left off (L1), or jumps `(301 − 25) ÷ 12 = 23` (L2)
  - 25: started at 13 (L3)
  - 26: let in 1 and 13 (L4)
  - 48: each shared number counted twice (L5)
- variant: Cara (green) 14, 20, 26, …; Dev (purple) 200, … counting down by 9s (print no more of his terms).
- variant-answer: L1 `14 = 12 + 2`; L2 `200 = 198 + 2`; L3 6 and 9 meet at 18; L4 tile 2 greyed, 20 and 200 lit, "how many?"; L5 **11** reveal; L6 `20 = 1 × 18 + 2`, `200 = 11 × 18 + 2`.
- recap: the two ribbons with amber shared tiles; L4 SignOff "Listen for the echoes!".

## Not on screen early
- "multiple of 12", tiles 1, 13 and the amber shading before sol1. 24 (outside the chips) before sol1-answer L2. The factor 11 before variant-answer L5.

## Thumb
Hook "They Both Say It". Figure: two ribbons, Anna 17, 21, … going right, Ben 301, 295, … going left, a "?" between. No shared tile marked.
