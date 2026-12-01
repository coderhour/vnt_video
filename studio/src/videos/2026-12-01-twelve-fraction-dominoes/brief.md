# Build brief: 2026-12-01-twelve-fraction-dominoes

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c6-062` (difficulty 5, algebra / telescoping).
Answer **312/313** (choice D, index 3). Variant (sum of 2n/(4n⁴+1), n = 1..9) answer **90/181**.
App-first: `meta.json` has `"mp4": "pending"`; its description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on, plus caption overrides for the maths lines (keep them).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates: px on 1920x1080, y down. Stage above y ~ 860.
KaTeX >= 56 px for rows, `\dfrac` for every fraction (digits >= 48 px), one idea per row, rows end before x ~ 1880.

Bank prompt (verbatim on the question card):
`\frac{4\cdot1}{4\cdot1^4+1}+\frac{4\cdot2}{4\cdot2^4+1}+\frac{4\cdot3}{4\cdot3^4+1}+\cdots+\frac{4\cdot12}{4\cdot12^4+1}` ("What is ...?").
Choices A-E: 156/157, 264/265, 288/289, 312/313, 625/626 (`\dfrac`, 56 px chips).

Hook pattern: **real-world setup** (assigned; fits: a dead calculator and twelve fractions to add by hand).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Keep that pencil moving!" />`.
Title: "12 Ugly Fractions Add Up to What? | AMC 10 Telescoping Sum" (58 chars). Thumb hook: **"Think It's 288/289?"** (trap C, the
tidy-looking 17²; shares no key word with the title). Runner-up "Add 12 Fractions Without a Calculator | ..." lost: 62 chars, the search
words would get cut. Others considered: "Twelve Fractions, One Domino Chain" (vaguer), "4n/(4n⁴+1), Twelve Times: The Sum?" (formula-first reads
cold in the feed), "Factor 4n⁴ + 1, Watch It Collapse" (gives the method away).
Note for the reviewer: the 2026-11-12 Core Formula "Telescoping Sums" video has a sibling example k/(k⁴+k²+1); this question uses a
different factoring (add 4n², Sophie Germain), so it is not a duplicate. Don't name "Sophie Germain" on screen (not in narration).

## Shared numbers (from verify.py)
A_n = 2n² − 2n + 1 (small factor), B_n = 2n² + 2n + 1 (big factor), B_n − A_n = 4n, B_n = A_{n+1}.
n:   1  2   3   4   ...  9    11   12
A:   1  5  13  25        145  221  265
B:   5  13 25  41        181  265  313
Terms: 4/5, 8/65, 12/325, 16/1025, ..., 48/82945. Running totals: 4/5, 12/13, 24/25, 40/41 (= 4T/(4T+1), T = triangle numbers 1, 3, 6, 10).

## Global rules
- Nothing shows 312/313, 313, a check on D, or the domino survivors before **sol1-answer L2-L3**.
- Variant: never show 181, 180/181 or 90/181 before variant-answer L3-L5.
- Chimes at the END of: sol1-answer L3 (check on choice D), sol2-chain L4 (`= \dfrac{312}{313}` boxed green), variant-answer L5.
- Pause cards: `<Countdown seconds={5}>` (hold 5), question card + choices stay visible.

## Core figure 1: the fraction cards (intro, question, thumb)
Five white rounded cards (radius 18, 2 px grey border, soft shadow), each a `\dfrac` at 60 px, in a slightly fanned row:
card n=1 `\dfrac{4}{5}`, n=2 `\dfrac{8}{65}`, n=3 `\dfrac{12}{325}`, an ellipsis card `\cdots`, n=12 `\dfrac{48}{82945}`, with "+" between
them. Each card has a small grey "n = 1" ... "n = 12" tag above it (40 px). Card widths grow with the bottom number (that's the
"uglier" joke): ~150 / 170 / 210 / 110 / 290 px. Row centred around x 960, y 330-470 in the intro.

## Core figure 2: the domino row (sol2-split, sol2-chain, traps, variant-answer, recap)
Each term = one domino tile, 300 x 140 px, split by a vertical divider into two halves:
left half `+\dfrac{1}{A_n}` (primary green tint `#0cc281` at 15%), right half `-\dfrac{1}{B_n}` (secondary purple tint `#7b61ff` 15%).
Grey "n = k" tag above each tile. Tiles shown: n = 1, 2, 3, then an ellipsis (`\cdots`, 90 px wide), then n = 11, 12.
Row at y 300-440, tiles' left edges at x = 150, 474, 798, [ellipsis 1122-1212], 1236, 1560 (24 px gaps; last tile ends at 1860).
Contents: n=1 [1/1 | −1/5], n=2 [1/5 | −1/13], n=3 [1/13 | −1/25], n=11 [1/221 | −1/265], n=12 [1/265 | −1/313].
Cancelling pair = a right half and the next tile's left half (e.g. −1/5 of n=1 and +1/5 of n=2): draw a red arc linking them,
then both halves fade to 25% with a red strike. The ellipsis gets a small "all cancel" tag.
Survivors: +1/1 (tile 1 left) and −1/313 (tile 12 right) stay bright and get a gold outline.
Equation rows go below the row, x 160-1860, y 520-840.

