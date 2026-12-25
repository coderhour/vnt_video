# Builder brief: 2026-12-24-they-met-who-was-early

Question `amc_practice_amc10_counting_template:c1-982` (AMC 10-style, level 4). Choices A 1/3 | B 2/5 | C 5/9 | D 3/5 | E 2/3. Answer **B, 2/5**.
Variant: wait 15 min, first one before 2:30 → **4/7**. `verify.py` asserts everything. L0 = first line of a scene.
Hook pattern: real-world setup. No similar video: `2026-12-01-three-friends-cafe` (three people, no "given") and `2026-11-18-random-pair-close` share only the square picture.
Title: "They Met! Did Someone Come Before 2:20? | AMC 10 Probability". **Thumb hook: "Think It's 5/9?"** It beat the runner-up "Shrink the World!" because it names a real trap and makes a kid want to check.
Other pairs considered: "Two Friends, 20 Minutes: Who Was Early?" + "Shrink the World!"; "Given That They Meet: What Changes?" + "Not 5/9!"; "One Hour, One Park, Two Friends" + "Before 2:20?"; "Random Times at the Park" + "5 Tiles, Not 9".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never show 2/5, "2 of 5" or a highlighted choice B before `sol1-given` L5 (the plain choices row on the question card is fine). No tile count (3, 4 halves, 5) before the `sol1-meet` line that says it.
- Never tile or shade the square before `sol1-square`; intro / question / asked / try1 use the timeline only, so the method isn't given away.
- Variant: no 4x4 square, no tile count and no 4/7 before `variant-answer`.
- Colours everywhere: Eli = purple `#7b61ff`, Fay = orange `#f59e0b`, meeting zone = light green, "first before 2:20" part = strong green `#0cc281`, never-meet = light grey. Red only on trap cards.
- Fractions with `\dfrac`, digits ≥ 48 px. Stage above y = 860. No `Math.random()`.

## Figures (reuse one component each)
**Timeline**: axis x 300 → 1620 (22 px per minute), y 520; ticks 2:00 x 300, 2:20 x 740, 2:40 x 1180, 3:00 x 1620. Eli's bar above the axis, Fay's below. A waiting bar = arrival dot plus 20 min = 440 px; a bar is drawn cut at 3:00.
**Square** (`Tiles n`): screen x 240 → 870, y 170 → 800 (630 px; y goes UP in maths, so 2:00 is the bottom left). n = 3: tile 210; lines at x 450, 660 and y 590, 380. n = 4: tile 157.5. Tick labels 2:00 / 2:20 / 2:40 / 3:00 below (y ~838, 32 px, above the captions) and at the left (x ~190). Axis names "Eli" (purple) and "Fay" (orange) at the ends.
 Maths coordinates in tiles (column = Eli, row = Fay, from the bottom left). Zone = |x − y| < 1, polygon (0,0) (1,0) (3,2) (3,3) (2,3) (0,1). Edges: y = x + 1 from (0,1) to (2,3), y = x − 1 from (1,0) to (3,2).
 Half tiles, good triangles: [col 0,row 1] (0,1)(1,1)(1,2); [col 1,row 2] (1,2)(2,2)(2,3); [col 1,row 0] (1,0)(1,1)(2,1); [col 2,row 1] (2,1)(2,2)(3,2). Always the half touching the diagonal tiles.
 First-before-2:20 part (area 2): whole tile (0,0)–(1,1) plus triangles (0,1)(1,1)(1,2) and (1,0)(1,1)(2,1).
**Right panel**: x 960 → 1860.

