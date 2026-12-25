# Builder brief: 2026-12-25-fibonacci-stairs-gcd

Question `amc_practice_amc10_mock_test_template:c2-036` (AMC 10, level 4)
Prompt: The Fibonacci numbers are \(F_1=F_2=1\) and \(F_{n+2}=F_{n+1}+F_n\) for \(n\ge1\). What is \(\gcd(F_{84},F_{60})\)?
Core trick: gcd(F_m, F_n) = F_gcd(m,n), so subtract the places down to 12.
Choices (A) 12 (B) 89 (C) 144 (D) 233 (E) 377. Answer **C, 144** = F₁₂. Variant: gcd(F₇₅, F₄₅) = F₁₅ = **610**.
`verify.py` asserts every number below. 58 lines (no room to add any). `caption_digits: true` plus `captions` overrides. Line numbers are 0-based (L0 = first line).
Hook pattern: **real-world setup** (climbing stairs by ones and twos), reused as the proof in Solution 1. Sign-off `SignOff text="Happy solving!"` on recap L2.
Duplicate check: `2026-12-25-sixty-ones-shared-factor` uses gcd of lengths for all-ones numbers and counts k; `2026-11-30-five-apart-gcd` counts gcd > 1
in a Fibonacci-style sequence. Different objects, questions and proofs. No other video asks for the GCD of two Fibonacci numbers.

## Packaging
Title: "An 18-Digit Fibonacci GCD by Hand? | AMC 10 Number Theory" (57). Thumb hook: **"Think It's 12?"** (trap A).
Pairs considered: (1) chosen; (2) "Two Giant Fibonacci Numbers: What's Shared? | AMC 10 GCD" / "Think It's 12?"; (3) "Stairs That Solve a GCD | AMC 10 Number Theory" / "83 steps?";
(4) "Fibonacci Number 84 Meets Number 60 | AMC 10 GCD" / "What's in common?"; (5) "Don't Write Out F₈₄! | AMC 10 Fibonacci Problem" / "Shrink it!" (gives the method).
(1) beat (2): "18-digit" and "by hand" make a concrete dare, and all its search words fit.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Think It's 12?" at 96 px, "12" in `#ef4343`. Figure, big, right side: two tiles
`\gcd(F_{84}, F_{60})` over a short rising staircase (5 steps) with Fibonacci values 1, 2, 3, 5, 8 on the treads. No 144, no choice row.

## Global rules
- Never show 144 before `sol1-chain` L4 (chime at the END of that line). The choice row on the question card is the only exception. Stop any earlier Fibonacci list at 34, or 89 in `sol1-chain` L3.
- Never show F₁₂ as the target before `sol1-chain` L2, or 15 / 610 as the variant's answer before `variant-sol`.
- **Places and values must never look alike.** Place = purple `#7b61ff`, small round tag above; value = dark text in a square tile below. F with a subscript: subscript purple.
- Colours: land on it = green `#0cc281`, hop over it = orange `#f59e0b`, traps `#ef4343`, correct `#21c45d`. "Shares no factor" means no factor above 1: keep a "factor > 1" chip where it is said.
- "Stair n" and "place n + 1" differ by one. Whenever both appear, print both labels: "8 stairs → F₉".
- Stage above y ≈ 860, math ≥ 48 px, one idea per row, rows end before x ≈ 1880.

## Recurring widgets
**Stairs(n = 8)**: ground y = 780. Tread k (1–8): x from 105 + 95k to 200 + 95k, top y = 780 − 60k (tread 8 ends at x = 960, top y = 300). Climber's feet: stair k at
(152.5 + 95k, 780 − 60k), start on the ground at (152.5, 780). Every tread is the same size. Stair numbers sit inside the risers' body, grey. Moves are arcs above the treads,
from feet point to feet point: a "one" goes to the next stair, a "two" passes over one. Never let a climber rest between treads. Formulas go in the right panel, x 1040–1860.
For `intro` use the same helper with 4 stairs, scaled up.
**Fibonacci list**: value tiles with place tags above, places 1…9 = 1, 1, 2, 3, 5, 8, 13, 21, 34.

## Scenes
**intro**: 4 stairs left from frame 0, first climb already drawn. L0: five little rows on the right appear one after another: `1+1+1+1`, `1+1+2`, `1+2+1`, `2+1+1`, `2+2`, then "5 ways",
and the 5 lights up in a strip 1, 1, 2, 3, 5, 8. L1: two big blurred-digit tiles tagged F₈₄ and F₆₀ with "?" between them (no digits readable).

**question**: full card up from the scene start: rule `F_1=F_2=1,\ F_{n+2}=F_{n+1}+F_n`, "What is gcd(F₈₄, F₆₀)?" and the choice row. L1: under the rule, tiles 1, 1, 2, 3, 5, 8, each new one with arrows
from the two before it. L2: underline the gcd.

**asked**: L0: list tiles with place tags 1…6, then "…", then a tile "?" with place 84; ring the 84. L1: "GCD = biggest number that divides both". L2: F₈₄ as 18 empty digit boxes, tag "18 digits".

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-small** (list, places 1–9, on top; table below with columns "places", "values", "GCD"): L0: row 6, 9 | 8, 34 | 2. L1: tile F₃ = 2 lights; `\gcd(6,9)=3`, arrow to place 3.
L2: row 4, 8 | 3, 21 | 3, tile F₄ = 3 lights. L3: `\gcd(4,8)=4`, arrow to place 4; chip "WHY?".

