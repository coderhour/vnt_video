# Builder brief: 2026-12-24-three-fractions-one-twelfth

Question `amc_practice_amc10_number_theory_template:c4-089` (AMC 10-style, level 4). Choices A 11 | B 12 | C 20 | D 22 | E 24. Answer **D, 22**.
Variant: 1/x + 1/y − 1/(xy) = 1/6 → **14**. `verify.py` asserts everything on screen. 57 lines. L0 = first line of a scene.
Hook pattern: which is bigger / guess first (positive-only pairs vs pairs with a negative; paid off in sol2-count: 12 vs 10).
Title: "1/x + 1/y + 1/xy = 1/12: Count Every Pair | AMC 10 Algebra". **Thumb hook: "Only Positives?"** (beat the runner-up "Think it's 12?", which clashes with the 1/12 in the figure).
Other pairs considered: "Three Fractions Make 1/12 | AMC 10 Number Theory" + "Think it's 12?"; "Integers Can Be Negative: Count the Pairs" + "1/12 = ?"; "Three Fractions, One Product | AMC 10 Factoring" + "How Many Pairs?"; "The Zero Trap in 1/x + 1/y + 1/xy" + "All 24 Work?" (gives the trap away).
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never show 22 as a count, or highlight D, before `sol1-count` L5. The plain choices row on the question card is fine. Never show the 12 vs 10 split before `sol2-count`.
- Don't hint at the zero check (a red 0, crossed −12 / −13) before `sol1-count` L3. Saying "x ≠ 0, y ≠ 0" in `asked` and `sol1-clear` is fine.
- Variant: never show 14, 16 or 30 before `variant-answer`.
- Colours everywhere: positive = green `#0cc281`, negative = purple `#7b61ff`, zero / thrown out = red `#ef4343`. Moved terms travel; keep x blue-ish or ink, y ink, but don't reuse the three colours above for them.
- Use `\dfrac`, digits ≥ 48 px, a real minus sign, pairs always as (x, y) with x first. Stage above y = 860. Longest captions ~95 characters: check for 3-line captions.
- Divisor pairs of 156: 1·156, 2·78, 3·52, 4·39, 6·26, 12·13.
- Solutions, both positive (12): (13,168) (14,90) (15,64) (16,51) (18,38) (24,25) and their swaps. With a negative (10): (11,−144) (10,−66) (9,−40) (8,−27) (6,−14) and their swaps. Fakes: (0,−1), (−1,0).

## Scenes
**intro** (figure from frame 0): the equation `\dfrac1x+\dfrac1y+\dfrac1{xy}=\dfrac1{12}` big at the top centre (y ~220). Below, two cards: left green "x > 0, y > 0" with "+ +", right purple "one negative" with "+ −" (y 420–720), each with a "?" on it. L0 the left card lifts on "Two positive numbers", the right on "a negative". L1 both "?" pulse, "Guess now!" pill. No numbers on the cards.
**question**: full card up by ~8–10 s: "How many ordered pairs (x, y) of nonzero integers satisfy 1/x + 1/y + 1/(xy) = 1/12?" plus the choices row. L0 Mark "ordered pairs", then "nonzero integers". L1 each term pulses as it is read. L2 name line, no wordmark.
**asked**: L0 number line −5 … 5, every tick dotted, 0 crossed: "x ≠ 0, y ≠ 0". L1 cards `(3, 5)` and `(5, 3)` with "≠" between, tag "example: 2 different pairs" (example only, not solutions).
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-clear** (chapter "Solution 1: Get y alone"), rows stacked, one per line:
 L0 the original equation, a "× 12xy" badge under every term; small note "OK: xy ≠ 0". L1 each term turns into `12y + 12x + 12 = xy` (show the cancelling: 12xy/x = 12y, 12xy/y = 12x, 12xy/(xy) = 12, 12xy/12 = xy). L2 `12x + 12 = xy − 12y`, the 12y travels and flips sign. L3 `12x + 12 = y(x − 12)`. L4 side card "x = 12?": left `12·12 + 12 = 156`, right `y · 0 = 0`, `156 = 0` red cross. L5 `y = \dfrac{12x + 12}{x − 12}`, tag "x ≠ 12".
**sol1-split**: keep the y fraction on top. L0 Mark the bottom x − 12. L1 `12(x − 12) = 12x − 144`. L2 a bar from −144 to +12 labelled "+156": `12x + 12 = 12(x − 12) + 156`. L3 in-between row `y = \dfrac{12(x−12) + 156}{x − 12}`, then `y = 12 + \dfrac{156}{x − 12}` (boxed; stays for the next scene). L4 tag "x − 12 divides 156" under it.
**sol1-count**: the boxed formula at the top (y ~130). L0 heading "divisors of 156" with `156 = 2 × 2 × 3 × 13`; six green pair tiles appear left to right: 1·156, 2·78, 3·52, 4·39, 6·26, 12·13. L1 counter "6 × 2 = 12". L2 a purple row of the same divisors with minus signs mirrors below (tiles −1, −156, … −12, −13); counter "12 × 2 = 24 choices for x − 12". L3 tile −12 turns red: `x − 12 = −12 → x = 0`. L4 tile −13 turns red: `y = 12 + \dfrac{156}{−13} = 12 − 12 = 0`; small note under both: "They solve the cleared equation, but 1/0 has no meaning". L5 `24 − 2 = 22`, badge "D  22", chime at the END of the line.

