# Build brief: 2026-12-28-three-shares-of-one-half

Question `amc_practice_amc10_mixed_template:c4-003` (AMC 10, level 4). Answer **D = 46** (index 3). Variant (the sum is 1) answer **10**.
Parent: `2026-12-25-three-tiles-one-spot` (same equation, reached from polygons, sorted triples only, answer 10). Its case scenes, tabs, tables and factor pairs are reused.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, KaTeX `\dfrac` with digits >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.
Hook pattern: guess first (more than twenty, or fewer?).

Prompt (verbatim): "How many ordered triples \((a,b,c)\) of positive integers satisfy \(\frac1a+\frac1b+\frac1c=\frac12\)?"
Choices: A \(10\), B \(36\), C \(45\), D \(46\), E \(60\).

## What differs from the parent
- **No polygons anywhere**: no floor, tiles, hexagons, corners, turns or point P. Every polygon figure is replaced by the share bar (below). Drop the parent's `sol1-corner` and `sol1-fit` scenes.
- Triples are ORDERED. The parent's 10 is only the sorted count here, and it is choice A (a trap): never tick it, never call it the answer.
- a = 1, 2 are out because 1/2 alone fills the total (the parent said "a polygon has at least 3 sides").
- New: the scene `sol1-orders`, all trap cards and the variant. The parent's 3-11-13 near miss and its "counted twice" cards are gone.

## Not on screen too early
- 46, or any mark on D: not before `sol1-orders` L6. No running total "36 + 9 = 45" at any time (45 is choice C): keep 36, 9 and 1 as three separate chips until L6.
- "sorted" / "a ≤ b ≤ c": not before `sol1-limit` L1. No triple except (4, 8, 8) and (8, 4, 8) before `sol1-three`. "3 orders" for (4, 8, 8) not before `sol1-orders` L4.
- Intro, `question` and `try1`: no triple count, and the bar pieces carry `?` labels only.
- Variant: no triple, case or count before `variant-answer`. The variant's 10 not before L4. `variant` and `try2` show an empty bar.

