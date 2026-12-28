# Build brief: 2026-12-28-abc-sum-zero-squares-24

Question `amc_practice_amc10_algebra_template:c2-010` (AMC 10, level 4). Answer **C = 16** (index 2), at (−2, −2, 4). Variant (squares add to 96) answer **128**, at (−4, −4, 8).
Parent: `2026-11-30-sum-six-squares-fourteen` (x + y + z = 6, squares 14). `narration.json` and `verify.py` are the contract. App-first (`"mp4": "pending"`, no full render).
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, rows end before x ~ 1880, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Real numbers \(a\), \(b\) and \(c\) satisfy \(a+b+c=0\) and \(a^2+b^2+c^2=24\). What is the largest possible value of \(abc\)?"
Choices: A \(0\), B \(8\), C \(16\), D \(24\), E \(32\).

## What differs from the parent
- The sum is already 0: **no shift by the average**, no "6 + abc", no x, y, z. Drop the parent's `sol1-shift`, `sol1-squares`, `sol1-product`.
- **No box figure**: these numbers can be negative. Use the number line below.
- New: `sol1-signs`, `sol3` (no-graph proof), all trap cards, the variant. No roots anywhere: ab = c² − 12, abc = c³ − 12c, window −4 to 4, top 16. The answer is choice C, not D.
- Reusable from the parent: `sol1-equal`, `sol2-fix` and `sol2-graph` layouts (new numbers and a new graph mapping).

## Not on screen too early
- (−2, −2, 4) and 16 as a product: not before sol1-equal L3 / L5. At L5 put a "biggest?" tag beside 16, no tick. The tick on choice C comes only at sol2-graph L5.
- Two negatives: not before sol1-signs L2. Graph: not before sol2-graph. Variant: t = −4 not before variant-answer L1, 8 and 128 not before L2.

## Figure 1: number line (intro, question, asked, try1, Thumb)
Horizontal line from −5 to 5, X = 480 + 80v, Y = 600, ticks at whole numbers, only 0 labelled. Three round markers labelled a, b, c (letters only, no values), at the valid but
not-best triple a = 0.791 (X 543), b = −3.791 (X 177), c = 3 (X 720): sum 0, squares 24, product −9. Never write the product. Prompt card and choices on the right (x 960-1860).
Tags above the line: `a + b + c = 0`, `a² + b² + c² = 24`. Colours: a primary `#0cc281`, b secondary `#7b61ff`, c orange accent; traps `#ef4343`; correct `#21c45d`.

## Scenes
- **intro**: L0 line and markers from frame 0, the two tags land as said. L1 tag `abc = ?`.
- **question**: full card and choice row up at the START of L0 (by ~8 s). L1 highlights "largest possible value of abc". L2 each choice pulses as read. L3 name line.
- **asked**: L0 highlight both tags. L1 `abc = ?` with "biggest". **try1**: pause card.
- **sol1-signs**: L0 `abc > 0`, "no zeros". L1 sign rows `+ + +` crossed ("sum > 0") and `− − −` crossed ("sum < 0"). L2 row `− + +` crossed ("product < 0"), row `− − +` ticked, `a < 0, b < 0, c > 0`.
- **sol1-equal**: L0 `a = b = t`, `c = −2t`. L1 `t² + t² + 4t² = 6t² = 24`. L2 `t² = 4`, `t = 2 or −2`. L3 `t = −2`, `c = 4`; on the number line a and b stack at −2 (X 320), c at 4 (X 800).
  Snap the markers there, no slide (in-between positions break the squares rule). L4 `−2 − 2 + 4 = 0`, `4 + 4 + 16 = 24`. L5 `abc = (−2)(−2)(4) = 16`, "biggest?" tag.
- **sol2-fix** (right-panel rows): L0 c highlighted "fixed". L1 `a + b = −c`, `a² + b² = 24 − c²`. L2 `2ab = (a + b)² − (a² + b²) = c² − (24 − c²)`, then `ab = c² − 12`. L3 `abc = c³ − 12c`.
  L4 `(a − b)² ≥ 0`. L5 `(a − b)² = (a + b)² − 4ab = c² − 4(c² − 12) = 48 − 3c² ≥ 0` (two rows), `c² ≤ 16`. L6 `−4 ≤ c ≤ 4`.