**sol2-box** (chapter "Solution 2: Build a product"): equation rows on the right (x ≥ 1080), rectangle on the left.
 Rectangle to scale from the real solution x = 38, y = 18, 22 px per unit: 836 × 396, top-left (120, 260). Label the sides only x (below) and y (left), never 38 or 18; tag "example picture". Vertical strip 12 wide = the right 264 px; horizontal strip 12 tall = the bottom 264 px. Corner 264 × 264 bottom-right. What's left: 572 × 132, top-left.
 L0 `xy = 12x + 12y + 12` → `xy − 12x − 12y = 12`. L1 outline draws, "area = xy". L2 the vertical strip shades (label 12 on its width; area 12y), then the horizontal one (label 12 on its height; area 12x). L3 the overlap corner darkens and flashes "taken twice", then `+ 144`, `12 × 12 = 144`. L4 the top-left rectangle turns green, sides `x − 12` (top) and `y − 12` (left). L5 rows `xy − 12x − 12y + 144 = 12 + 144`, then `(x − 12)(y − 12) = 156` boxed. L6 the picture dims; multiply-out row: `(x − 12)(y − 12) = xy − 12x − 12y + 144`, tag "true for every x and y"; small label "Simon's Favorite Factoring Trick".
**sol2-count**: boxed product on top, two columns. L0 column heads "+ × +" (green) and "− × −" (purple). L1 green list, factor pair → (x, y): 1·156 → (13, 168), 2·78 → (14, 90), 3·52 → (15, 64), 4·39 → (16, 51), 6·26 → (18, 38), 12·13 → (24, 25), foot "6 and their swaps = 12". L2 purple column: `(−1)(−156)`. L3 → `x = 12 − 1 = 11, y = 12 − 156 = −144`, (11, −144); then the rows −2·−78 → (10, −66), −3·−52 → (9, −40), −4·−39 → (8, −27), −6·−26 → (6, −14) fill in. L4 last row −12·−13 → (0, −1) red and struck, "swap: (−1, 0)" red and struck. L5 foot "5 and their swaps = 10", then `12 + 10 = 22`. L6 the intro's two cards return with 12 and 10; the green card gets a check. L7 card "Spot: xy with x and y terms → add the corner, make a product".
**traps** (chapter "Common traps"), red cards, original equation small on top:
 L0 A 11: (13, 168) and (168, 13) glued as one, `22 ÷ 2 = 11`, then split "ordered: 2 pairs". L1 B 12: green column only, the purple column greyed with "missing". L2 C 20: `24 − 4 = 20`, thrown out: −12·−13 and swap, 12·13 and swap. L3 `12 + 12 = 24, 12 + 13 = 25` → (24, 25) check "no zeros". L4 E 24: (0, −1) put into the equation: `\dfrac10` red cross, "no meaning".
**variant** (chapter "Your turn"): card "How many ordered pairs (x, y) of nonzero integers satisfy `\dfrac1x+\dfrac1y-\dfrac1{xy}=\dfrac16`?" L0 Mark the minus sign, then 1/6. No choices. **try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**, rows: L0 `6y + 6x − 6 = xy` → `xy − 6x − 6y = −6`. L1 `(x − 6)(y − 6) = xy − 6x − 6y + 36`. L2 `(x − 6)(y − 6) = −6 + 36 = 30`. L3 divisors 1, 2, 3, 5, 6, 10, 15, 30: "8 positive", "8 × 2 = 16". L4 `(−6)(−5)` → (0, 1) and its swap → (1, 0), both red and struck. L5 `16 − 2 = 14`, chime at line end.
**recap** (chapter "Recap"): L0 card `(x − 12)(y − 12) = 156` with "+ × +" and "− × −" chips. L1 card "Then check the rules: no zeros on the bottom" with (0, −1) struck. L2 `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Only" / "Positives?" at 96 px ("Positives?" in red `#ef4343`; ~480 px wide, check that it fits the 500 px column). Figure: the equation big on a white card (`\dfrac`, ≥ 80 px; stack it as `1/x + 1/y + 1/xy` over `= 1/12` if too wide), below it a green "+ +" tile and a purple "+ −" tile with a "?" between. No answer, no counts, no choices.
