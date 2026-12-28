# Build brief: 2026-12-28-field-trip-vote-three-percents

Question `amc_practice_amc10_algebra_template:c7-001` (AMC 10, level 4). Answer **41** (index 3, Choice D; votes 11, 14, 16). Variant (18% / 29% / 53%) answer **17** (votes 3, 5, 9).
Parent: `2026-12-14-three-rounded-percents` (31 / 23 / 46 -> 13): reuse its percent bar, window strip and step ruler.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
`caption_digits` is on. The bank has no figure.

Prompt (verbatim): "A class voted for one of three places for a field trip, and each student voted exactly once. The results were given as
percentages of the votes, each rounded to the nearest whole percent: \(27\%\), \(34\%\) and \(39\%\). What is the smallest possible number of students in the class?"
Choices: A \(11\), B \(33\), C \(38\), D \(41\), E \(100\).

## What differs from the parent (watch for leftovers)
- In the parent, the smallest share alone already gave the answer. Here 27% fits EIGHT sizes up to 41 (11, 15, 22, 26, 30, 33, 37, 41), and seven of them fail on 34%.
  So the first fit (11) is choice A, a trap: there is a new `sieve` scene.
- Solution 2 is new: 34% is just over one third, so the class is 3 x votes - 1. The parent's "test the choices" is gone (the traps cover it).
- 27% is a bit OVER one quarter, so the class is a bit UNDER 4 times the votes (the parent had it the other way round).
- Choices A, B, C each fail on exactly one share. Only E (100) really fits; the parent's "doubled" trap does not exist here.
- The places have no names in the question. Never add food icons or place names: use three plain map pins in the share colours.

## Colours
27% = purple `#7b61ff`, 34% = amber `#f5a524`, 39% = green `#0cc281`. Variant: hamster purple, turtle amber, fish green.
Error `#ef4343` for misses, success `#21c45d` for hits.

## Not on screen too early
- Before the first pause: no window numbers, no vote counts, no student icons or crowd, no 100-cell grid. The only figure is the percent bar.
- 11 / 14 / 16 as a set and `11 + 14 + 16` not before check L2. No tick on the 41 chip before check L4. In the table, 41 is only one more entry of the list, styled like the others.
- 17, 3 / 5 / 9 and the variant's window not before variant-answer. Variant and try2 cards show the question only, no choices.
- On a jump, show both rounded shares and the skipped target, nothing else.

## Shared visuals (checked coordinates)
1. **Percent bar** 1200 x 90 px: widths 324 / 408 / 468 (27 / 34 / 39). Variant: 216 / 348 / 636 (18 / 29 / 53).
2. **Window strip**: number line 22%..35%, x = 260 + (p - 22) * 1400/13, y ~ 520, tick every 1%. Band [26.5, 27.5) = x 745..852, closed dot left, open dot right.
   Pins at the TRUE share: 1/4 and 2/8 (25%) 583; 1/3 (33.3%) 1481; 2/7 (28.6%) 968; 3/11 (27.3%) 828; 4/15 (26.7%) 763; 5/18 (27.8%) 882; 5/19 (26.3%) 725;
   11/40 (27.5%) 852, exactly on the open dot; 11/41 (26.8%) 780.
   Variant strip: 15%..22%, x = 260 + (p - 15) * 200. Band [17.5, 18.5) = x 760..960. Pins: 1/5 1260, 1/6 593, 2/11 896, 3/16 1010, 3/17 789.
3. **Jump card**: a class-size chip, two neighbouring steps with their rounded shares, and the target as a dashed line between them (red "skipped") or on a step (green).
   Rounded shares are labels ("33%"), written with an arrow, never "= 33%".

## Scenes
- **intro**: percent bar big from frame 0, a "rounded" tag; a "?" over an empty class-size box on "How few".
- **question**: bar shrinks to the top; full card and A-E row both appear at L0. L1 mark "voted exactly once". L2 mark "rounded to the nearest whole percent" and the three percents. L3 mark "smallest possible number". L4 chips pulse as read.
- **asked**: L0 "each percent is only CLOSE to the real share". L1 two goal rows: "all 3 shares round right", "the votes add up to everyone".
- **try1**: pause card.
- **window**: L0 strip, 27 marked. L1 band grows, ends `26.5\%` and `27.5\%`. L2 the 27% part of the bar lights up, "smallest share, fewest votes to try". L3 `27\% > \dfrac{1}{4}`, "class: a bit under 4 x votes".
- **table**: left a votes counter, right the strip; a list tray "fits 27%" at the bottom (y ~ 760).
  L0 pins 1/4 (too low), 1/3 (too high). L1 2/8, 2/7, both red. L2 3/11 green, 11 drops into the tray. L3 4/15 green, 15 into the tray; 5/18 -> 28% and 5/19 -> 26%, both red, labels in two rows (they sit close to the band).
  L4 tray fills as read: 22, 26, 30, 33, 37, 41 (votes 6 to 11, a small counter above each). L5 pin 11/40 on the open dot, `\dfrac{11}{40} = 27.5\% \to 28\%`, red. L6 count badge "8 sizes"; arrow "more votes, bigger class".