## Figure: the share bar
One bar for the total 1/2: x 160 to 1760 (1600 px), 90 px high. A share 1/n is exactly 3200/n px wide (asserted): 1/3 = 1067, 1/4 = 800, 1/5 = 640, 1/6 = 533, 1/7 = 457, 1/8 = 400, 1/42 = 76.
Colours: a green `#0cc281`, b purple `#7b61ff`, c amber. Fails red `#ef4343`, correct `#21c45d`. Labels `\dfrac1n` sit under the piece (a 76 px piece can't hold one inside).
In the case scenes use a small bar, 800 px for 1/2, so 1/n = 1600/n px. Variant bar: 1600 px = 1, so 1/n = 1600/n px. Never draw a share off scale and never tween a denominator through fractions: swap whole bars.

## Scenes
- **intro** (frame 0): the big bar, tag `\dfrac12` across its whole width, cut into three pieces of widths 1/3, 1/10 and 1/15 (1067, 320, 213 px), each labelled `\dfrac1?`. L1: "More than 20, or fewer?" with two neutral buttons, neither lit.
- **question**: full prompt card from L0. L0 marks "positive integers". L1 marks the equation, then "ordered triples". L2 each choice lights up on its word (card + choices are up from intro L1). L3 shared name line.
- **asked**: L0 bar 800 + 400 + 400 with `\dfrac14+\dfrac18+\dfrac18=\dfrac12` and chip (4, 8, 8). L1 the first two pieces swap places, chip (8, 4, 8) appears under the first, "different triple".
- **try1**: pause card, question and choices visible.
- **sol1-limit**: L0 two step chips "1 sort", "2 shuffle". L1 `a \le b \le c`. L2 the bar with the green piece longest or tied. L3 three pieces of 1/7 (3 x 457 = 1371 px) on the 1/2 bar, 229 px red shortfall, `\dfrac37<\dfrac12`.
  L4 `\dfrac12` fills the bar, nothing left: 1 and 2 struck out; 3, 4, 5, 6 green.
- **sol1-three** (as the parent's; tabs a = 3, 4, 5, 6 along the top stay through `sol1-rest`; table b, what's left, c; small bar on the right instead of the polygons).
  L0 `\dfrac12-\dfrac13=\dfrac16`, `\dfrac1b+\dfrac1c=\dfrac16`. L1 `\dfrac1{12}\le\dfrac1b<\dfrac16`, note "b ≤ c, so 1/b is at least half of it", rows 7 to 12 with only b filled. L2 row 7: `\dfrac1{42}`, c = 42.
  L3 rows 8, 9, 10: `\dfrac1{24}, \dfrac1{18}, \dfrac1{15}`. L4 row 11: `\dfrac5{66}`, red cross. L5 row 12: `\dfrac1{12}`, c = 12; badge "5 sorted".
- **sol1-four**: L0 `\dfrac12-\dfrac14=\dfrac14`, `\dfrac18\le\dfrac1b<\dfrac14`, rows 5 to 8. L1 5: `\dfrac1{20}`; 6: `\dfrac1{12}`; 8: `\dfrac18` (row 7 open). L2 row 7: `\dfrac3{28}`, red cross; badge "3 sorted".
- **sol1-rest**: L0 `\dfrac12-\dfrac15=\dfrac3{10}`, `\dfrac27<\dfrac3{10}`. L1 row 5: `\dfrac1{10}`, c = 10; row 6: `\dfrac2{15}`, red cross; badge "1 sorted". L2 `\dfrac12-\dfrac16=\dfrac13=\dfrac16+\dfrac16`, bar of three equal pieces, badge "1 sorted".
  L3 `5+3+1+1=10`, tag "sorted triples"; no choice row, no chime, no tick. Step chip "2 shuffle" lights.
- **sol1-orders**: the ten triples as chips on the left, in list order. L0 (3, 7, 42) lifts out, three different colours. L1 three slots with `3 \times 2 \times 1 = 6`, then its six orders: (3,7,42) (3,42,7) (7,3,42) (7,42,3) (42,3,7) (42,7,3).
  L2 the six all-different chips group: (3,7,42) (3,8,24) (3,9,18) (3,10,15) (4,5,20) (4,6,12), `6 \times 6 = 36`. L3 the pair chips group: (3,12,12) (4,8,8) (5,5,10).
  L4 (4,8,8) (8,4,8) (8,8,4), `3 \times 3 = 9`. L5 (6,6,6), `1`. L6 `36+9+1=46`, D turns green, chime. The one strong beat.
- **sol2-product** (as the parent's, one line shorter): L0 `\dfrac1b+\dfrac1c=\dfrac16`. L1 "× 6bc", `6c+6b=bc`. L2 `bc-6b-6c=0`, `bc-6b-6c+36=36`, `(b-6)(c-6)=36`; near the end of the line the note "1/b and 1/c are under 1/6, so b and c are over 6": both brackets positive (this replaces the parent's spoken line).
  L3 1×36, 2×18, 3×12, 4×9, 6×6, each "+6" → (7,42), (8,24), (9,18), (10,15), (12,12).
- **sol2-finish**: L0 `(b-4)(c-4)=16`. L1 1×16, 2×8, 4×4, "+4" → (5,20), (6,12), (8,8); chips (5,5,10), (6,6,6); `5+3+1+1=10` sorted. L2 "10 sorted → 46 ordered". L3 two cards "short list → test each b", "long list → factor pairs".
- **traps**: one red card per choice. L0 A: 10, "sorted only". L1 B: `6 \times 6 = 36`, pairs and (6,6,6) greyed. L2 C: `36+9=45`, (6,6,6) greyed. L3 E: `10 \times 6 = 60`. L4 the two 8s of (4, 8, 8) swap, same triple. Strike the idea, not the true products.
- **variant**: L0 card `\dfrac1a+\dfrac1b+\dfrac1c=1`, empty bar tagged 1. L1 "How many ordered triples?" No choices. **try2**: pause card, the variant card visible.
- **variant-answer**: L0 `\dfrac34<1`. L1 a = 1 fills the bar, struck; 2 and 3 green. L2 `1-\dfrac12=\dfrac12`, `\dfrac14\le\dfrac1b<\dfrac12` → b = 3, 4; `\dfrac12-\dfrac13=\dfrac16`, `\dfrac12-\dfrac14=\dfrac14`; (2,3,6), (2,4,4).
  L3 `\dfrac13+\dfrac13+\dfrac13=1`, (3,3,3). L4 6, 3, 1 beside their triples on the words, then `6+3+1=10`, chime.
- **recap**: L0 the bar, biggest piece first. L1 three rows "all different: 6", "one pair: 3", "all equal: 1". L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 10: sorted triples only · B 36: only triples with three different numbers (6 × 6) · C 45: forgets (6, 6, 6) · E 60: six orders for all ten (10 × 6)

## Thumb
Chip "AMC 10 Practice", hook **"Which Slices Fit?"** ("Fit?" red; no word shared with the title). Figure: the intro bar, big, three pieces labelled `\dfrac1?`, tag `\dfrac12` across it. No triple, no count, no choices.
Title pairs considered: chosen; "Order Counts: 1/a+1/b+1/c = 1/2" + "Which Slices Fit?" (gives the key step away); "Three Fractions Make a Half" + "20 Ways or More?" (nobody searches it). The equation is what people type.

## As built (differences from the plan above)
- Case scenes (`sol1-three/four/rest`): tabs are 190 px wide at x 640 (the longer badge "AMC 10-style · Level 4" needs the room), the tally "a = 3: 5 sorted" runs down the right side instead of badges under the tabs, and the small bar is 800 px for 1/2 at x 1010 (table columns are 110 px apart, so both fit). The 13.2 note reads `c = 66/5 = 13.2`.
- `sol1-orders`: the sorted list stays on the left and is tinted per group; the three results `6×6=36`, `3×3=9`, `1` sit apart at the bottom until L6; the choices row appears after "forty-six" and D turns green with the chime at the end of L6.
- Voice: the last trap line was reworded to "But if you swap the two matching eights, the triple stays the same. So sixty is too many."
- Thumb: bar 560 px wide (1/2), pieces `1/?` under each, tag `1/2` with a bracket.
