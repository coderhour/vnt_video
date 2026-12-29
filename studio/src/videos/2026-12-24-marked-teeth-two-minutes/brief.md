# Builder brief: 2026-12-24-marked-teeth-two-minutes
Question `amc_practice_amc8_number_theory_template:c1-377` (AMC 8, level 4). Answer **10, index 1, choice B**. Variant answer **9 times**.
Nearest video: `2026-12-01-three-gears-marks-home` (NEAR: borrow its gear drawing and "teeth past the spot" counter; two gears here, new numbers). Line numbers are 0-based.

Prompt (verbatim): A gear with \(45\) teeth touches a gear with \(60\) teeth. A marked tooth on each gear is touching the other marked tooth now. The big gear makes one full turn every \(4\) seconds. How many times do the marked teeth touch again in the next \(2\) minutes?
Choices: A 8, B 10, C 11, D 30, E 40.

## Figure
Two meshing gears side by side, pitch radii 210 px (45 teeth, violet #7b61ff) and 280 px (60 teeth, green #0cc281), so the teeth are the same size. They turn in OPPOSITE directions. Marked tooth = orange with a dot on each gear; both start at the meeting spot (a thin ring). If 45 + 60 drawn teeth are too fine, draw them thin; the counts must stay true.
Turn angle after n teeth: small n/45 of a turn, big n/60. The marks meet only at n = 180, 360, ...
BEFORE the pause show at most half a big turn in all, with no clock and no counter: never a second meeting. No lengths are labelled.

## Scenes
- **intro**: marks touching at frame 0, then the gears turn a little and the marks part.
- **question**: prompt card + gears back at the start position + choice row. L1 labels "45 teeth", "60 teeth". L2 marks pulse. L3 "1 turn = 4 s" on the big gear. L4 highlight "again" and "2 minutes". L5 choices as read.
- **asked**: L0 `2 \text{ min} = 120 \text{ s}`. L1 the meeting spot ring pulses.
- **try1**: `<Countdown seconds={5}>`, question visible.
- **sol1-teeth**: L0 zoom on the spot, teeth pass in pairs. L1 one shared tooth counter. L2 chips "small mark: every 45" and "big mark: every 60". L3 "multiple of both".
- **sol1-lcm**: L0-L1 row 60 (no), 120 (no), 180 (yes, `4 \times 45`), with the gears shown at each count: at 60 and 120 the big mark is at the spot, the small mark is not. L2 "every 180 teeth", the marks touch.
- **sol1-time**: L0 `180 = 3 \times 60`, 3 turns. L1 `3 \times 4 = 12` s. L2 `120 \div 12 = ?`. L3 "10 times", choice B green, chime. L4 time strip 0-120 with ten ticks at 12, 24, ..., 120, last one glowing.
- **sol2**: L1 `60 \div 4 = 15` teeth per second. L2 `45 \div 15 = 3` s. L3 chips "3 s", "4 s". L4 two tick strips 3, 6, 9, 12 and 4, 8, 12 meeting at 12. L5 `120 \div 12 = 10`. L6 tip card.
- **traps**: L0 C: the strip with the tick at 0 in red. L1 D: `120 \div 4 = 30`. L2 gears after one big turn: big mark at the spot, small mark 1/3 turn past it. L3 E: `120 \div 3 = 40`. L4 A: `120 \div 15 = 8`. L5 gears at 15 s: the big gear is 3 3/4 turns in, mark away.
- **variant**: gears 16 (radius 120) and 40 (radius 300), "1 turn = 5 s", "90 seconds"; marks touching, still. **try2**: countdown 5.
- **variant-answer**: L0 row 40 (no), 80 (yes, `5 \times 16`). L1 `2 \times 5 = 10` s. L2 `90 \div 10 = ?`. L3 "9 times" green.
- **recap**: L0 "common multiple of the teeth", L1 teeth -> turns -> seconds -> count, L2 `<SignOff text="See you at the next turn!" />`.

## Traps
- 11: counts the starting touch (bank note). 30: big gear's turns (bank note). 40: small gear's turns. 8: GCF 15 used as seconds.

## Must not be on screen early
- 180 before sol1-lcm L1; 12 s before sol1-time L1; 10 marked as the answer or the ten ticks before sol1-time L3 / L4; 9 before variant-answer L3.

## Thumb
Hook "Touch Again?" (last word red); figure: the two big gears with the marked teeth a little apart. No times, no 180, no answer.

## As built
- Gears are drawn fresh (no parent code): 45/60 teeth, tooth spacing equal, teeth interleaved so the two marked teeth sit side by side at the spot; a green ring marks "touching". Variant gears 16/40, tags of the small gear sit left of it.
- sol1-lcm turns the gears to 60 / 120 / 180 teeth with the voice; sol1-time ends with a 0-120 s strip (ten ticks); sol2 has two tick strips (3,6,9,12 / 4,8,12); traps: C strip with a red "now" tick, D/E cards, gears after 60 teeth (small mark 1/3 turn past), A card + gears at 225 teeth (15 s).
- Thumb: "Touch Again?" (red "Again?"), gears with marks apart (7 teeth), no numbers.
- After review: the whole gear turns (not only the mark); asked shows card + choices + figure; no gear moves more than 1/5 tooth a frame: sol2 and sol1-time are slowed down with a clock in true seconds, sol1-lcm and variant-answer skip to each count; variant card says "new touches in 90 s?".