- **sol2-graph**: Figure 2, f(c) = c³ − 12c only on [−4, 4]. X = 580 + 90c, Y = 500 − 16f (axes have different scales: label ticks on both, no square grid).
  Left end (220, 756), hump c = −2 (400, 244), valley c = 2 (760, 756), right end (940, 244). Window ends dashed, labelled −4 and 4. Right panel starts at x 1040.
  L0 curve draws left to right, dashed horizontal at Y 244 touches hump and right end, both dots pulse, no height label. L1 label the dashed line 16, row `c³ − 12c − 16`.
  L2 `= (c + 2)²(c − 4)`; mark c = −2 "touches" and c = 4 "meets". L3 `(c² + 4c + 4)(c − 4)`, then `c³ + 4c² − 4c² − 16c + 4c − 16`, strike BOTH 4c² terms, then `c³ − 12c − 16`.
  L4 `≥ 0` under the square, `≤ 0` under `c − 4`. L5 `abc ≤ 16`, tick on C, the one strong motion beat, chime at the end. L6 pill "good guess -> proof".
- **sol3** (clear the graph): L0 `a = −p, b = −q` with `p, q > 0`. L1 `c = p + q`, `abc = (−p)(−q)c = pq · c`. L2 `p² + q² + (p + q)² = 24`, `2p² + 2q² + 2pq = 24`, `p² + q² + pq = 12`.
  L3 `(p − q)² ≥ 0`, `p² + q² ≥ 2pq`. L4 `3pq ≤ 12`, `pq ≤ 4`. L5 `c² = p² + 2pq + q² = 12 + pq ≤ 16`, `c ≤ 4`. L6 `pq · c ≤ 4 × 4 = 16`, `p = q = 2`, chime at the end.
- **traps** (cards): L0 A `0 + √12 − √12 = 0`, `0 + 12 + 12 = 24`, `abc = 0`. L1 B `(−2)(−2)(2) = 8`. L2 `−2 − 2 + 2 = −2`, not 0; `c = 4`. L3 D `24 = a² + b² + c²`, not abc; `top = 16`.
  L4 E at (−2, −2, 4): `a² + b² = 8`, `4 × 8 = 32`. L5 `ab = 4`, `4 × 4 = 16`.
- **variant** and **try2**: card `a + b + c = 0`, `a² + b² + c² = 96`, `largest abc = ?`. No choices, no markers.
- **variant-answer**: L0 `a = b = t, c = −2t`. L1 `6t² = 96`, `t² = 16`, `t = −4`. L2 `c = 8`, `(−4)(−4)(8) = 16 × 8 = 128`, chime at the end. L3 `c³ − 48c − 128 = (c + 4)²(c − 8)` with a small row `ab = c² − 48`.
  L4 `(a − b)² = 192 − 3c² ≥ 0`, `c² ≤ 64`, `c ≤ 8`, big `128` at (−4, −4, 8).
- **recap**: L0 `fix c -> a + b = −c, ab = c² − 12`. L1 `(a − b)² ≥ 0 -> −4 ≤ c ≤ 4`. L2 `(c + 2)²(c − 4) ≤ 0`, then `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 0: one number is 0 · B 8: −2, −2, 2, sum is −2 · D 24: copies the sum of the squares · E 32: c × (a² + b²) instead of c × ab.

## Voice notes
"a b", "p q" and "a b c" are spelled letters. If `--check` mishears one, say "a times b" / "p times q" and list the reword. "c squared" and "c cubed" must stay distinct.

## Thumb
Chip "AMC 10 Practice", hook **"Max Product?"** ("Product?" red). Title: "Sum 0, Squares 24: How Big Can abc Get? | AMC 10 Algebra". Figure: Figure 1's line, big, markers a, b, c only.
No values, no graph, no choices, never two equal markers.

## As built (differences from the plan)
- Figure 1 line spans -5.1 to 5.1 (X 72-888); pause cards put the line at Y 780 and the countdown above it. Intro shows the card (L1) and choices before 240.
- sol1-signs rows are big +/- glyphs in cards (strike = red line + cross). sol2-graph L3 shows the expansion on three rows (`c^3 -4c^2 +4c^2`, `-16c+4c-16`, check) with `\cancel` on the two 4c^2 terms.
- sol3 keeps a reference column (x 80) from L3; `pq*c <= 16` and `p = q = 2` sit there. Trap cards are centred (x 530), no graph behind them. Variant-answer chimes at the end of L2 and L4.
- Review changes: number line is now X = 468 + 76v (X 80-856), Y 762 on the pause card and in sol1-equal; the graph's y axis is labelled abc; the variant card has the full question and no
  number line; `SignOff` starts at "Happy" so recap row 3 is seen; the two given equations stand on the right in sol1-signs and sol3 L0-L2.
