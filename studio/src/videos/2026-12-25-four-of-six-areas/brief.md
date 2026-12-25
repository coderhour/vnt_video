# Builder brief: 2026-12-25-four-of-six-areas

Question: `amc_practice_amc10_geometry_template:c1-250` (AMC 10-style, level 4). **Answer: 120 (index 4).** Choices 96, 100, 108, 112, 120.
Prompt: In triangle ABC, segments AD, BE and CF meet at P, with D, E and F on BC, CA and AB. Triangles BPD, DPC, CPE and FPB have areas 14, 10, 12 and 21. What is the area of triangle ABC?
Core trick: three cevians through one point, four of six areas known; the two bases on one cevian give the same area ratio from both sides. Missing pieces: APF = x = 35, APE = y = 28.
Variant: BPD 15, DPC 5, CPE 4, FPB 20. **60** (APF 10, APE 6).
Related, not duplicates: `2026-12-24-shaded-corner-pdce` and `2026-12-01-crossing-lines-shaded` have two cevians and a shaded quadrilateral. Solution 2 here (shares of the whole) is new.
Hook pattern: trap-first (stopping at the sum 57; it is a tempting partial total, not a choice). Sign-off: "Keep exploring!". Chip "AMC 10-style".
App-first: `mp4: pending`, no mp4 render. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py.
`captions` overrides are keyed by the exact line text: if a line is reworded, move its override too. Re-run `verify.py` after any reword.

## Main figure (one component, screen px, y DOWN; exact and to scale, checked in verify.py)
A (340, 260), B (80, 770), C (920, 770), D (570, 770), E (746, 617), F (177.5, 578.75), P (524, 668).
Don't use the bank SVG: there AD looks perpendicular to BE (86°) and CF to AB (88.5°), both false. Here nothing is closer to 90° than 79°. Draw no right-angle marks except on dashed heights. Never stretch the figure unevenly.
Point labels ≥ 48 px: A above, B left-below, C right-below, D below, E right-above, F left, P above the point, a little right of AD.
Area labels 48 px at the centroids: 14 BPD (391, 736), 10 DPC (671, 736), 12 CPE (730, 685), 21 FPB (260, 672), x / 35 APF (347, 502), y / 28 APE (537, 515). The three low pieces are only about 65 to 100 px tall there: keep each number inside its own piece, or use a short leader line.
Figure x 80 to 920; rows and cards in the right panel, x 1040 to 1880. All above y = 860.
Dashed heights to line BE: from C, foot (877.9, 586.7), so line BE must be extended (dotted) past E; from A, foot (438.3, 687.7). To line AD: from B, foot (487.2, 586.4). From C the foot (629, 901) falls under the captions: do NOT draw that height, just show a "same height" tag on APC and DPC.
Variant figure: A (200, 230), B (80, 770), C (920, 770); D, E, F, P and centroids are printed by verify.py. Same label rules.
Colours all through: APF green #0cc281, APE violet #7b61ff, known pieces light blue-grey, traps red #ef4343. The line being looked along is thick; its two bases get two colours (amber and ink).

## Never show early (0-based scene:line)
- x, y: not before sol1-tool:0; the two pieces carry "?" until then. 2y: sol1-be:4. 28: sol1-solve:1. 56 and 35: sol1-solve:2.
- 120 as an answer (tick on its chip): not before sol1-solve:4; sol1-solve:3 shows `57 + 35 + 28 =` with an empty box.
- No ratio on any segment before Solution 1. No line labelled "midpoint", ever, except the crossed-out one in the traps.
- 1/3: sol2-be:1. 7/15: sol2-cf:1. 1/5: sol2-finish:1. In Solution 2 hide 35, 28, 56 and 40.
- Variant: 5y: variant-sol:1. y = 6: variant-sol:3. 30, 10, 20, 60: variant-sol:4. Pause cards show no working.
- Areas are never written as lengths on a segment; bases get ratio marks ("1 part", "2 parts") only.

