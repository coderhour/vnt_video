# Builder brief: 2026-12-25-late-cat-early-cat

Question `amc_practice_amc10_counting_template:c1-978` (AMC 10-style, level 4).
Prompt: "A dog barks for 4 minutes, starting at a random time between 0 and 8 minutes after noon. A cat meows for 2 minutes, starting at a random time between 0 and 8 minutes after noon, independently. Both start times are uniform. What is the probability that the barking and the meowing overlap for at least 1 minute?"
Choices A 15/64 | B 3/8 | C 27/64 | D 7/16 | E 37/64. Answer **C, 27/64**.
Core trick: two start times = one point in an 8 × 8 square; the good band is lopsided (cat up to 3 late, up to 1 early), so subtract two unequal corner triangles.
Variant: bark 5, meow 3, starts 0 to 6, overlap at least 1 → **13/18**. `verify.py` asserts everything. L0 = first line of a scene.
Hook pattern: surprise (3 minutes late works, 2 minutes early doesn't; both true, checked). Related but different: `2026-12-24-they-met-who-was-early` (equal waits, "given that they meet"), `2026-12-01-three-friends-cafe`.
Title: "Dog Barks, Cat Meows: Do They Overlap? | AMC 10 Probability". **Thumb hook: "Late Beats Early?"** It beat the runner-up "Think It's 37/64?" because it reads at feed size and is a puzzle by itself.
Other pairs considered: "4 Minutes of Barking, 2 of Meowing" + "Late Beats Early?"; "Random Barks, Random Meows" + "Think It's 37/64?"; "Will the Cat Catch the Dog's Bark?" + "3 Late, 1 Early"; "The Noisy Noon Problem" + "One Minute Together?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never show 27, 27/64 or a highlighted choice C before `sol1-area` (27 on L2, the fraction and the badge on L3). The plain choices row on the question card is fine.
- No square, no axes and no shaded triangles before `sol1-square`; before that use the timeline only. The limits "3 late / 1 early" are first labelled in `sol1-limits`; the intro only says 3 late works and 2 early misses.
- `sol1-corners`: never show 37 or a triangle area before `sol1-area`.
- Variant: limits, 6 × 6 square, 26 and 13/18 only in `variant-answer`, each on its own line.
- Colours everywhere: dog = purple `#7b61ff`, cat = orange `#f59e0b`, overlap / good band = green `#0cc281`, cut-off corners = light grey in the solutions. Red only on trap cards.
- Fractions with `\dfrac`, digits ≥ 48 px. Stage above y = 860. No `Math.random()`. Dog and cat = simple drawn heads (circle + ears); reuse one component each.

## Figures (reuse one component each)
**Timeline**: axis x 300 → 1620, 110 px per minute, minutes 0 to 12 (sounds can run to 12), axis y 640, ticks every minute, labels at 0, 2, 4, 6, 8, 10, 12, "minutes after noon". Start zone 0 to 8 = thick axis (x 300 → 1180); 8 to 12 thin. Dog bar y 400–470, cat bar y 500–570. Bar left edge = start. Dog bar 4 min = 440 px, cat bar 2 min = 220 px. Overlap = a green column across both bars, with its length written.
**Square**: screen x 240 → 880, y 160 → 800, 80 px per minute (y goes UP in maths: minute 0 is the bottom left). Dog's start d across, cat's start c up. px(d) = 240 + 80d, py(c) = 800 − 80c. Tick labels 0, 1, 3, 5, 8 only where needed: 0 and 8 on both axes; 3 on the left side, 5 on the top side (where the upper line leaves), 1 on the bottom, 7 on the right side.
 Upper line c = d + 3: (0,3) → (5,8). Too-late triangle: (0,3) (0,8) (5,8), legs 5 (left side 3→8, top side 0→5).
 Lower line c = d − 1: (1,0) → (8,7). Too-early triangle: (1,0) (8,0) (8,7), legs 7 (bottom 1→8, right side 0→7).
 Good band: (0,0) (1,0) (8,7) (8,8) (5,8) (0,3). It's lopsided about the diagonal; keep both axes at the same scale so the triangles really look 5 and 7.
**Right panel**: x 960 → 1860.

## Scenes
**intro** (from frame 0): timeline with dog bar fixed at 2 → 6. L0 cat bar at 5 → 7, tag "3 late", overlap column 5 → 6 glows green, check. L1 the cat bar jumps (don't slide through the good starts) to 0 → 2, tag "2 early": it ends exactly where the bark starts, cross. No limit rule on screen.
**question**: full card at once with the exact prompt above plus the choices row; small static timeline with a 4-long and a 2-long bar. L0 Mark "4 minutes" and "2 minutes", L1 "random time between 0 and 8 minutes", L2 "overlap for at least 1 minute".
**asked**: L0 timeline, name line, no wordmark. L1 the start zone 0 to 8 glows; dog starts at 7, bar runs to 11, "allowed". L2 dog 2 → 6 and cat 5.5 → 7.5: overlap half a minute, tag "too short", cross; then cat at 4.5 → 6.5, overlap 1.5, check.
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-limits**: timeline, dog bar 2 → 6 throughout. L0 cat bar enters after the dog, "how late?". L1 bracket under the last minute of the bark, 5 → 6, "1 min". L2 cat bar lands at 5 → 7, arrow from 2 to 5, "at most 3 late"; panel `4 - 1 = 3`. L3 cat bar moves to the left of the dog, bracket "2 min". L4 cat bar at 1 → 3, its last minute 2 → 3 sits on the bark's first minute; arrow from 2 back to 1, "at most 1 early"; panel `2 - 1 = 1`. L5 both arrows together: 3 to the right, 1 to the left; card "3 late, 1 early".
**sol1-square**: L0 dog bar at 2, cat bar at 5 on a small timeline above right; the two starts become the point (2, 5). L1 dog axis draws across, then the cat axis up; dashed guides reach the point. L2 seeded dots scatter evenly over the whole square, panel `probability = good area / whole area`. L3 `8 × 8 = 64`; dots fade.
**sol1-corners**: L0 the upper line draws (0,3) → (5,8), label "3 after"; the point (2,5) sits on it. L1 the too-late triangle fills grey, "too late". L2 mark the left side 3 → 8, `8 - 3 = 5`, then the equal top side (the line climbs one up for each one across). L3 the lower line draws (1,0) → (8,7), label "1 before". L4 the too-early triangle fills grey, "too early"; mark the bottom side 1 → 8, `8 - 1 = 7`, then 7 on the right side. The band stays white.
**sol1-area**: L0 panel `\dfrac{5 × 5}{2} + \dfrac{7 × 7}{2}`, each triangle pulses with its term. L1 `= \dfrac{25 + 49}{2} = \dfrac{74}{2} = 37`. L2 both triangles drop away, the band turns green, `64 - 37 = 27`. L3 `\dfrac{27}{64}` + badge "C", chime at the END of the line. The strong motion beat.

**sol2-window**: timeline only (0 to 8 shown big: x 300 → 1660, 170 px per minute). A dog head at d on the axis, green window bar [max(0, d−1), min(8, d+3)] under it, with its length written. L0 dog at 3, "when may the cat start?". L1 window 2 → 6, arrows 1 back and 3 forward, `1 + 3 = 4`. L2 dog at 0, the part before noon (−1 → 0) struck out, window 0 → 3. L3 dog slides 0 → 1, length 3 → 4. L4 slides 1 → 5, length stays 4. L5 slides 5 → 8, right end pinned at 8, length 4 → 1 (window 7 → 8 at the end).
**sol2-sum**: graph, dog's start across (0 → 8, 100 px each, x 240 → 1040), window length up (0 → 4, 100 px each, y 760 → 360): points (0,3) (1,4) (5,4) (8,1). L0 graph draws; halfway marks: 3.5 on the first piece, 2.5 on the last (`\dfrac{3+4}{2}`, `\dfrac{4+1}{2}`). L1 pieces fill one by one: `1 × 3.5`, `4 × 4`, `3 × 2.5` (panel x 1120 → 1860, one row each). L2 `3.5 + 16 + 7.5 = 27`, `8 × 8 = 64` ("8 dog minutes × 8 cat minutes"). L3 `\dfrac{27}{64}`, check, chime at line end. L4 two mini icons: square / window.
**traps**: red cards, small square at the left, one card per choice. E (L0): the two corners lit red, `\dfrac{25+49}{2} = 37`, `\dfrac{37}{64}`. D (L1): band |c − d| ≤ 2, triangle legs 6 and 6, `64 - 36 = 28`, `\dfrac{28}{64} = \dfrac{7}{16}`. A (L2): band |c − d| ≤ 1, legs 7 and 7, `64 - 49 = 15`, `\dfrac{15}{64}`. L3 the true band with "3 late / 1 early" beside D and A. B (L4): the graph with a flat line at 3, `3 × 8 = 24`, `\dfrac{24}{64} = \dfrac38`. L5 the true graph 3 → 4 → 4 → 1 draws over the flat line.
**variant**: card "The dog barks for 5 minutes and the cat meows for 3 minutes. Each starts at its own random time between 0 and 6 minutes after noon. What is the probability that they overlap for at least 1 minute?" No choices. Mark "5", "3" on L0, "0 and 6" on L1, "at least 1 minute" on L2.
**try2**: pause card, variant card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `5 - 1 = 4` "late" with dog bar 1 → 6, cat bar 5 → 8 (dog start 1). L1 `3 - 1 = 2` "early" with dog bar 2 → 7, cat bar 0 → 3. L2 square n = 6 (x 240 → 870, y 170 → 800, 105 px per minute), `6 × 6 = 36`. L3 legs first: `6 - 4 = 2` and `6 - 2 = 4` (the voice doesn't say why); upper line (0,4) → (2,6), triangle (0,4)(0,6)(2,6), `\dfrac{2 × 2}{2} = 2`; lower line (2,0) → (6,4), triangle (2,0)(6,0)(6,4), `\dfrac{4 × 4}{2} = 8`. L4 triangles drop, `2 + 8 = 10`, `36 - 10 = 26`. L5 `\dfrac{26}{36} = \dfrac{13}{18}`, chime at line end.
**recap**: L0 two bars become one point in the 8 × 8 square. L1 the upper line and "late limit", then the lower line and "early limit", then both corners drop away. L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Late Beats Early?" at 96 px, "Early" in red `#ef4343`. Figure: big dog head with a purple bar (4 long), an orange cat bar with a cat head overlapping its right end by a little (3 late, 1 minute together), and a second faded cat bar just to the left that ends where the bark starts. No square, no numbers, no choices.
