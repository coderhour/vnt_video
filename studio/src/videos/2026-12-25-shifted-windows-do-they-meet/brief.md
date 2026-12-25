# Builder brief: 2026-12-25-shifted-windows-do-they-meet

Question `amc_practice_amc10_counting_template:c1-970` (AMC 10-style, level 4).
Prompt: "Cora arrives at a random time between 5:00 and 5:40. Dan arrives at a random time between 5:20 and 6:00, independently. Both times are uniform. Each waits 15 minutes for the other and then leaves. What is the probability that they meet?"
Choices A 1/4 | B 5/16 | C 3/8 | D 7/16 | E 1/2. Answer **C, 3/8**.
Core trick: the two arrival windows are shifted by 20 minutes, so the "same time" line only cuts one corner of the 40 × 40 square. The meeting zone is a big corner triangle (legs 35) minus a tiny one (legs 5).
Variant: 3:00–3:30 and 3:10–3:40, wait 10 → **4/9**. `verify.py` asserts everything. L0 = first line of a scene.
Hook pattern: "guess first" (meet or miss, as assigned). The guess is answered in `sol1-area` L4.
Related but different: `2026-12-24-they-met-who-was-early` (same window, "given that they meet"), `2026-12-25-late-cat-early-cat` (same window, unequal limits), `2026-12-01-three-friends-cafe`. Here the windows themselves don't match.
Title: "5:00–5:40 vs 5:20–6:00: Do They Meet? | AMC 10 Probability" (58 chars). **Thumb hook: "Is it 50–50?"** It beat the runner-up ("20 Minutes Behind" + "Will they meet?") because the four clock times are the puzzle itself and the thumb adds the tempting guess.
Other pairs considered: "Dan's Window Opens 20 Min Late" + "Meet or miss?"; "Cora and Dan: Will They Meet?" + "Only 15 minutes"; "Two Windows That Don't Match" + "Think it's 1/4?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py. App-first: no mp4.

## Global rules
- Never highlight choice C or show 600, 3/8, or "a miss is more likely" before `sol1-area` (600 on L2, 3/8 and badge on L3, "miss" on L4). The plain choices row on the question card is fine.
- Before `sol1-square` use only the clock timeline: no square, no axes. No borders before `sol1-borders` L2.
- Don't show 24 before `sol2-count` L3. No tile counters before `sol2-count`.
- Variant: square, tiles and 4/9 only in `variant-answer`, each on its own line.
- The vertical axis starts at 20, not 0: label it clearly (20 at the bottom, 60 at the top) and put small clock labels beside the ends (0 = 5:00, 40 = 5:40, 20 = 5:20, 60 = 6:00).
- Colours: Cora = purple `#7b61ff`, Dan = orange `#f59e0b`, meeting zone = green `#0cc281`, miss = light grey. Red only on trap cards.
- Fractions with `\dfrac`, digits ≥ 48 px. Stage above y = 860. No `Math.random()`. Cora and Dan = simple drawn faces, one component.

## Figures (reuse one component each)
**Timeline**: x 300 → 1620, 22 px per minute, 5:00 at x 300, 5:20 at 740, 5:40 at 1180, 6:00 at 1620. Cora's window = purple strip 300 → 1180, Dan's = orange strip 740 → 1620, on two rows. A visit = a bar 15 minutes = 330 px long starting at the arrival (it may run past the window).
**Square**: 16 px per minute, x 240 → 880, y 160 → 800. Cora c (0..40) across, Dan d (20..60) up: px = 240 + 16c, py = 800 − 16(d − 20). Same scale on both axes.
 Same-time line d = c: (20,20) → (40,40) = px (560,800) → (880,480).
 Top border d = c + 15: (5,20) → (40,55) = px (320,800) → (880,240). Bottom border d = c − 15: (35,20) → (40,25) = px (800,800) → (880,720).
 Big triangle (5,20) (40,20) (40,55), legs 35. Tiny triangle (35,20) (40,20) (40,25), legs 5. Meeting zone (5,20) (35,20) (40,25) (40,55): all in the bottom right.
**Tiles**: the same square cut 8 × 8, each tile 80 px (5 minutes). Column i = 0..7 from the left, row j = 0..7 from the bottom. Halved by the top border: j = i − 1, i = 1..7 (7 tiles, the part below the line is green). Halved by the bottom border: only i = 7, j = 0 (the part above the line is green). Whole meeting tiles: i − 6 ≤ j ≤ i − 2, j ≥ 0; per column 0, 0, 1, 2, 3, 4, 5, 5.
**Right panel**: x 960 → 1860.