## Scenes (lines from 0)
- **intro**:0 full figure from frame 0 with 14, 10, 12, 21; row `14 + 10 + 12 + 21 = 57` builds, then the two top pieces pulse with "?". Do not print an answer.
- **question**: full prompt card and choice row up from :0 (figure left, card right). :0 trace AD, BE, CF, pulse P. :1 D, E, F dots pop, six pieces lift slightly one by one. :2 each named triangle tints as its name and area are said. :3 whole outline ABC glows, chips pulse in order.
- **asked**:0 small name moment, no wordmark. :1 ticks on the four known pieces, "?" on APF and APE. :2 "?" tags at D, E and F.
- **try1**: `<Countdown seconds={5}>`, figure, question and choices visible.
- **sol1-tool**:0 x and y replace the "?" marks. :1 small side sketch in the panel: one tip, one line, two neighbouring triangles. :2 one shared dashed height, card "same height: areas compare like bases".
- **sol1-be**: line BE thick. :0 CPE tinted, 12, dashed height from C. :1 CPB outlined as one piece (BPD + DPC), rows `CPB = 14 + 10 = 24`, `24 = 2 × 12`. :2 EP marked "1 part", PB "2 parts". :3 C side fades, APE and APB tinted, dashed height from A, the part marks stay. :4 `APB = 2y`, APB outlined as one piece (APF + FPB).
- **sol1-ad**: BE marks fade, line AD thick. :0 APB (2y) and BPD (14) tinted, height from B. :1 row `AP : PD = 2y : 14 = y : 7`. :2 APC outlined (APE + CPE), `APC = y + 12`, DPC 10, "same height" tag, no dashed height. :3 row `AP : PD = (y + 12) : 10` under the first one, AP and PD pulse. :4 boxed `\dfrac{y}{7} = \dfrac{y + 12}{10}`.
- **sol1-solve**:0 rows `10y = 7(y + 12)`, `10y = 7y + 84`. :1 rows `3y = 84`, `y = 28`; 28 replaces y. :2 rows `APB = 2 × 28 = 56`, `x = 56 − 21 = 35`; 35 replaces x. :3 the 57 row from the intro returns, `57 + 35 + 28 =` empty box. :4 box fills 120, chip ticks green, chime at line end (the strong beat).
- **sol1-check**: line CF thick. :0 "check" chip. :1 FPB and BPC tinted from B, `FP : PC = 21 : 24 = 7 : 8`. :2 APF and APC (APE + CPE) tinted from A, row `APC = 28 + 12 = 40`. :3 `35 : 40 = 7 : 8`, green check.
- **sol2-be**: clean figure, only the four given areas. :0 card `share = part ÷ whole`; outlines of APC, APB, BPC blink. :1 line BE thick, EP "1 part", PB "2 parts" (recall row `12 : 24`), `EP = 1/3 of EB`. :2 CPE inside CBE, then APE inside ABE, tag 1/3 on each. :3 CPE and APE merge into APC, CBE and ABE merge into ABC, row `APC = \dfrac{1}{3} ABC`.
- **sol2-cf**: line CF thick. :0 `21 + 24 = 45`. :1 rows `FP = \dfrac{21}{45} FC`, `\dfrac{21}{45} = \dfrac{7}{15}`. :2 FPB and APF merge into APB, row `APB = \dfrac{7}{15} ABC`.
- **sol2-finish**: a bar of 15 equal cells. :0 five cells (APC), `1/3 = 5/15`, then seven cells (APB), `5/15 + 7/15 = 12/15`. :1 last three cells (BPC), `3/15 = 1/5`. :2 `BPC = 24`, `5 × 24 =`, then 120 with a soft chime on the reveal. :3 pill "One big triangle known? Use shares."
- **traps**: one red card per choice, small figure beside it, worded "if you…".
  :0 `14 + 10 + 21 + 35 + 28 = 108`, CPE left white. :1 `12 + 21 + 35 + 28 = 96`, BPD and DPC left white. :2 ADC outlined, `10 + 12 + 28 = 50`, `2 × 50 = 100`. :3 false "midpoint" tag at D struck out, `14 ≠ 10`. :4 APB outlined, `35 + 21 = 56`, `2 × 56 = 112`. :5 the 15-cell bar with 7 cells lit and a half mark at 7.5.
- **variant**: variant figure and card. :0 clean figure. :1 15, 5, 4, 20 pop in their pieces as named. :2 outline glows, `ABC = ?`. No choices.
- **try2**: `<Countdown seconds={5}>`, variant figure and card visible.
- **variant-sol**:0 BE thick, `4 : (15 + 5) = 4 : 20`, EP "1 part", PB "5 parts". :1 y in APE, `APB = 5y`. :2 AD thick, `\dfrac{5y}{15} = \dfrac{y}{3}`, then `\dfrac{y + 4}{5}`. :3 rows `\dfrac{y}{3} = \dfrac{y + 4}{5}`, `5y = 3y + 12`, `2y = 12`, `y = 6`. :4 rows `APB = 5 × 6 = 30`, `APC = 6 + 4 = 10`, `BPC = 15 + 5 = 20`, `30 + 10 + 20 = 60`, chime at line end.
- **recap**:0 main figure, BE thick, C side then A side tinted, card "one line, two sides, same ratio". :1 AD, BE, CF each flash with a small "=" tag. :2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook: "Two Are / Missing" at 96 px, "Missing" in red. Main figure big on the right with 14, 10, 12, 21 and a red "?" in each top piece. No point labels, no sum, no x or y.

## Title + thumb pairs considered
1. "4 of 6 Areas Known: How Big Is ABC? | AMC 10 Geometry" + "Two Are Missing" (chosen: the puzzle is complete in the title, and the thumb adds the obstacle)
2. "Areas 14, 10, 12, 21: Find the Whole | AMC 10 Geometry" + "2 Blanks Left" (runner-up: real numbers, but it hides that pieces are missing and copies older titles)
3. "6 Pieces, 1 Point: What's the Total Area? | AMC 10" + "Fill the Gaps" (drops the word geometry)
4. "Can You Fill In This Triangle's 2 Blanks? | AMC 10 Area" + "4 Clues Only" (vague object)
5. "The Two-Sided Trick for Triangle Areas | AMC 10 Geometry" + "Six Pieces?" (gives away the method)
Query test: "AMC 10 geometry area problem", "triangle area ratios cevians", "triangle divided into six areas": covered by the title and the first description lines.
