# Build brief: 2026-12-28-n-over-n-fourth-plus-four-forever

Question `amc_practice_amc10_mock_test_template:c4-124` (level 5). Answer **B = 3/8** (index 1). Variant (8n on top, start at n = 2) answer **7/5**.
Parent: `2026-12-01-twelve-fraction-dominoes` (sum of 4n/(4n⁴+1), n = 1 to 12). Same fraction cards, domino tiles, table and factoring rows.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(`\dfrac` always), rows end before x ~ 1880, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the value of the infinite sum \(\displaystyle\sum_{n=1}^{\infty}\frac{n}{n^4+4}=\frac15+\frac{2}{20}+\frac{3}{85}+\cdots\)?"
Choices: A \(\frac14\), B \(\frac38\), C \(\frac12\), D \(\frac34\), E \(\frac32\).

## What differs from the parent (don't copy these over)
- The sum is INFINITE: no last card, no last tile, no 12, no 313. The card row ends in `\cdots` fading off the right edge.
- Bottom is `n^4+4`; factors `A = n^2-2n+2`, `B = n^2+2n+2`. The gap `4n` is FOUR TIMES the top, so there is a `\dfrac14` in front.
- Cancelling SKIPS a tile: B of term n = A of term n + 2 (parent: the very next tile). Two plus pieces survive, not one.
- No calculator, no triangle numbers, no running-total table. Solution 1's table holds pairs and gaps instead.
- The correct choice is B, not D. Choice stories are all new.

## Shared numbers (verify.py)
n:      1    2     3     4     5     6    ...  9    10
bottom: 5    20    85    260   629   1300
A:      1    2     5     10    17    26        65   82
B:      5    10    17    26    37    50        101  122
gap:    4    8     12    16    20    24

## Figure 1: fraction cards (intro, question, Thumb)
White rounded cards `\dfrac15`, `\dfrac{2}{20}`, `\dfrac{3}{85}`, `\dfrac{4}{260}`, then `\cdots`, "+" between them, grey "n = 1" ... tags above.
Keep 2/20 unreduced everywhere, as in the prompt. Row about x 160-1760, y 330-520.

## Figure 2: domino row (sol1-split, sol1-chain, sol2-finish, traps, variant-answer, recap)
Tile 300 x 140, vertical divider: left half `+\dfrac{1}{A}` (green tint), right half `-\dfrac{1}{B}` (purple tint), "n = k" tag inside the top edge or
directly above, clear of the arcs. Left edges x = 150, 474, 798, 1122, tiles y 340-480, `\cdots` at x 1446-1536. A big `\dfrac14 \times` chip sits at
x 150, y 190, with the label "in front of every tile".
Tiles: [1/1 | -1/5], [1/2 | -1/10], [1/5 | -1/17], [1/10 | -1/26].
Half centres: left = tile x + 75, right = tile x + 225. Arcs: -1/5 (375) to +1/5 (873), drawn ABOVE the tiles; -1/10 (699) to +1/10 (1197), drawn
BELOW, so the two arcs never cross. Cancelled halves: strike both, fade to 25%. -1/17 and -1/26 get short arcs leading right into the `\cdots`
(partners in tiles 5 and 6, not drawn). Survivors 1/1 and 1/2: gold outline.

## Not on screen too early
- 3/8 or a tick on B: not before sol1-chain L4. The gold survivors: not before sol1-chain L2. 3/2 as a result: not before sol1-chain L4.
- Factored bottom with n: not before sol2-factor L5. Factor pairs as numbers: not before sol1-list L3.
- `n^4+4+4n^2`: not before sol2-factor L1. 7/10 and 7/5: not before variant-answer L3 (7/10 first, 7/5 on "Double it").

## Scenes
- **intro**: frame 0 = figure 1, cards already there. L0 the `\cdots` card slides on to the right, faint cards after it. L1 `= ?` in purple.
- **question**: full prompt card at the start of the scene, choice row below. L1 "forever" tag on `\cdots`. L2 chip `\dfrac{n}{n^4+4}`, `n = 1, 2, 3, \ldots`.
  L3 light up 1/5, 2/20, 3/85 in turn. L4 pulse A, B, C as read. L5 pulse D, E.
- **asked**: L0 a bar with an unlabelled dashed limit mark: green steps get shorter and close in on the mark. Steps to scale (1/5, 1/10, 3/85, 1/65, 5/629);
  no scale numbers, no 3/8, no choice values on the bar. L1 "find this number" tag on the mark.
- **try1**: countdown, card and choices.
- **sol1-list**: L0 chip "turn + into -". L1 `\dfrac1A-\dfrac1B=\dfrac{B-A}{A\times B}` with "gap" and "product" labels; it stays on top as a small rule.
  L2 table header `n (top) | bottom | A x B | gap`. L3 row `1 | 5 | 1 x 5 | 4`. L4 row `2 | 20 | 2 x 10 | 8`; beside it `1 x 20` and `4 x 5` in grey.
  L5 row `3 | 85 | 5 x 17 | 12`. L6 gap column marked `4 x 1, 4 x 2, 4 x 3`; empty row n = 4. L7 `4^4+4=256+4=260=10 x 26`. L8 gap `16 = 4 x 4`, tick.
