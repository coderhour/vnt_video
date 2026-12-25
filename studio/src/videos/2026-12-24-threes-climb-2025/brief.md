# Builder brief: 2026-12-24-threes-climb-2025

Question `amc_practice_amc10_mixed_template:c1-291` (AMC 10, level 4). Answer **11 = choice B** (A 10, B 11, C 12, D 13, E 29).
`verify.py` asserts every number below. Hook pattern: "surprise". Sign-off: `<SignOff text="Happy solving!" />` on the last recap line.
Not a duplicate, but related: `2026-11-15-consecutive-sum-2025` (step 1, smallest top), `2026-12-01-hundred-can-stacks` (any step, total 100),
`2026-11-29-step-lists-to-100` (first term fixed at 1). Here the step is fixed at 3 and we count lengths.

Title: "Climb by 3, Land on 2025: How Many Lists? | AMC 10 Sequences". Thumb hook: **"Think it's 29?"**
Pairs considered: that one; "24 + 27 + … + 111 = 2025" + "What else fits?"; "Steps of 3 to 2025: Which Lengths?" + "Too long?";
"2025 as a Sum, Climbing by 3" + "Not 29!"; "How Long Can a Climb to 2025 Be?" + "36 or 37?".
It beat the runner-up because it asks the real question in plain words, and the thumb names the trap.

## Global rules
- Colours: first term purple `#7b61ff`, last term green `#0cc281`, traps red `#ef4343`. n is always "number of terms".
- Never highlight choice B, show "11" as a count, or number the candidate chips before `sol1-check` L9. No running counter on the
  chips in `sol1-list`. Chime at the END of `sol1-check` L9.
- Never show the lengths 2, 3, 5 … 30 as a set before `sol1-list`. The hook figure must not be labelled "30 terms" before `sol2-even` L4.
- Variant: "5" and the X on length 4 only from `variant-answer` L5 (39 appears on L4). `try2` must not hint which length fails.
- KaTeX at least 48 px, `\dfrac` for fractions, stage above y = 860. Check that long captions fit 2 lines (`caption_digits` is on).
- Bar charts are to scale from zero; use the coordinates given.
- 1920x1080. Bars share a baseline; bar height is always proportional to the term.

## Scenes
**intro** (figure from frame 0): 30 bars, one per term 24, 27, …, 111. Bar i (0 to 29): x = 225 + 50i, width 42, baseline y = 780, height = 5 x term
(120 px to 555 px). Label 24 over the first bar, 27 and 30 smaller if they fit, 111 over the last. L1: bars light up left to right, "+3" on the first gaps.
L2: big "= 2025" in the empty top left (centre about 560, 260).

**question**: full card by about 8 s: "For how many integers \(n \ge 2\) is there an arithmetic sequence of \(n\) positive integers with common difference \(3\)
whose terms add up to \(2025\)?" L1 and L2: highlight each phrase as it is read. L3: choice row 10, 11, 12, 13, 29, no highlight.

**asked**: L1 name line, the prompt stays small at the top. L2: chips 4, 7, 10, 13 with "+3" arrows. L3: a bracket under four chips, "n = 4 terms";
goal pill "Which lengths n can total 2025?".

**try1**: prompt and choices visible, `<Countdown seconds={5}>`.

**sol1-pairs**: two rows of four columns, x = 520, 780, 1040, 1300.
- L1: top row 4, 7, 10, 13; bottom row 13, 10, 7, 4. L2: "+3" arrows on top, "-3" arrows below.
- L3: 17 under every column; column one tinted: 4 purple "first", 13 green "last".
- L4: `4 \times 17 = 68 = 2 \times 34`, then `n \times (\text{first} + \text{last}) = 2 \times \text{total}`. Keep the brackets.
- L5: `n \times (\text{first} + \text{last}) = 4050`; pill "n is a factor of 4050".

**sol1-cap**: 36 bars for 1, 4, …, 106: x = 160 + 44i, width 36, baseline 760, height = 4 x term (4 px to 424 px).
- L1: labels 1 and 106; row `1 + 35 \times 3 = 106`. L2: arc joining first and last bar, `18 \times 107 = 1926`, green "under 2025".
- L3: a 37th bar (109, x = 1744, height 436) lands in red; `1926 + 109 = 2035 > 2025`; pill `n \le 36`.

