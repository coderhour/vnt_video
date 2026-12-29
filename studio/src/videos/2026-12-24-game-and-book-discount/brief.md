# Build brief: 2026-12-24-game-and-book-discount

App-only AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-250` (Level 4). NEAR: new script and new scenes; nearest video `2026-12-01-raise-then-sale`. Style only: price tags, equation rows and a percent strip can be adapted. Different problem: one discount here, no raise.
Answer **4 (choice B, index 1)**. Variant answer **3**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 5 / asked 2 / try1 1 / sol1-game 3 / sol1-book 4 / sol1-reveal 4 / sol2 6 / traps 5 / variant 2 / try2 1 / variant-answer 5 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "A store takes the same whole-number percent off every item, from 1% to 99%. After the discount, a 40-dollar game and a 65-dollar book both cost a whole number of dollars. How many different percents are possible?"
Choices: A 1, B 4, C 5, D 19, E 20.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Maths at least 48 px, `\dfrac`, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (chime at the line's end), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Two price tags, Game $40 and Book $65, each with a "-?%" sticker (it turns into "-p%" when asked L1 names p) and a "$ ?" end tag. A 1-99 percent strip (labels 1 and 99, NO ticks or marks before sol1-game L3, where the ticks at multiples of 5 appear). Nothing is a length ruler.

## Not on screen before
Any fraction of p before sol1-game L2; ticks at 5s on the strip before sol1-game L3; "multiple of 20" before sol1-book L3; the lit marks 20, 40, 60, 80 before sol1-reveal L1; a count of them before sol1-reveal L3; variant 25, 50, 75 before variant-answer L4, 3 before L5.

## Scenes
- intro: both tags, the "-?%" stickers slap on, a small coin rolls off and gets a red cross.
- question: L2 highlight 1% to 99%; L3 tags $40 and $65, "whole dollars"; L4 "how many p?"; L5 choices pulse.
- asked: L1 "discount = p%" on both tags; L2 chips "both prices whole -> p is in", "only one whole -> p is out".
- sol1-game: L1 "whole - whole = whole"; L2 40 x p/100; L3 = 2p/5, pill "p: multiple of 5".
- sol1-book: L1 65 x p/100; L2 = 13p/20 (5 cancels top and bottom); L3 pill "p: multiple of 20"; L4 arrow from the 20 pill to the 5 pill, game tag ticks.
- sol1-reveal: L1 strip lights 20, 40, 60, 80; 100 is a chip past the 99% end, red; L2 "percents = [ ]"; L3 fills 4, choice B ticks; L4 $40 - $8 = $32, $65 - $13 = $52.
- sol2: L1 1% of $40 = 40 cents; L2 staircase 40, 80, 120, 160, 200 cents, 200 green; (the 120, 160 and 200 cues use fixed offsets of -4, -24 and -18 frames: voice starts read off the waveform); L3 book: each 5% jump = $3.25 off, working "1% of $65 = 65¢" and "5 × 65¢ = $3.25" on the right until L5; L4 staircase $6.50, $9.75, $13 (green); L5 "4 jumps = 20%", a loop arrow over the cents .25 .50 .75 .00; L6 strip 20, 40, 60, 80 + "When to use it" pill.
- traps: L1 D: strip with all 19 multiples of 5, game tick, book cross; L2 $65 - $3.25 = $61.75 (red); L3 C: 100% crossed out past 99; L4 E: bracket "step 20" between two marks; L5 A: only 20 lit, then 40, 60, 80 join.
- variant: tags Chair $80, Cup $12. variant-answer: L1 80 x p/100 = 4p/5, "multiple of 5"; L2 12 x p/100 = 3p/25; L3 "multiple of 25", chair ticks; L4 "Chair ok, Cup ok" chip, strip 25, 50, 75, 100 crossed, "[ ]"; L5 3.
- recap: L1 "discount = fraction x p", 2p/5 -> multiple of 5, 13p/20 -> multiple of 20; L2 "fits both", strip 20, 40, 60, 80; L3 SignOff "Happy shopping!".

## Traps (one line each)
A 1: stopped at the first percent, 20 (ours). C 5: let 100% in (ours). D 19: multiples of 5, game only (bank note). E 20: the step, not the count (ours).

## Thumb
Hook "Loose Change?". Figure: the two price tags with "-?%" stickers and "$ ?" end tags. No 20, no strip marks, no count.