- **sol1-split**: L0 `\dfrac1A-\dfrac1B=\dfrac{4n}{n^4+4}`, then `\dfrac{n}{n^4+4}=\dfrac14\left(\dfrac1A-\dfrac1B\right)`. L1-L3 tiles 1, 2, 3 drop in, each with its row
  below, e.g. `\dfrac15=\dfrac14\left(\dfrac11-\dfrac15\right)`, `\dfrac{2}{20}=...`, `\dfrac{3}{85}=...`.
- **sol1-chain**: L0 upper arc, -1/5 and +1/5 struck. L1 tile 4 and `\cdots` come in, lower arc, -1/10 and +1/10 struck; tag "2 terms later". L2 gold on 1/1
  and 1/2. L3 the waiting minus pieces shrink off to the right, tag "toward 0". L4 `1+\dfrac12=\dfrac32`, then `\dfrac14\times\dfrac32=\dfrac38`, B green.
- **sol2-factor**: rows as in the parent's sol2-factor. L0 `n^4+4`. L1 `n^4+4n^2+4`, the added `4n^2` green. L2 `=(n^2+2)^2`. L3 `n^4+4=(n^2+2)^2-4n^2`
  (red), then `-(2n)^2`. L4 rule chip `p^2-q^2=(p-q)(p+q)`, `p = n^2+2`, `q = 2n`. L5 `(n^2-2n+2)(n^2+2n+2)`, green and purple boxes.
  L6 `n=2: 4-4+2=2`, `4+4+2=10`, `2 x 10 = 20`, tick.
- **sol2-split**: L0 labels A, B; `B-A=4n`, "= 4 x top". L1 `A=(n-1)^2+1`, `B=(n+1)^2+1` (show `n^2-2n+1+1` and `n^2+2n+1+1` in between).
  L2 number line n-1, n, n+1 with two hops; under it "B of term n = A of term n + 2".
- **sol2-finish**: L0 ten small tiles as a row of blocks (n = 1 to 10), only 1/1, 1/2 and the right halves of tiles 9 and 10 lit. L1 their values
  `-\dfrac{1}{101}` (`10^2+1`) and `-\dfrac{1}{122}` (`11^2+1`). L2 both shrink; `\dfrac14\times\dfrac32`. L3 `=\dfrac38`, chime; chip "to be sure a pattern never breaks".
- **traps**: 2x2 cards, order A, E, D, C as read. L0 A: `\dfrac14\times1`. L1 two tiles with both plus pieces gold, the missed `+\dfrac12` circled. L2 E: `1+\dfrac12=\dfrac32`, a dashed
  empty `\dfrac14` slot. L3 D: `\dfrac12\times\dfrac32=\dfrac34`, `B-A=4n`, `2n` crossed. L4 C: `\dfrac12\times1=\dfrac12`, both slips tagged.
- **variant**: L0 card `\displaystyle\sum_{n=2}^{\infty}\dfrac{8n}{n^4+4}=\dfrac{16}{20}+\dfrac{24}{85}+\cdots`. L1 tags on `8n` and on `n = 2`.
- **try2**: countdown, variant card stays.
- **variant-answer**: L0 `8n = 2 x 4n`, so `\dfrac{8n}{n^4+4}=2\left(\dfrac1A-\dfrac1B\right)`. L1 tiles tagged n = 2 and n = 3: [1/2 | -1/10], [1/5 | -1/17]. There is NO n = 1 tile.
  L2 tiles n = 4 [1/10 | -1/26] and n = 5 [1/17 | -1/37] join, arcs skip one tile, 1/2 and 1/5 gold. L3 `\dfrac12+\dfrac15=\dfrac{7}{10}`, then `2\times\dfrac{7}{10}=\dfrac75`, chime.
- **recap**: L0 `n^4+4=(n^2+2)^2-(2n)^2`. L1 domino row with one skipping arc, two gold pieces. L2 `<SignOff start={at(recap, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 1/4: only the first leftover, `1/4 x 1` · C 1/2: half in front and only the first leftover, `1/2 x 1` · D 3/4: half in front, `1/2 x 3/2` · E 3/2: no quarter.
The bank has no note for C, so its story stays worded "what you'd get".

## Thumb
Chip "AMC 10 Practice", hook **"What's the Total?"** ("Total?" red). Figure 1 big: `\dfrac15+\dfrac{2}{20}+\dfrac{3}{85}+\cdots` running off the right edge. No tiles, no factor pairs, no choices.
Title: "Can You Add Fractions Forever? | AMC 10 Infinite Series". Hook pattern: surprise ("never ends, yet its total is one neat fraction").

## As built (Composition.tsx)
- sol1-split: each row is `n = k | tile | equation` (no tags above the tiles, eq swaps at "quarter"). sol1-list: table starts at y 305. sol1-chain: the dashed arcs from -1/17 and -1/26 into the cdots, the pieces shrink off at "shrink", choice row at y 725.
- sol2-split: number line at y 660. sol2-finish: ten blocks, labels -1/101 and -1/122 shrink at "tiny". traps: the card head is the wrong sum itself. variant: chips `8n` / `n = 2`.
- Prompt card 220 px high, choice chips 120 px, countdown on try1 at x 1560.
- After review: asked bar is OFF-scale ("not to scale"), prompt card at y 122, chips 152 px, cards 180 px, tiles 156 px at y 320 (lower arc dip 40), strikes diagonal, variant formula at x 960, waiting arcs one above and one below.