**sol1-list**: L1: `4050 = 2 \times 3 \times 3 \times 3 \times 3 \times 5 \times 5`. L2: chips 3, 5, 9, 15, 25, 27 in a row labelled "odd".
L3: row "even = 2 x odd factor": 1→2, 3→6, 5→10, 9→18, 15→30, each under its odd factor (add a faint "1" at the left of the odd row, marked "n ≥ 2, so not 1");
25→50 greyed with "over 36". Leave 27→54 greyed too.

**sol1-check**: the chips stay small along the top (even and odd rows).
- L1: `\text{first} + \text{last} = \dfrac{4050}{6} = 675`.
- L2: six slots with five "+3" arrows; `\text{last} = \text{first} + 15`, then `2 \times \text{first} = 675 - 15 = 660`.
- L3: `\text{first} = 330`; the slots fill 330, 333, 336, 339, 342, 345; tick on chip 6.
- L4: `2 \times \text{first} = \text{odd}` with a red "first = …½". Then the rule row `2 \times \text{first} = \dfrac{4050}{n} - 3(n-1)`; n - 1 labelled "jumps".
- L5: table row "n odd: even - even". Reason note: "4050 has one 2, and odd n leaves it there".
- L6: table row "n even: odd - odd". Reason note: "even n uses up the only 2". L7: "= even" on both rows, green.
- L8: a mini version of the 36-bar picture, "start at 1: at most 1926"; pill "first ≥ 1".
- L9: ticks sweep over all chips, `6 + 5 = 11`, choice B lights, `Answer`.

**sol2-odd**:
- L1: a row of tiles with the middle one glowing. L2: `\dfrac{2025}{5} = 405`; tiles 399, 402, **405**, 408, 411 grow outward.
- L3: `\dfrac{2025}{27} = 75`, `75 - 13 \times 3 = 36`, "13 terms on each side".
- L4: `\dfrac{2025}{45} = 45`, `45 - 22 \times 3 = 45 - 66 = -21`, red cross. L5: chips 3, 5, 9, 15, 25, 27, "6 odd counts".

**sol2-even**:
- L1: ten blank tiles, nested arcs from the ends inward. L2: `2025 \div 5 = 405` on the arcs.
- L3: middle tiles 201, 204: `201 + 204 = 405`. Side note: "405 - 3 = 402, half is 201. A pair total here is always odd, so this is always whole."
  Then outward to 189, 192, 195, 198, 201, 204, 207, 210, 213, 216.
- L4: the intro's 30 bars return; bars 15 and 16 (66 and 69) glow, `66 + 69 = 135`, `66 - 14 \times 3 = 24`; tag "our first list!".
- L5: `2025 \div 25 = 81`, `39 + 42 = 81`, `39 - 24 \times 3 = -33`, red cross.
- L6: pairs 1, 3, 5, 9, 15 → terms 2, 6, 10, 18, 30; `5 + 6 = 11`. L7: tip card "Want the lists themselves? Start from the middle."

**traps**: one red card per choice, a small green 11 chip for reference.
- L1: A 10 = 11 - 1; `1011 + 1014 = 2025` with a tick (n = 2). L2: C 12 = 11 + 1; the list "2025" alone, "n = 1", crossed out.
- L3: D 13 = 11 + 2; chips 1 and 45 in red. L4: number line, list from -21 to 111, the part at or below zero red (-21, -18, …, 0: eight terms).
- L5: E 29 = 30 - 1, "all 30 factors of 4050, without 1"; chips 45, 50, 54, 75, … 4050 crossed out.

**variant**: card "Common difference 2, positive integers, total 90, \(n \ge 2\). How many values of n?" No choices.
**try2**: pause card with the variant, `<Countdown seconds={5}>`.

**variant-answer**:
- L1: `n \times (\text{first} + \text{last}) = 180`. L2: `1 + 3 + … + 17 = 81`, `81 + 19 = 100 > 90`; pill `n \le 9`.
- L3: chips 2, 3, 4, 5, 6, 9. L4: `\dfrac{180}{4} = 45`, `45 - 3 \times 2 = 39 = 2 \times \text{first}`.
- L5: chip 4 gets a red cross; small table of first terms 2→44, 3→28, 5→14, 6→10, 9→2, all ticked; "5 lengths" (chime at line end).

**recap**: L1 `n \times (\text{first} + \text{last}) = 2 \times \text{total}`. L2: checklist "factor?", "whole first term?", "positive first term?". L3: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Think it's 29?"** with 29 in red. Figure: the intro's rising bars, simplified to 8 to 10 thick bars with "+3" on two steps and a big "= 2025".
A cut-down staircase is only an icon: no term labels, no number of terms, no 11, no choice row.
