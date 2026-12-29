# 2026-12-24-next-bus-passes-eli (scene brief)

Question `amc_practice_amc8_mock_test_template:c2-086` (AMC 8-style, level 4). Answer: **15** (index 3, choice D). Variant answer: **24**.
Nearest video: `2026-11-18-buses-every-8` (NEAR: other problem, nothing reused but stock lines and icons).
Prompt (verbatim): Buses leave a depot every 10 minutes and drive along a road at 30 miles per hour. Eli bikes along the same road, away from the depot, at 10 miles per hour. How many minutes pass between one bus passing Eli and the next bus passing him?
Choices, in order: 5, 10, 12, 15, 20. No bank figure.

## Shared visuals
- Straight road, depot at the left end. Buses violet `#7b61ff` drive right, Eli primary green `#0cc281` also rides right. The space between two buses amber `#f59e0b`.
- Figure A (road, before the pause): three equally spaced buses, Eli just ahead of one of them. Schematic, no miles, no running clock, so nothing to use as a ruler.
- Figure B (from sol1): one space, 5 miles = 1000 px. Bus icons can come from the parent.

## Scenes (L = line in the scene, from 1)
- intro L1: a bus passes Eli from behind; another one is coming far back, "?".
- question: road strip on top, prompt card below. L2 "every 10 minutes", "30 mph". L3 "10 mph", arrow away from the depot. L4 goal marked. L5 chips A-E light in order.
- asked L1: two arrows pointing the same way. L2: stopwatch starts at one bus, stops at the next, "? min".
- try1: pause card, 5 s, prompt and chips visible.
- sol1-space L1: two buses in a row highlighted. L2: second bus at the depot, first one down the road, "10 min". L3 `1/6 x 30 = 5 miles` on the amber space. L4: both buses roll, the space keeps its length.
- sol1-gain L1: Figure B, bus 1 beside Eli, bus 2 is 5 miles behind. L2 arrows 30 and 10. L3 `30 - 10 = 20` per hour. L4 `5 / 20 = 1/4 h`. L5 `1/4 x 60 =`. L6 15, chip D green, chime.
- sol2 L1: a flag on the road where bus 1 passes Eli; no miles on screen. L2: bus 2 at the flag, stopwatch 10, Eli further on. L3: the stretch from the flag to where bus 2 catches Eli (mark both ends), bus arrow "3 times as fast", "1/3 of his time".
  L4: Eli's time bar in three equal parts, the first two bracketed 10. L5: 5 in each part, total 15. L6 "when to use it" card.
- traps: B (L1-2, a friend standing still; then Eli rides away), A (L3, "5 miles, not 5 minutes"), E (L4, "20 mph is a speed"), C (L5-6, `1/5 x 20 = 4`, 1 mile left).
- variant: chips "every 15 minutes", "40 mph", "15 mph", "? min". try2: pause card, 5 s.
- variant-answer L1 `1/4 x 40 = 10 miles`. L2 `40 - 15 = 25`. L3 `10 / 25 = 2/5 h`, `1/5 h = 12 min`. L4 24, chime. L5 `16 - 6 = 10`.
- recap L1 amber space, gain arrow. L2 "same direction: subtract". L3 SignOff "See you down the road!".

## Traps
- A 5: the distance between buses in miles (bank note).
- B 10: how often buses leave, right for someone standing still (bank note).
- C 12: no natural slip (bank note); after 12 minutes the bus is still 1 mile behind.
- E 20: how fast a bus gains, a speed (bank note).

## Not on screen too early
"5 miles", "20" per hour, 1/4 h: not before sol1. 15 only as a chip before sol1-gain L6. In the variant, 10 miles, 25 not before variant-answer; 24 not before its L4.

## Thumb
Hook "Right Behind You!". Eli on the bike, one bus ahead of him, one behind, tags "every 10 min", "30 mph", "10 mph". No miles between the buses, no answer.

Numbers appear with the line that says them. Captions own the bottom of the frame.

## As built (Composition.tsx)
- Vehicles are drawn icons (`BusSvg`, `EliSvg`, `FriendSvg`): buses on the top lane, Eli / the friend on the lane in front, so "level with a bus" = same x. Nothing is reused from `2026-11-18-buses-every-8`.
- Figure A (`FigA`, question / asked / variant): buses at x 460 / 860 / 1260, Eli at 1385, "not to scale"; on the 40 px/min ruler of the labelled 10 min space no pair reads 15 (verify.py asserts it). Question and asked: road on top, card (marks on the spoken phrases), choices at y 716. Asked adds start / stop chips and "? min".
- Intro: steady 9 px / 3 px per frame (bus : Eli = 3 : 1), bus 2 follows 1280 px behind bus 1; all road motion ratios are asserted in verify.py.
- try1 / try2: card + choices (try1) + compact road `FigS` + countdown.
- sol1-space: depot, two buses 1000 px apart (halo), amber bracket "?" -> "10 min" -> "5 miles"; both buses roll 200 px, "same speed" arrows.
- sol1-gain: bus 2 / bus 1 + Eli level / "5 miles" bracket, arrows 30 / 10 mph, three rows, then bus 2 closes 1500 px while Eli rides 500 px (bus 3x as fast) and meets him at "fifteen"; badge, "Choice D".
- sol2: dashed mark and catch-up spot, one clock d = Eli's ride: buses go 3d, bus 1 drives off, bus 2 comes from 2400 px back, is at the mark when Eli is at 2/3 (10 min, 90 frames), both reach the spot 5 min (45 frames) later; time bars (Eli's, bus's 1/3), three parts, bracket "10 min", 5-5-5, "15 min"; last line: card "whole number of times as fast" and `30 mph = 3 x 10 mph`.
- traps: header chip per trap (appears when the choice value is spoken, struck with a cross); B friend beside a bus, 10 min space; then the buses go one space (600 px) while Eli rides 200 px, still ahead, A "5 miles" not "5 minutes", E "20 mph" a speed / "20 min" struck, C two rows + ghost bus: 4 miles gained, 1 mile left.
- variant: card sentences appear with their lines; figure A with 40 mph / 15 mph / 15 min, "? min" chip; variant-answer: left column space and gain, right column time, badge 24; the check replaces the left column.
- recap: figure with space bracket and gain arrow, "gain = bus - bike", `time = space / gain`, SignOff "See you down the road!".
- Thumb "Right Behind You!": bus, Eli, bus, tags "every 10 min", "30 mph", "10 mph".