## Scenes
**intro** (chapter "The question"): frame 0: a simple calculator icon on the left (x 120-420, y 220-640; grey body, BLANK dark
screen, an empty-battery icon with a small red bar) and the fraction-card row (figure 1) on the right, x 480-1860.
L1 the calculator screen flickers off (already blank at frame 0, just a 1-frame flicker is fine) and a "12 fractions" tag pops.
L2 the cards wobble one after another, the last (48/82945) a little bigger, a "?" chip after the row.

**question**: question card with the full prompt (KaTeX, 52-56 px; the prompt is wide: 2 rows, first three terms on row 1,
`+\cdots+\dfrac{4\cdot12}{4\cdot12^4+1}` on row 2) top, choice row below, by L2 (~8 s). Calculator shrinks away.
L3 the general term `\dfrac{4n}{4n^4+1}`, `n = 1, 2, \ldots, 12` appears as a big side chip. L4 highlight term 1 -> `\dfrac{4}{5}`
and the last term -> `\dfrac{48}{82945}`. L5-L7 pulse choices as read (A, B on L5; C, D on L6; E on L7).

**asked**: L1 under each choice write it as `1-\dfrac{1}{157}`, `1-\dfrac{1}{265}`, `1-\dfrac{1}{289}`, `1-\dfrac{1}{313}`,
`1-\dfrac{1}{626}` (grey, 48 px), with the "something" boxes highlighted; tag "find the bottom!". (These rows show 313 next to
D only as one of five equal options: fine, nothing marks D.) L2 the 12 cards flash once, "shortcut?" tag.

**try1** (pause): countdown, card + choices.

