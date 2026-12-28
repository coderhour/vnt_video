# Build brief: 2026-12-28-half-from-three-fractions-ordered

Question `amc_practice_amc10_mock_test_template:c4-112` (AMC 10, level 5). Answer **E = 46** (index 4). Variant (1/a + 1/b + 1/c = 1, ordered) answer **10**.
Parent: `2026-12-25-three-tiles-one-spot` (copy its Composition, `parts.tsx`, `scenes1-3.tsx`). It counts the same ten SORTED triples; `sol1-three`, `sol1-four`, `sol2-product` are word for word the same.
Related: `2026-12-21-four-slices-one-pizza` (four fractions adding to 1, sorted). Its pizza can serve as a drawing reference; nothing else comes from there.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many ordered triples \((a, b, c)\) of positive integers satisfy \(\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12\)?"
Choices: A \(10\), B \(30\), C \(43\), D \(45\), E \(46\).

## What differs from the parent (watch for leftovers)
- **No geometry at all**: no polygons, tiles, floor, corners, turns, degrees, hexagons, "sides", "not polygons", gap zoom. The story is three friends sharing HALF a pizza.
- **Ordered** triples. The parent stops at 10 (its choice C). Here 10 is choice **A, a trap**, and the new scenes `sol1-sort`, `sol1-orders`, `sol1-total` lead to 46 = choice E.
- The parent's `CH` list and `mark={(i) => i === 2}` must change: `['10','30','43','45','46']`, index 4, and only in `sol1-total`. `sol1-rest` ends WITHOUT a choices row, tick or chime.
- `sol1-limit` L2 is new: 1 and 2 fail because 1/2 uses up the whole half (parent: "at least three sides").
- `sol1-three`: the parent's small note `66 ÷ 5 = 13.2 sides` becomes `66 ÷ 5 = 13.2` ("not whole"). `sol1-four`: drop the "our floor" label. `sol1-rest` L2: three equal slices, no hexagons.
- All four trap cards and the variant are new. Tab badges: "5 sorted", "3 sorted", "1 sorted", "1 sorted".
- Clip paths: SFX and SLUG point to this video's folder.

## Not on screen too early
- Before `sol1-three`: no triple except (3, 7, 42) (it is in the hook). The counts 6, 3, 1 of orders not before their lines in `sol1-orders`.
- 36 not before sol1-total L0, 9 not before L1, 46 and the tick on E not before the word "forty-six" in L2 (show `36 + 9 + 1` first). The plain choices row is fine.
- No running total such as `36 + 9 = 45` anywhere (45 is choice D).
- Variant: no triple before variant-answer L2, 10 not before L5.

## Figure: the half pizza (replaces the parent's polygon figure on the right)
Half disc, flat edge down: centre (1500, 700), radius 250 px, so x 1250-1750, y 450-700. Slices start at the left end (180°) and go clockwise: a, then b, then c; slice 1/n has the TRUE angle 360/n degrees.
`verify.py` asserts that each of the ten triples closes exactly 180°. a = green #0cc281, b = purple #7b61ff, c = amber, fill about 45%, outline 5 px, crust line on the arc.
Labels `\dfrac1n`: at 0.62 r on the slice's middle angle; for n >= 12 outside, at 1.35 r (337 px from the centre) with a short leader line. Checked: they clear the pizza and each other, and stay left of x = 1880.
1/42 is an 8.57° sliver: keep its leader. Swap whole pictures between triples, never tween the angles. A failed b (11, 7, 6) shows NO pizza.

## Scenes
- **intro**: frame 0 the half pizza, larger, centre (960, 550), r 300 (whole plate y 250-850, equation above it), cut 1/3, 1/7, 1/42 (120°, 51.4°, 8.6°), the other half of the plate empty and dashed. L0 the labels pop on their words, then `\dfrac13+\dfrac17+\dfrac1{42}=\dfrac12` above.
  L1 the cuts fade, a big "?" on the half.
- **question**: full card visible from L0. L0 marks "ordered triples" and "positive integers". L1 pulses the equation. L2 choices A to E on their words. L3 name line, no wordmark.
- **asked**: L0 three friend dots (green, purple, amber) take slices labelled `\dfrac1a, \dfrac1b, \dfrac1c`. L1 the first two friends swap: `(3, 7, 42)` and `(7, 3, 42)`, "2 different triples". Question and choices stay visible, small.
- **try1**: pause, card visible.
- **sol1-sort**: L0 a tangle of `(3,7,42), (7,3,42), (42,3,7)` chips slides into one chip `(3, 7, 42)` "sorted". L1 `a \le b \le c`; a parked note "orders: later" that stays in a corner until `sol1-orders`.
- **sol1-limit**: as the parent (1/2 bar). L0 bar in three pieces, green longest. L1 three pieces of 1/7 on the 1/2 bar, red shortfall, `\dfrac37 < \dfrac12`. L2 one piece `\dfrac12` fills the bar ("nothing left for b and c"); 1 and 2 crossed, then chips 3, 4, 5, 6 green.
- **sol1-three**, **sol1-four**: the parent's tab strip, rows and table, with the half pizza in place of the polygons. Triples: (3,7,42), (3,8,24), (3,9,18), (3,10,15), (3,12,12); then (4,5,20), (4,6,12), (4,8,8).
- **sol1-rest**: L0-L1 as the parent, pizza (5,5,10). L2 `\dfrac12-\dfrac16=\dfrac13=\dfrac16+\dfrac16`, note `b, c \ge 6`, pizza (6,6,6). L3 badges join: `5+3+1+1=10`, "sorted triples", then the parked note "orders?" pulses. No choice marked.
- **sol1-orders**: L0 tiles 3, 7, 42. L1 three slots; `3 \times 2 \times 1 = 6` builds under them, then the six orders appear: (3,7,42) (3,42,7) (7,3,42) (7,42,3) (42,3,7) (42,7,3).
  L2 tiles 3, 12, 12; the 3 steps through the three slots: (3,12,12) (12,3,12) (12,12,3), "3 orders". L3 tiles 6, 6, 6, "1 order".