## Scenes
**intro** (from frame 0): simple park (one tree, one bench) with Eli and Fay avatars on opposite sides, a clock with no hands / "?" between them, timeline already below.
**question**: full card at once, exact text: "Eli and Fay each arrive at a park at a random time between 2:00 and 3:00, independently and uniformly. Each waits 20 minutes for the other and then leaves. Given that they meet, what is the probability that the first of them to arrive came before 2:20?" plus the choices row. L0 Mark "random time between 2:00 and 3:00", L1 "waits 20 minutes", L2 "Given that they meet", then "before 2:20".
**asked**: L0 timeline, name line, no wordmark. L1 Eli's dot at 2:10 (x 520), bar to 2:30 (x 960); a Fay dot at 2:24 (x 828) drops into the bar, tag "they meet". L2 card "Given that they meet" glows. L3 dashed line at 2:20, "first one before 2:20?" with Eli's dot ringed.
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-square**: L0 timeline shrinks; the point (Eli 2:10, Fay 2:24) = tiles (0.5, 1.2). L1 Eli's axis draws, then Fay's, dashed guides reach the point. L2 the two cut lines each way; "3 × 3 = 9 tiles" in the panel. Remove the sample point after L2.
**sol1-meet**: L0 panel "less than 20 min apart". L1 diagonal tiles fill light green, one by one; panel "same block → always meet". L2 outline tile [col 0,row 1]; panel "Eli 2:00–2:20, Fay 2:20–2:40 → maybe". L3 draw the edge y = x + 1 inside that tile only, (0,1) to (1,2), label "20 min apart"; both ends are exactly 20 apart (Eli 2:00 & Fay 2:20; Eli 2:20 & Fay 2:40). L4 its good half fills; then the other three halves; counter "× 4". L5 corner tiles [0,2] and [2,0] turn grey with a small cross. L6 panel rows `3 × 1 = 3`, `4 × \dfrac12 = 2`, `3 + 2 = 5` tiles.
**sol1-given**: L0 everything outside the zone fades and drops away. L1 the zone stays, "whole world = 5 tiles". L2 dashed lines at 2:20 on both axes. L3 left column outlined on "left column", bottom row on "bottom row" (clip the shading to the zone). L4 the part of area 2 turns strong green; panel `1 + \dfrac12 + \dfrac12 = 2`. L5 `\dfrac{2}{5}` + badge "B", chime at the END of the line. This is the strong motion beat.

**sol2-window**: timeline only. L0 Eli's dot, tag "first". L1 a green window opens right after his dot, label "Fay's window". L2 Eli slides from 2:00 to 2:20 with the window 440 px long; label "20 min". L3 slides 2:20 to 2:40, same length. L4 slides 2:40 to 3:00, right end pinned at 3:00, window shrinks to 0. L5 block tags above the three blocks: 20, 20, "average 10"; small triangle sketch 20 → 0 with its middle at 10.
**sol2-share**: L0 three equal block cards "equally likely" with bars 20, 20, 10 (same scale). L1 `20 + 20 + 10 = 50`, first bar turns strong green. L2 `\dfrac{20}{50} = \dfrac{2}{5}`, check, chime at line end. L3 names Eli and Fay swap, "same share". L4 two mini icons: square / timeline.
**traps**: red cards, small square at the left, one card per choice.
 C (L0): zone in the full 9-tile square, `\dfrac{5}{9}`, "chance they meet at all". D (L1): the zone minus the early part, `\dfrac{3}{5}`, `5 − 2 = 3`. A (L2): three equal bars, `\dfrac{1}{1+1+1} = \dfrac13`; L3 the last bar shrinks to half, "shorter window". E (L4): `\dfrac{2}{3}`, only the three diagonal tiles lit in the total; L5 the four half tiles flash back.
**variant**: card "Each friend now waits 15 minutes. Given that they meet, what is the probability that the first one came before 2:30?" with "between 2:00 and 3:00". No choices. Mark "15 minutes" and "2:30".
**try2**: pause card, variant card visible, `<Countdown seconds={5}>`.
**variant-answer**: square n = 4, ticks 2:00, 2:15, 2:30, 2:45, 3:00. L0 `4 × 4 = 16` tiles. L1 zone polygon (0,0)(1,0)(4,3)(4,4)(3,4)(0,1); `4 + 6 × \dfrac12 = 7`. L2 outline the top right corner x, y from 2 to 4. L3 its zone part turns grey: polygon (2,2)(3,2)(4,3)(4,4)(3,4)(2,3), `2 + 2 × \dfrac12 = 3`. L4 the rest turns strong green, `7 − 3 = 4`, `\dfrac47`, chime at line end.
**recap**: L0 full square shrinks to the zone, card "given → shrink your world". L1 the early part glows, `\dfrac{\text{part you want}}{\text{new whole}}`. L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 5/9?" at 96 px, "5/9" in red `#ef4343`. Figure: the 3 × 3 square, big, zone in light green with both slanted edges, dashed line at 2:20, a purple and an orange avatar on the axes. Do NOT shade the early part (it gives away 2 of 5). No choices, no other text.
