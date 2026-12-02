# Build brief: 2026-12-01-twenty-fraction-dare

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-127` (difficulty 5, telescoping product).
Answer **221/401** (choice B, index 1). Variant (same product, n = 1..10) answer **61/101**.
App-first: `meta.json` has `"mp4": "pending"`; its description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list.
`narration.json` (55 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every reworded
line). `caption_digits` is on, plus caption overrides for the maths lines (keep them).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates: px on 1920x1080, y down. Stage above y ~ 860.
KaTeX >= 56 px for rows, `\dfrac` for every fraction (digits >= 48 px), one idea per row, rows end before x ~ 1880.

Bank prompt (verbatim on the question card): "What is the value of `\prod_{n=1}^{20}\dfrac{n^4+4}{\left(n^2+1\right)^2}`?"
Choices A-E: `\dfrac{1}{401}`, `\dfrac{221}{401}`, `\dfrac{401}{724}`, `\dfrac{442}{401}`, `221` (56 px chips).

Hook pattern: **real-world setup** (assigned; fits: a friend's dare to multiply twenty fractions by hand before lunch).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Happy solving!" />` (recap L3).
Title: "Multiply 20 Fractions by Hand? | AMC 10 Telescoping Product" (59 chars). Thumb hook: **"Think It's 1/401?"** (trap A in red;
shares no key word with the title). Runner-up "Can You Multiply These 20 Fractions? | AMC 10 Telescoping" lost: weaker search end
("Telescoping" without "Product"). Others considered: "n⁴ + 4, Twenty Times: The Product? | AMC 10 Algebra" (formula-first reads cold),
"The n⁴ + 4 Trick That Cancels Everything | AMC 10 Algebra" (gives the method away), "Twenty Fractions, One Neat Answer | AMC 10 Product" (vague).
Note for the reviewer: sibling `2026-12-01-twelve-fraction-dominoes` (sum of 4n/(4n⁴+1)) also uses an add-a-square factoring and
cancelling; this one is a PRODUCT of (n⁴+4)/(n²+1)² with two multiplicative chains, a different question, not numbers-changed. Keep the
visual language distinct (no domino tiles here: use the "number line of square-plus-one beads" and two chain rows below).
Don't name "Sophie Germain" on screen (not in narration).

## Shared numbers (from verify.py)
g(k) = k² + 1 ("square-plus-one" list): g(0..5) = 1, 2, 5, 10, 17, 26; g(19) = 362, g(20) = 401, g(21) = 442; g(10) = 101, g(11) = 122.
Tops n⁴ + 4 for n = 1..4: 5, 20, 85, 260 = 1×5, 2×10, 5×17, 10×26 = g(n−1)·g(n+1).
Term n = g(n−1)/g(n) × g(n+1)/g(n). Left chain = g(0)/g(20) = 1/401. Right chain = g(21)/g(1) = 442/2 = 221. Product 221/401.
Traps: A = left chain only; E = right chain only; D = 442/401 (no ÷2); C = product to n = 19 = 401/(2·362) = 401/724.

## Global rules
- Nothing shows 221/401, a check on B, or both chain results together before **sol1-answer L1-L2**. The left chain's 1/401 (sol1-chains L3)
  and right chain's 221 (L7) appear separately first; that's fine (they're the A and E trap values, shown as chain results, not as "the answer").
- Variant: never show 101, 122, 61 or 61/101 before variant-answer.
- Chimes at the END of: sol1-answer L2 (check on choice B), sol2-neighbors L3 (green "pattern proven" check), variant-answer L4.
- Pause cards: `<Countdown seconds={5}>` (hold 5), question card + choices stay visible.

## Core figure 1: the fraction cards (intro, question, thumb)
White rounded cards (radius 18, 2 px grey border, soft shadow), each a `\dfrac` at 60 px, in a row joined by "×" signs:
n=1 `\dfrac{5}{4}`, n=2 `\dfrac{20}{25}`, n=3 `\dfrac{85}{100}`, an ellipsis card `\cdots`, n=20 `\dfrac{160004}{160801}`.
(Check: 20⁴+4 = 160004, 401² = 160801.) Small grey "n = 1" … "n = 20" tags above (40 px). Widths grow with the numbers
(~150 / 170 / 190 / 110 / 330 px). Row centred on x 960, y 330-470 in the intro. These are the UNREDUCED values `(n⁴+4)/(n²+1)²`; don't reduce them.

## Core figure 2: the square-plus-one bead row (sol1, sol2-neighbors, traps, variant-answer)
A horizontal row of round beads (radius 52, white fill, 3 px purple `#7b61ff` border), number inside at 52 px, small grey index under each
("k = 0" … 40 px): beads for k = 0..5 with values 1, 2, 5, 10, 17, 26, centres x = 260, 520, 780, 1040, 1300, 1560, y = 260; then a "⋯"
at x 1740. Title chip above-left: `k^2+1` (green).
Neighbor highlight for term n: the middle bead (k = n) gets a purple glow ring; its two neighbors (k = n−1, n+1) get green rings and a
curved green arc from each to a product chip below: e.g. n = 2 → middle 5, arc from 2 and 10 to `2\times10=20`.
Bead spacing is even on purpose: it's a list, not a number line (don't scale positions by value).