- **sol1-total**: the ten chips fall into three boxes. L0 box "all different": (3,7,42) (3,8,24) (3,9,18) (3,10,15) (4,5,20) (4,6,12), `6 \times 6 = 36`. L1 box "matching pair": (3,12,12) (4,8,8) (5,5,10), `3 \times 3 = 9`.
  L2 box "all the same": (6,6,6), `1`; then `36 + 9 + 1 = 46`, choice E green, the one strong motion beat.
- **sol2-product**: exactly the parent's scene.
- **sol2-finish**: L0-L1 as the parent, with `5+3+1+1=10` labelled "sorted". On "Five and six" show `a=5: (5,5,10)` and `a=6: (6,6,6)`. L2 `6 \times 6 \to (3, 12, 12)` and `4 \times 4 \to (4, 8, 8)` glow, "b = c: 3 orders". L3 the parent's two cards.
- **traps**: one red card per line. L0 A: the ten sorted chips, "10 sorted triples". L1 B: `10 \times 3 = 30`; beside it (3,7,42) with 6 orders. L2 C: `46 - 3 = 43`, chip (3,12,12) and its 3 orders faded. L3 D: `46 - 1 = 45`, chip (6,6,6) faded.
- **variant** (1 line): card "How many ordered triples (a, b, c) of positive integers satisfy `\dfrac1a+\dfrac1b+\dfrac1c=1`?" beside a whole, UNCUT pizza (cuts would show 3, 3, 3). **try2**: pause, card visible.
- **variant-answer**: whole pizza, centre (1500, 450), r 250, true angles. L0 `a \le b \le c`; `\dfrac34 < 1`, so `a \le 3`. L1 `\dfrac11 = 1`, 1 crossed, chips 2 and 3. L2 `1-\dfrac12=\dfrac12`; `\dfrac14 \le \dfrac1b < \dfrac12` so b = 3 or 4; `(2,3,6)`, `(2,4,4)`.
  L3 `1-\dfrac13=\dfrac23=\dfrac13+\dfrac13`; `(3,3,3)`. L4 the counts 6, 3, 1 land beside the triples. L5 `6 + 3 + 1 = 10`.
- **recap**: L0 the half pizza with the green slice first, chip "sort: smallest number = biggest slice". L1 three small boxes "all different: 6", "a pair: 3", "all the same: 1". L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 10: only the sorted list · B 30: `10 x 3`, three orders for every triple · C 43: `46 - 3`, one pair triple missed, e.g. (3, 12, 12) · D 45: `46 - 1`, (6, 6, 6) missed.

## Thumb
Chip "AMC 10 Practice", hook **"Share Half a Pizza"** ("Pizza" red). Figure: big half pizza cut into three true-size slices of 90°, 60°, 30°, each labelled `\dfrac1{?}`. No numbers in the slices, no 10, no 46, no choices.
Title: "1/a + 1/b + 1/c = 1/2: Count Them All | AMC 10 Number Theory". It is the equation people type; the runner-up "Three Friends, Half a Pizza: How Many Ways?" hides the maths and would share its words with the thumb.

## As built
Files: `parts.tsx` (Pizza, PlainHalf, Parked, TabStrip, TableH, `wf` word-timing helper), `scenes1.tsx` (intro to sol1-limit), `scenes2.tsx` (sol1-three/four/rest), `scenes3.tsx` (sol1-orders to recap), `Composition.tsx`.
After review: the intro is one line with the equation up from frame 0; the question shows all choices from its first frame; the thumb is cut 72, 72, 36 degrees (1/5, 1/5, 1/10).
Differences from the plan: pizza labels for n >= 8 sit outside on a leader (36 degree slices were cramped); tab strip badges show only the counts 5, 3, 1, 1 under one "sorted triples" label (48 px text); "orders: later" note shows in sol1-sort to sol1-rest and becomes "orders?" in sol1-rest; asked uses a schematic 80/60/40 degree pizza (letters a, b, c), the true-angle pizzas start at sol1-three.