## Scenes
**intro** (from frame 0): timeline with both windows and their clock labels, two faces. L0 a 15-minute bar for each, "15 min". L1 two big cards "Meet" and "Miss", equal size, with "?" (no hint which wins).
**question**: full card with the exact prompt and the choices row at once; small static timeline. L0 Mark "5:00 and 5:40", L1 "5:20 and 6:00" and "independently", L2 "15 minutes" and "probability that they meet".
**asked**: timeline. L0 name line, no wordmark. L1 Cora's bar 5:25 → 5:40 (x 850 → 1180), the end marked 5:40. L2 swap: Dan's bar 5:20 → 5:35 first, Cora's face arrives inside it at 5:30. L3 card "at most 15 minutes apart".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-square**: L0 clock labels turn into minutes (0, 20, 40, 60). L1 Cora's axis draws across 0 → 40, then Dan's up 20 → 60. L2 sample point Cora 10, Dan 40 with dashed guides, then seeded dots scatter evenly over the square. L3 `probability = meeting area / whole area`, `40 × 40 = 1600`; dots fade.
**sol1-borders**: L0 the same-time line draws, label "same time". L1 its cut-off bottom right corner pulses; small note "Dan opens at 20". L2 a copy slides UP 15 (clip to the square, so its left end moves along the bottom edge from 20 to 5), label "Dan 15 later". L3 another copy slides DOWN 15 (bottom end moves from 20 to 35), label "Dan 15 earlier". L4 the zone between them fills green, the same-time line fades.
**sol1-triangles**: L0 outline the big triangle (tiny corner included, light green). L1 mark the point (5, 20), bracket on the bottom 5 → 40, `40 - 5 = 35`. L2 a small stair "1 across, 1 up" on the line, then 35 on the right side (20 → 55). L3 the tiny corner turns grey, tag "Dan has left". L4 a zoomed inset of the tiny corner, bracket 35 → 40, `40 - 35 = 5`, 5 on both sides.
**sol1-area**: L0 each triangle beside its mirror half forming a 35-square and a 5-square (inset, not on the main square); panel `\dfrac{35 × 35 - 5 × 5}{2}`. L1 `35 × 35 = 1225`, `5 × 5 = 25`. L2 `1225 - 25 = 1200`, then `1200 ÷ 2 = 600`. L3 `\dfrac{600}{1600} = \dfrac{3}{8}` + badge "C", chime at the END of the line; the strong motion beat. L4 a bar split 3 green "meet" / 5 grey "miss".

**sol2-tiles**: L0 `20 = 4 × 5`, `15 = 3 × 5`, `40 = 8 × 5`. L1 grid lines draw at every 5 minutes, `8 × 8 = 64`. L2 the borders draw; each crossed tile flashes with its diagonal, one tile zoomed as "half / half". L3 whole tiles turn green or grey (no counter).
**sol2-count**: L0 tag 0 over the first two columns. L1 columns 3 to 8 light up with 1, 2, 3, 4, 5, 5 on the words, `1 + 2 + 3 + 4 + 5 + 5 = 20`. L2 the 7 halves on the top border pulse, then the 1 in the bottom right corner, `7 + 1 = 8 halves`. L3 `8 × \dfrac12 = 4`, `20 + 4 = 24`. L4 `\dfrac{24}{64} = \dfrac{3}{8}`, check, chime at line end. L5 two mini icons: tiles / triangles.
**traps**: red cards, small square at the left. B (L0): whole tiles only, `\dfrac{20}{64} = \dfrac{5}{16}`. D (L1): halves filled in as wholes, `\dfrac{20 + 8}{64} = \dfrac{28}{64} = \dfrac{7}{16}`. A (L2): the 20 × 20 corner with Cora 20 → 40 and Dan 20 → 40 (px 560 → 880, 480 → 800), `\dfrac{20}{40} × \dfrac{20}{40} = \dfrac14`. L3 the point Cora 10, Dan 22 (px (400, 768)) sits in the green zone but outside that corner; `22 - 10 = 12`. E (L4): two equal boxes "meet" / "miss", `\dfrac12`. L5 the true square, green next to the bigger grey part.
**variant**: card "Mia arrives at a random time between 3:00 and 3:30. Leo arrives at a random time between 3:10 and 3:40, independently. Each waits 10 minutes for the other. What is the probability that they meet?" No choices. Mark each fact on its line.
**try2**: pause card, variant card visible, `<Countdown seconds={5}>`.
**variant-answer**: square 21 px per minute, x 240 → 870, y 170 → 800; Mia 0 → 30 across, Leo 10 → 40 up; tiles 210 px. L0 grid, `3 × 3 = 9`. L1 top border (0,10) → (30,40), the full diagonal; three diagonal tiles halved. L2 bottom border (20,10) → (30,20); only the bottom right tile halved. L3 whole tiles (i, j) = (1,0) and (2,1) green, plus 3 + 1 halves, `2 + 4 × \dfrac12 = 4`. L4 `\dfrac{4}{9}`, chime at line end.
**recap**: L0 two arrival times become one point in the 40 × 40 square, zone green. L1 the square first, then the two borders land. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Is it 50–50?" at 96 px, "50–50?" in red `#ef4343`. Figure: the two offset window strips, purple with Cora's face and orange with Dan's, large, with the end times 5:00, 5:40, 5:20, 6:00, and a "?" over the overlap. No square, no fractions, no choices.