## Core figure 3: the two chains (sol1-chains, traps, variant-answer)
Two rows of fraction chips (`\dfrac`, 56 px, chip 130 x 130 px, gap 30): 
- Left chain row at y 470-600, green label "left ÷ middle": `\dfrac{1}{2}`, `\dfrac{2}{5}`, `\dfrac{5}{10}`, `\cdots`, `\dfrac{362}{401}`, `=\dfrac{1}{401}`.
- Right chain row at y 640-770, purple label "right ÷ middle": `\dfrac{5}{2}`, `\dfrac{10}{5}`, `\dfrac{17}{10}`, `\cdots`, `\dfrac{442}{401}`, `=\dfrac{442}{2}=221`.
x positions for chips: 260, 420, 580, [⋯ 740], 860, result from 1040 to ~1500. Cancel animation: a red strike through a matching
top/bottom pair (2 of chip 2 with 2 of chip 1 etc.), one pair at a time, then the ellipsis gets a grey "all cancel" tag. Survivors get a gold outline.
Left chain survivors: top 1 of chip 1 and bottom 401 of the last chip. Right chain survivors: bottom 2 of chip 1 and top 442 of the last chip.

## Scenes
**intro** (chapter "The question"): frame 0: figure 1 on screen plus a speech bubble at top-left (x 120-760, y 100-220) "I dare you!" with a
small clock icon "before lunch" (no faces/people needed). L1 "20 fractions" tag pops by the ellipsis card; L2 a small grey `n^4+4` label above the row with its `^4` pulsing
(the tops are already computed numbers, so don't try to highlight a ⁴ inside them), and a "?" chip after the row.

**question**: question card with the full prompt (KaTeX `\prod`, 60 px) top centre, choice row below, by L2 (~8 s). Cards shrink away.
L3 the general term `\dfrac{n^4+4}{(n^2+1)^2}` gets a box; `n = 1, 2, \ldots, 20` chip next to it. L4-L6 pulse choices as read (A, B on L4;
C, D on L5; E on L6).

**asked**: L1 the product expands under the card: `\dfrac{5}{4}\times\dfrac{20}{25}\times\dfrac{85}{100}\times\cdots\times\dfrac{160004}{160801}`
(48-56 px, fits x 200-1720). L2 `20^4 = 160000` chip in red; "hunt for cancelling" tag.

**try1** (pause): countdown, card + choices.

**sol1-list** (chapter "Solution 1: make a list"): L1 "make a list" strategy chip. L2 the bead row title `k^2+1` and bead k=0 with
`0^2+1=1`. L3 beads 2, 5, 10, 17, 26 pop in left to right, one per spoken number. L4 below the beads, a "tops" table (x 260-1560,
y 420-760, rows 80 px): `n=1:\; 1^4+4=5`, `n=2:\; 2^4+4=20`. L5 `n=3:\; 81+4=85`, `n=4:\; 256+4=260`.

**sol1-pattern**: L1 the table rows get `=1\times5`, `=2\times10` appended (green). L2 `85=5\times17`, `260=10\times26`.
L3 neighbor highlight animation on the beads for n = 1, 2, 3, 4 in turn (middle purple; neighbors green arcs to the matching table row):
n=1: middle 2, neighbors 1 and 5; n=2: middle 5, neighbors 2, 10; n=3: middle 10, neighbors 5, 17; n=4: middle 17, neighbors 10, 26.
Rule chip: "top = left neighbor × right neighbor".
L4 row `\dfrac{\text{left}\times\text{right}}{\text{middle}\times\text{middle}}=\dfrac{\text{left}}{\text{middle}}\times\dfrac{\text{right}}{\text{middle}}`
(left in green, right in purple-ish to match the chain colours). L5 example: `\dfrac{20}{25}=\dfrac{2}{5}\times\dfrac{10}{5}` (2×10 = 20, 5×5 = 25),
the beads 2, 5, 10 lit.

**sol1-chains**: figure 3. L1 left row chips 1/2, 2/5, 5/10, ⋯ appear. L2 strike animation on matching pairs (2 with 2, 5 with 5, 10 into ⋯),
survivors top 1 and last bottom gold. L3 last chip `\dfrac{362}{401}` and `20^2+1=401`; result `=\dfrac{1}{401}`.
L4 right row chips 5/2, 10/5, 17/10, ⋯. L5 strike pairs (5 with 5, 10 with 10), survivors bottom 2 (chip 1) and last top. L6 last chip
`\dfrac{442}{401}`, `21^2+1=442`, first bottom 2 circled. L7 `=\dfrac{442}{2}=221`.

**sol1-answer**: L1 row `\dfrac{1}{401}\times221`. L2 `=\dfrac{221}{401}` boxed green, choice B gets the check; chime at end of L2.

**sol2-factor** (chapter "Solution 2: build a square"): equation rows centre stage (x 260-1660, y 180-800, one idea per row).
L1 `n^4+4` highlighted, small "why?" tag. L2 `n^4=(n^2)^2`. L3 `n^4+4n^2+4=(n^2+2)^2` (the added `+4n^2` green).
L4 `n^4+4=(n^2+2)^2-4n^2` (the `-4n^2` red, "take it away"), then `4n^2=(2n)^2` → row becomes `(n^2+2)^2-(2n)^2`.
L5 grey rule chip `p^2-q^2=(p-q)(p+q)` with `p=n^2+2`, `q=2n`. L6 `n^4+4=(n^2-2n+2)(n^2+2n+2)`, left factor green box, right purple box.

**sol2-neighbors**: L1 `n^2-2n+2=(n-1)^2+1` under the green box, arrow to a small bead "k = n − 1" (left neighbor). L2
`n^2+2n+2=(n+1)^2+1` under the purple box, arrow to bead "k = n + 1". L3 green check + "works for every n"; chime at end of L3.
L4 strategy chip: "x⁴ + 4 won't factor? Build a square, then difference of squares."

**traps** (chapter "Common traps"): four red trap cards in a 2x2 grid (x 160-1760, y 170-820), each: choice letter + value (56 px)
and a mini version of figure 3.
- L1 card A `\dfrac{1}{401}`: left chain row bright, right chain row ghosted (dashed, 25%) with "dropped ×221".
- L2 card E `221`: right chain bright, left chain ghosted with "dropped ×1/401".
- L3 card D `\dfrac{442}{401}`: right chain end `\dfrac{442}{\cancel{2}}` with the 2 crossed in red and "forgot ÷ 2"; row
  `\dfrac{1}{401}\times442=\dfrac{442}{401}`.
- L4-L5 card C `\dfrac{401}{724}`: chains stop at n = 19: `\dfrac{1}{362}\times\dfrac{401}{2}=\dfrac{401}{724}`, with
  `19^2+1=362`, `20^2+1=401`; a dashed ghost chip "n = 20 missing". L5 "goes to 20" tag.

**variant** (chapter "Your turn: a variant"): card `\prod_{n=1}^{10}\dfrac{n^4+4}{(n^2+1)^2}=\;?` (60 px), "n = 1 to 10" highlighted.
**try2** (pause): countdown, variant card visible.
**variant-answer** (chapter "Variant: the answer"): figure 3 in mini, ending at n = 10. L1 left row result `\dfrac{1}{101}`, `10^2+1=101`.
L2 right row `\dfrac{122}{2}`, `11^2+1=122`. L3 `\dfrac{122}{2}=61`. L4 `\dfrac{1}{101}\times61=\dfrac{61}{101}` boxed green; chime at end of L4.

**recap** (chapter "Recap"): L1 rule card 1: `n^4+4=(n^2+2)^2-(2n)^2` → two factors. L2 rule card 2: mini bead row with neighbor arcs
+ two chain rows collapsing to their survivors. L3 `<SignOff text="Happy solving!">`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook **"Think It's 1/401?"** at 96 px, "1/401" in red `#ef4343`. Figure: the product `\prod_{n=1}^{20}\dfrac{n^4+4}{(n^2+1)^2}`
big (~110 px) on a white card, with three small fraction cards `\dfrac{5}{4}\times\dfrac{20}{25}\times\cdots` under it. No answer (no 221/401), no choice row.