**sol1-list** (chapter "Solution 1: make a list"): right-panel table, 3 columns "n | term | running total", rows fill per line
(x 300-1620, y 200-760, row height 130, `\dfrac` 56 px):
L1 empty table header appears. L2 row n=1: `\dfrac{4}{4+1}=\dfrac{4}{5}`; total `\dfrac{4}{5}`.
L3 row n=2: `\dfrac{8}{4\cdot16+1}=\dfrac{8}{65}`. L4 in the total cell: `\dfrac{52}{65}+\dfrac{8}{65}=\dfrac{60}{65}=\dfrac{12}{13}`
(show the 52/65 conversion first, then the sum, then the reduction).
L5 row n=3: `\dfrac{12}{4\cdot81+1}=\dfrac{12}{325}`. L6 total cell: `\dfrac{12}{13}=\dfrac{300}{325}`.
L7 `\dfrac{300}{325}+\dfrac{12}{325}=\dfrac{312}{325}=\dfrac{24}{25}` (312/325 here is NOT the answer: keep it grey and small,
it collapses quickly to 24/25 which goes bold. Don't let 312 linger.)

**sol1-pattern**: table compacts to just the totals column on the left (x 160-560): 4/5, 12/13, 24/25.
L1 each total gets a bracket "top + 1 = bottom" and the row `=1-\dfrac{1}{5}`, `1-\dfrac{1}{13}`, `1-\dfrac{1}{25}` beside it.
L2 the tops light up in green: `4 = 4\times1`, `12 = 4\times3`, `24 = 4\times6`.
L3 triangle dot pictures (1 dot; 1+2 dots; 1+2+3 dots) next to 1, 3, 6, green dots, x 900-1700.
L4 a new row "n = 4": triangle with 1+2+3+4 = 10 dots; prediction `4\times10=40` -> `\dfrac{40}{41}?` (dashed, with "?").
L5 `\dfrac{24}{25}+\dfrac{16}{1025}=\dfrac{984}{1025}+\dfrac{16}{1025}=\dfrac{1000}{1025}=\dfrac{40}{41}` and the "?" becomes a green check.

**sol1-answer**: L1 row `1+2+\cdots+12`; draw it as pairs (1+12), (2+11), ..., (6+7), each pair labelled 13; `= 6\times13 = 78`.
L2 `4\times78 = 312`, bottom `312+1 = 313`. L3 `\dfrac{312}{313}`, choice D gets the green check; chime at end of L3.

**sol2-factor** (chapter "Solution 2: split and cancel"): equation rows centre stage (x 260-1660).
L1 the bottom `4n^4+1` highlighted from the general term. L2 `4n^4 = (2n^2)^2`. L3 `4n^4+4n^2+1=(2n^2+1)^2` (the added `+4n^2` in green).
L4 `4n^4+1=(2n^2+1)^2-4n^2` (the `-4n^2` in red, "take it away"), then `4n^2=(2n)^2` and the row becomes `(2n^2+1)^2-(2n)^2`.
L5 small grey rule chip `p^2-q^2=(p-q)(p+q)` with `p = 2n^2+1`, `q = 2n`.
L6 `4n^4+1=(2n^2-2n+1)(2n^2+2n+1)`, the two factors boxed: left green box, right purple box.
L7 check row `n=2:\; 5\times13=65 = 4\cdot16+1` with green check.

**sol2-split**: L1 green box labelled A = `2n^2-2n+1`, purple box B = `2n^2+2n+1`; row `B-A=4n` and an arrow to the `4n` top of
the term. L2 `\dfrac{1}{A}-\dfrac{1}{B}=\dfrac{B-A}{AB}=\dfrac{4n}{4n^4+1}`.
L3 domino tile n=1 appears (figure 2 position) with `\dfrac{4}{5}=\dfrac{1}{1}-\dfrac{1}{5}` under it.
L4 tile n=2 appears with `\dfrac{8}{65}=\dfrac{1}{5}-\dfrac{1}{13}`.

**sol2-chain**: L1 tiles n=3, ellipsis, n=11, n=12 slide in (one at a time, left to right; no 312/313 text yet, but tile 12's
`-\dfrac{1}{313}` is visible, that's fine at this point since sol1 already revealed it). Then the cancel animation: arc + strike on
(−1/5, +1/5), then (−1/13, +1/13), (−1/25, ...into the ellipsis), (−1/265 of tile 11, +1/265 of tile 12), domino-fall motion
(tiles tip slightly as they cancel: the one strong motion beat of this scene).
L2 survivors +1/1 and −1/313 get gold outlines, everything else at 25%.
L3 row `B_{12}=2\cdot144+24+1=313`. L4 `1-\dfrac{1}{313}=\dfrac{312}{313}` boxed green; chime at end of L4.
L5 strategy chip: "factors differ by the top -> split & cancel".

**traps** (chapter "Common traps"): four red trap cards in a 2x2 grid (x 160-1760, y 170-820), each card: choice letter + value
(`\dfrac{}{}` 56 px), the "1 − 1/d" form, and the one-line story. Reveal per line pair:
- L1-L2 card B: `\dfrac{264}{265}=1-\dfrac{1}{265}`, mini domino row ending at tile n=11 [1/221 | −1/265], with tile 12 ghosted
  dashed and labelled "forgot n = 12". `B_{11}=2\cdot121+22+1=265`.
- L3-L4 card C: `\dfrac{288}{289}=1-\dfrac{1}{289}`; `2\cdot12^2+1=289` and beside it `(2n^2+1)` crossed out with a note
  "the halfway square, not a factor"; the correct factor `2n^2+2n+1` in green with the missing `+2n` circled.
- L5 card A: `\dfrac{156}{157}=1-\dfrac{1}{157}`; `n^2+n+1` (the twos dropped, shown with the 2s struck in `2n^2+2n+1`),
  `12^2+12+1=157`.
- L6 card E: `\dfrac{625}{626}=1-\dfrac{1}{626}`; `626 = 2\times313`, red; vs the true last piece `\dfrac{1}{313}` in green.

**variant** (chapter "Your turn: a variant"): L1 variant card `\displaystyle\sum`-free form:
`\dfrac{2\cdot1}{4\cdot1^4+1}+\dfrac{2\cdot2}{4\cdot2^4+1}+\cdots+\dfrac{2\cdot9}{4\cdot9^4+1}`, general term chip `\dfrac{2n}{4n^4+1}`,
`n = 1, \ldots, 9`. L2 highlight the tops `2n` vs old `4n`, "half" tag. No choices for the variant.

**try2** (pause): countdown, variant card stays.

**variant-answer** (chapter "Variant: the answer"): L1 `\dfrac{2n}{4n^4+1}=\dfrac{1}{2}\left(\dfrac{1}{A}-\dfrac{1}{B}\right)`.
L2 mini domino row n = 1, 2, ..., 9 (tiles 1, 2, ellipsis, 9) cancels; survivors 1/1 and −1/B₉ (B₉ still shown as `B_9`).
L3 `B_9=2\cdot81+18+1=181` (tile 9's right half fills in `-\dfrac{1}{181}`). L4 `1-\dfrac{1}{181}=\dfrac{180}{181}`.
L5 `\dfrac{1}{2}\times\dfrac{180}{181}=\dfrac{90}{181}` boxed green; chime at end of L5.

**recap** (chapter "Recap"): L1 rule card 1: `4n^4+1 = (2n^2+1)^2-(2n)^2` "add & subtract a square". L2 rule card 2: mini domino row
(3 tiles) cancelling, "gap = top -> pieces cancel". L3 SignOff "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 288/289?" at 96 px, "288/289" in red `#ef4343` (inline, not stacked `\dfrac`, so it
stays one line). Figure: the fraction-card row from figure 1, big (cards 80 px `\dfrac`): `\dfrac{4}{5}+\dfrac{8}{65}+\dfrac{12}{325}+\cdots+\dfrac{48}{82945}`
then a large "= ?" in purple. No answer, no choices, no domino survivors.