- **sieve**: the tray moves to the top, target 34% amber. L0 the tray, arrow small to big. L1 jump card 11: 3 votes 27%, 4 votes 36%. L2 15: 33% to 40%; 22: 32% to 36%. L3 26: 31% to 35%; 30: 33% to 37%. L4 33: 33% to 36%; 37: 32% to 35%.
  Each tray number is crossed out in red as its jump is read. 41 stays, no tick yet.
- **check**: three pills in the share colours. L0 `\dfrac{14}{41} \to 34\%` tick, next to `\dfrac{11}{41} \to 27\%` (known from the table). L1 `\dfrac{16}{41} \to 39\%` tick. L2 `11 + 14 + 16 = 41`; the bar splits into 41 equal cells, 11 / 14 / 16. L3 choice row returns. L4 chip D green, the one strong beat.
- **sol2**: L0 `34\%` just right of `\dfrac{1}{3}` on a line. L1 "class = 3 x votes -> 33%, too low", then "3 x votes - 1". L2 "3 x votes - 2": `\dfrac{14}{40} = 35\%`, too high (small note "fewer votes: even higher").
  L3 `\dfrac{9}{26} \to 35\%` red, `\dfrac{10}{29} \to 34\%` green. L4 chips 29, 32, 35, 38, 41 with "+3" hops. L5 29: 24% to 28%, target 27 skipped. L6 32: 25% to 28%. L7 35 and 38: 26% to 29%; 41 lands on 27%, green. L8 pill "a share next to an easy fraction".
- **traps**: one red card per choice, each with three share slots 27 / 34 / 39. L0 A 11: tick on 27 only, "stopped after one share". L1 B 33: ticks on 27 and 39, cross on 34. L2 C 38: ticks on 34 and 39, cross on 27.
  L3 E 100: "1 student per percent", `27 + 34 + 39 = 100`. L4 all three ticks, tag "fits, but not the smallest".
- **variant**: L0 card "class pet, one vote each". L1 bar 18 / 29 / 53 with hamster, turtle, fish labels. L2 mark the question. **try2**: pause card.
- **variant-answer**: L0 pins 1/5 -> 20%, 1/6 -> 17%, both red. L1 2/11 -> 18% green. L2 jump card 11: 3 votes 27%, 4 votes 36%, target 29 skipped, 11 crossed out. L3 3/16 -> 19% red, 3/17 -> 18% green.
  L4 `\dfrac{5}{17} \to 29\%`, `\dfrac{9}{17} \to 53\%`, ticks. L5 `3 + 5 + 9 = 17`. L6 lead-in. L7 badge "17 students", chime.
- **recap**: L0 three small windows over one class, all lit: "fit ALL the windows". L1 `<SignOff start={at(scene, 1, 0.1)} text="You have got this!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Guess the Class!" (last word red). Figure: the percent bar 27% / 34% / 39%, big, with a "rounded" stamp. No class size, no choice row, no windows, no student icons.
Title: "27%, 34%, 39%: How Few Students Voted? | AMC 10 Percents" (56 characters; no shared key word). It beat "One Field Trip Vote: How Small a Class? | AMC 10 Percents" because the numbers show the puzzle at once.

## As built (changes from the plan)
- Shared pieces copied from the parent: percent bar (map pins, or hamster/turtle/fish names in the variant), window strip with pins, tray of class sizes (`Tray`), `JumpCard` for every jump.
- table: strip at y 420, tray at the bottom (votes above, class size below); `11/40` equation sits right of the strip.
- sol2: L0 number line 31%..37%, then three rows (3 x votes, - 1, - 2) with results; L4 the five 34% sizes as a tray with +3 hops, jump cards for 29 / 32 / 35 + 38, and a green hit card for 41.
- traps: three side-by-side cards (A, B, C) with 27 / 34 / 39 slots, then the full-width E card.
- variant-answer: no percent bar (it collided with the 1/5 pin); the strip fades at L4 and the two checks and the sum follow.
- After review: sieve and sol2 keep earlier jump rows on screen; check counts sit under the cells; variant-answer shows all three shares (3/17, 5/17, 9/17).