**sol1-stairs** (8 stairs): L0: on the top stair, two arcs arriving, one from stair 7, one from stair 6; right panel "ways(8) = ways(7) + ways(6)".
L1: counts pop on the treads from stair 1: 1, 2, then 3, 5, 8, 13, 21, 34, each the sum of the two before. L2: second row of purple tags: stair k ↔ place k + 1 (2…9); ring "8 stairs → F₉ = 34".

**sol1-split**: tread 5 highlighted. L0: one green sample climb touching stair 5, one orange climb with an arc 4 → 6.
- L1 green: "to stair 5: 8 ways", bracket over stairs 6–8 "3 stairs left: 3 ways", `8 \times 3 = 24`. L2 orange: "to stair 4: 5 ways", the 4 → 6 arc, "2 stairs left: 2 ways", `5 \times 2 = 10`.
- L3: `34 = 8\times3 + 5\times2`, and below it the same with places: `F_9 = F_6 F_4 + F_5 F_3`.

**sol1-shared** (keep `34 = 8\times3 + 5\times2` at the top):
- L0: small tag d under 34 and 8, then under 8×3, then under 5×2. L1: list strip, 5 and 8 bracketed as neighbors, chip "no shared factor > 1".
- L2: strip walks left: `8-5=3`, `5-3=2`, `3-2=1`; the d tag steps along to 1. L3: d moves off the 5 (faded) onto the 2; then a return arrow "8 and 2 → 34". L4: `\gcd(34,8)=\gcd(2,8)`, then `\gcd(F_9,F_6)=\gcd(F_3,F_6)` with `3 = 9-6`. Strong beat.

**sol1-big**: a long schematic staircase (a slanted band, not 83 drawn treads), marks at 58, 59, 60 and 83 labelled "not to scale".
- L0: climber at the bottom, "83 stairs → F₈₄", stair 59 highlighted. L1 green: "59 stairs → F₆₀", "24 left → F₂₅", `F_{60}F_{25}`. L2 orange: "58 stairs → F₅₉", hop 58 → 60, "23 left → F₂₄", `F_{59}F_{24}`.
- L3: `F_{84}=F_{60}F_{25}+F_{59}F_{24}`; F₅₉ fades with the chip "neighbor of F₆₀"; `\gcd(F_{84},F_{60})=\gcd(F_{24},F_{60})`.

**sol1-chain**: two purple bars, lengths proportional to the places, 14 px per unit (84 → 1176 px, 60 → 840 px), x from 200, y = 250 and 400. The longer bar loses the shorter one each time.
- L0: `(84,60) \to (24,60)` with `84-60=24`. L1: `(24,60) \to (24,36) \to (24,12)`. L2: `(12,12)`, "GCD = F₁₂", bars equal.
- L3: list, places 1…11, ending 34, 55, 89. L4: `55+89=144` lands in place 12; Answer badge "C) 144", chime at the end.

**sol2-loop** ("remainder ÷ 8" row): 12 cells, 120 px wide, centres x = 270 + 125k (k = 0…11), y = 400, purple places 1–12 above, remainders 1, 1, 2, 3, 5, 0, 5, 5, 2, 7, 1, 0 inside.
- L0: empty row with its label and the choices small on top. L1: worked example with the rule: `5+5=10,\ 10-8=2`. L2: first six cells fill, `3+5=8 \to 0`, zero in green. L3: the other six fill, zero green; then cells 13 and 14 show 1, 1 in a second row under cells 1 and 2, loop arrow "12 places".

**sol2-test**: L0: `84 = 7\times12`, `60 = 5\times12`, both end on a green 0. L1: `8 \mid F_{84}`, `8 \mid F_{60}` → `8 \mid \gcd`. L2: choices 89, 233, 377 struck, tag "odd"; then 12 struck, "12 = 8 + 4".
L3: `144 = 8 \times 18`, green check, soft chime at the end. L4: two cards: "Test the choices: when you have choices" / "Shrink the places: always works".

**traps** (choice row on top, current one lit): L0 A: purple place tag 12 with an empty value tile, "place, not value". L1 B: list 0, 1, 1, 2, …, 89 in 12 slots, the leading 0 in red, slot 12 = 89.
L2 D: list 1, 2, 3, 5, …, 233 in 12 slots, a red gap where the first 1 is missing, slot 12 = 233. L3 E: right list with places 12, 13, 14 = 144, 233, 377, "2 too far".
L4: right list start, places 1 and 2 over the two ones, green check.

**variant**: card "What is gcd(F₇₅, F₄₅)?"; L1: ring 75 and 45, tag "places". **try2**: PauseCard, 5 s, card visible.

**variant-sol**: bars as in `sol1-chain`. L0: `(75,45) \to (30,45) \to (30,15)`. L1: `(15,15)`, "F₁₅". L2: tiles 144, 233, 377 with places 12, 13, 14. L3: `233+377=610`, Answer badge "610", chime at the end.

**recap**: L0–L1: `\gcd(F_m,F_n)=F_{\gcd(m,n)}` big, with "places" pointing at the subscripts; the 4-stair figure small beside it. L2: SignOff from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
