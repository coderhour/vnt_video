# Build brief: 2026-12-24-marked-teeth-hundred-turns
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-361`, Level 4. Answer **14** (B, index 1). Variant (24 and 30 teeth, 48 turns) answer **9**.
Listed parent (diagonal-30-by-18) is unrelated. The gear component can come from `2026-12-01-three-gears-marks-home`.

Prompt (verbatim): "A gear with \(18\) teeth touches a gear with \(42\) teeth. A marked tooth on each gear is touching the other marked tooth now. How many times do the marked teeth touch again while the small gear makes its next \(100\) turns?"
Choices: A 7, B 14, C 15, D 18, E 42.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, with the chime at its end.
- The variant and try2 cards show the variant question only, no choices.
## Must not show early
- Before sol1-total L5: 14 as a result, a tick on B, "10 + 4". Before the pause: no 126, no "every 7 turns", no second meeting in the animation.
- Before variant-answer L5: 9 as a result, 45, or "3 left".

## Figure
Real meshing gears drawn in SVG with the exact tooth counts, radius proportional to teeth (all gears need the same tooth size to mesh; no length is
labelled and no length is asked for). Neighbours turn opposite ways, speed inversely proportional to teeth; offset a neighbour by half a tooth so teeth mesh.
Pitch radius 8 px per tooth: small 144, big 336; centres y = 450, x = 624, 1104, so they meet at x = 768. Small green #0cc281, big violet #7b61ff.
One red tooth on each gear, side by side at the contact point at the start (small gear's at 3 o'clock, big gear's at 9 o'clock).

## Scenes
- intro L1: red teeth touching, then the gears start to turn and the red teeth part (less than one small turn).
- question L1: gears shrink left, card right, chips below. L2: 18 and 42 pulse. L3: red teeth pulse. L4: "touch again" and "100 turns" underlined. L5: chips light one by one.
- asked L1: two tags "small: whole turn", "big: whole turn", joined by "same moment". L2: the start touch gets a grey tag "now: not counted".
- sol1-repeat L1: tooth counter on both gears, equal. L2: "small: every 18", "big: every 42". L3: "smallest common multiple?". L4: 42, 84 crossed out. L5: 126 = 7 × 18, "every 126 teeth"; a strip of length 126 as one block.
- sol1-total L1: 100 × 18 = 1800. L2: ten 126-blocks on a bar, 10 × 126 = 1260. L3: 1800 − 1260 = 540; four more blocks, 4 × 126 = 504. L4: 540 − 504 = 36 left as a short grey stub. L5: **14 times**, all blocks flash, chip B ticks.
- sol2 L1: "count small turns". L2: 18 = 3 × 6, 42 = 7 × 6 as rows of sixes. L3: 7 small turns and 3 big turns, both 21 sixes, equal bars. L4: "3 and 7: no shared factor bigger than 1". L5: a 100-turn strip cut in sevens, 100 ÷ 7 = 14 left over 2. L6: the last 2 turns grey; 14 again. L7: tip card.
- traps L1: chip C, "15: rounded up", the 2 extra turns red. L2: chip C, start touch + 14 = 15. L3: chip A, "7 = turns between meetings". L4: chip E, "42 full big turns" (1800 ÷ 42 is 42 and a bit). L5: big mark at the contact point, small mark elsewhere (after 1 big turn = 42 teeth the small gear is at 2 turns and 6 teeth, 120° on). L6: chip D, 18 × 7 = 126 turns, "more than 100".
- variant: gears 24 (r 216) and 30 (r 270), 9 px per tooth, centres y = 440, x = 690, 1176, red teeth touching at x = 906.
- variant-answer L1: 24 = 4 × 6, 30 = 5 × 6. L2: 5 small turns = 4 big turns = 120 teeth (separate rows). L3: "4 and 5: no shared factor bigger than 1", "every 5 small turns". L4: a 48-turn strip cut in fives. L5: **9 times**. L6: 9 × 5 = 45, 3 turns grey.
- recap L1: "marks meet every common multiple". L2: "full repeats only; the start doesn't count". L3: `<SignOff text="Keep on turning!" />`.

## Traps
- A 7: small turns between meetings. C 15: rounded up, or counted the start. D 18: teeth on the small gear. E 42: full turns of the big gear.

## Thumb
Chip "AMC 8 Practice", hook "Touch Again When?". The two gears big with the red teeth a little way apart after the start. No 126, 14 or 7.

## As built
Composition.tsx is self-contained (gear SVG with rotating teeth; `Blocks` bars for the 126-teeth / 7-turn / 5-turn cuts). Differences from the plan: sol2 shows turning gears only in L1-L2, then rows of sixes + two 21-six bars shaded turn by turn;
trap 4 shows the gears frozen at 7/3 small turns (big mark home, small mark 120° on); sol1-repeat gears end at 7 small turns (both marks meet again, after 126 is spoken). Choice chips carry letters A–E.
