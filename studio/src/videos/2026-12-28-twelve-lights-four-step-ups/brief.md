# Builder brief: 2026-12-28-twelve-lights-four-step-ups

Question `amc_practice_amc10_mixed_template:c2-045` (AMC 10, level 4). Answer **715, choice D** (index 3). Variant: 8 lights, exactly 3 step downs → **36**.
Parent: `2026-12-24-heads-to-tails-thrice` (`Composition.tsx`, `parts.tsx`: strip, switch bars, case table, padded strip). App-only repeat, badge "AMC 10-style · Level 4".
`narration.json` and `verify.py` (asserts every number, row and gap below) are the contract. Lines are numbered from 0 within each scene.

Prompt (verbatim): "A row has \(12\) lights, and each light is on or off. A step up is a place where an off light is immediately followed, on its right, by an on light.
How many on/off patterns of the row have exactly \(4\) step ups?" Choices: A \(165\), B \(330\), C \(495\), D \(715\), E \(1287\).

## What differs from the parent (check for leftovers)
- 12 lights, not 10 coin flips. NO coins, H, T, HT, TH, "string", "letter", "flip", night labels or porch light anywhere.
- The counted pair is OFF then ON (step up); the parent counted H (on) then T (off). So the extras are swapped: **ON in front, OFF at the end**.
- 11 gaps, 7 / 8 / 8 / 9 switches; padded 13 gaps, 9 switches. No choice here is "start on" (220); C is "start off".
- Scene id `sol2-nine` (parent `sol2-seven`); sol1-cases has 8 lines, sol2-pad 3, traps 6.
- In the variant the extras are OFF in front, ON at the end.

## Shared visuals
- **Strip:** 12 rounded tiles 100 px wide, gap 16 px, pitch 116. Tile i centre x = 322 + 116·(i − 1), i = 1…12 (322 to 1598).
  ON = warm yellow tile with a lit bulb and the word "on"; OFF = slate tile with a dark bulb and "off" (words ≥ 48 px, so it never relies on colour alone).
- **Gap** i centre x = 380 + 116·(i − 1), i = 1…11.
- **Switch bar:** vertical bar in the gap, ≈ 170 px tall, 10 px wide, with an arrow above it: step up = green `#0cc281` arrow up, step down = purple `#7b61ff` arrow down.
  Neighbouring bars are 116 px apart: arrows only on the strip; the words "step up" / "step down" live in a legend.
- **Padded strip:** the real tiles DO NOT move. Extra ON centre x = 206, extra OFF centre x = 1714, dashed outlines (outer edges 156 and 1764).
  Padded gap j centre x = 264 + 116·(j − 1), j = 1…13. Real gap i = padded gap i + 1.
- **Case table** (from sol1-gaps line 1): columns "ends", "switches", "left out of 11", "rows". Under the strip, above y ≈ 860.

Rows (0 = off, 1 = on; 1-based gaps):
| use | row | step ups | step downs | left out |
|---|---|---|---|---|
| example, and case off…on | `011010001101` | 1, 4, 8, 11 | 3, 5, 10 | 2, 6, 7, 9 |
| case off…off | `001011010010` | 2, 4, 7, 10 | 3, 6, 8, 11 | 1, 5, 9 |
| case on…on | `101101001011` | 2, 5, 8, 10 | 1, 4, 6, 9 | 3, 7, 11 |
| case on…off | `101011010010` | 2, 4, 7, 10 | 1, 3, 6, 8, 11 | 5, 9 |
| padded example `1 011010001101 0` | padded gaps | 2, 5, 9, 12 | 1, 4, 6, 11, 13 | 3, 7, 8, 10 |

## Not on screen too early
- 715 only as an unmarked choice until sol1-total line 1; badge and chime at the END of that line.
- No switches, bars, cases or extras before sol1-switch. `asked` may only outline the step ups and one step down.
- 330, 165, 55 as case results each appear on the line that says them. 495 as a sum only in traps.
- No extra lights before sol2-pad line 1; no "9 switches always" before sol2-nine line 2.
- 36 only on variant-answer line 4; the variant's extras and "7 switches" only inside variant-answer.
- Every row drawn as if it counts must come from the table above.
- Use `\dfrac`. Every spoken number is on screen at that moment, ≥ 48 px.

## Scenes
1. **intro** (≤ 8 s). Frame 0: the example row, large. Line 0: "4,096 patterns" (small `2^{12}` beside it). Line 1: pulse tile pairs 1–2, 4–5, 8–9, 11–12 left to right, pill "off → on × 4".
2. **question**. Line 0: full question card in at once with a neutral strip. Line 1: highlight the step up sentence, with a small off tile + on tile and a green arrow up. Line 2: highlight "exactly 4 step ups".
   Line 3: choices A 165, B 330, C 495 on the words. Line 4: D 715, E 1287.
3. **asked**. Line 1: example row; green outlines on pairs 1–2, 4–5, 8–9, 11–12 on each "here", counter 1 to 4. Line 2: chips "off, on = step up" and "on, off = step down"; tiles 3–4 (on, off) get a grey outline.
4. **try1**: hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-switch**. Line 0: neutral bars drop into gaps 1, 3, 4, 5, 8, 10, 11. Line 1: bars take colour and arrows, legend in. Line 2: spotlight tiles 1 to 5: up at gap 1, down at gap 3, up at gap 4.
   Line 3: a ball hops along the bars: up, down, up, down, up, down, up. Line 4: chips "4 step ups", "3 step downs", then "at least 7 switches".
6. **sol1-ends**. Line 0: arrow chain ↑↓↑↓↑↓↑ with an empty dashed slot at each end. Line 1: left slot fills with ↓, tag "starts on". Line 2: left slot empties, right slot fills with ↓, tag "ends off".
7. **sol1-gaps**. Line 0: twelve blank tiles, gap markers count 1…11; then the first light (off) appears, bars drop into the example's gaps and the tiles fill left to right, changing at each bar.
   Line 1: empty case table; "ends" column: off…on, off…off, on…on, on…off.
8. **sol1-cases**. The strip shows the current case's row, first and last tile ringed, left-out gaps as hollow rings.
   - Line 0: off…on, "7 of 11 = leave out 4". Line 1: `\dfrac{11·10·9·8}{24}`, note `4·3·2·1 = 24 orders`. Line 2: `= 330`; table row 7 | 4 | 330.
   - Line 3: off…off, the extra last step down (gap 11) pulses; 8 | 3. Line 4: `\dfrac{11·10·9}{6} = 165`, note `3·2·1 = 6 orders`.
   - Line 5: on…on, the extra first step down (gap 1) pulses; 8 | 3 | 165.
   - Line 6: on…off, gaps 1 and 11 pulse; 9 | 2. Line 7: `\dfrac{11·10}{2} = 55`, note `2·1 = 2 orders`.
9. **sol1-total**. Line 0: `330 + 165 + 165 + 55` lifts out of the table. Line 1: `= 715`, green badge "D 715".
10. **sol2-pad**. Line 0: table shrinks aside, "ends" column pulses. Line 1: example row; dashed ON slides in at the left, dashed OFF at the right, on their words.
    Line 2: front chips "on on" and "on off", then end chips "on off" and "off off", each tagged "not a step up"; then "new step ups: 0".
11. **sol2-nine**. Line 0: padded bars 1 and 13 light up purple. Line 1: the rest light up; chain ↓↑↓↑↓↑↓↑↓; chips "4 step ups", "5 step downs". Line 2: `4 + 5 = 9 switches`; four table rows merge into one card.
12. **sol2-count**. Line 0: "14 lights", 13 gap markers count up; "pick 9 = leave out 4" (hollow rings at padded gaps 3, 7, 8, 10). Line 1: `\dfrac{13·12·11·10}{24} = 715`.
    Line 2: tiles go blank except the extra ON, refill left to right changing at each bar, then the dashed tiles fade out. Line 3: pill "messy ends? → add an extra at each end".
13. **traps**. One red card at a time, parked in a grid (A, B, C, E). Line 0: A 165, table row off…off lit. Line 1: B 330, row off…on lit. Line 2: C `330 + 165 = 495`, both "starts off" rows lit.
    Line 3: `495 + 165 + 55 = 715`, the two "starts on" rows light up. Line 4: E 1287, `\dbinom{13}{8} = 1287`, "8 of 13 gaps".
    Line 5: arrow chain ↓↑↓↑↓↑↓↑ with the last ↓ missing in red dashes, then filled: "9, not 8".
14. **variant**. Line 0: eight blank tiles. Line 1: card "8 lights. Exactly 3 step downs. How many patterns?" with an on, off pair and a purple arrow down.
15. **try2**: hold 5, `<Countdown seconds={5}>`, variant card visible. Don't show the two extra slots.
16. **variant-answer**. Row `01011010`, tile centre x = 554 + 116·(i − 1), i = 1…8. Extra OFF centre x = 438, extra ON centre x = 1482. Padded gap j centre x = 496 + 116·(j − 1), j = 1…9.
    Step ups at padded gaps 2, 4, 7, 9; step downs at 3, 6, 8; left out 1 and 5.
    Line 0: extras slide in, tag "new step downs: 0". Line 1: bars 2 and 9 light up green (the first switch is at gap 2, NOT gap 1: the row already starts off).
    Line 2: other bars; `3 + 4 = 7 switches`. Line 3: "10 lights", nine gap markers, "pick 7 = leave out 2" (rings at 1, 5). Line 4: `\dfrac{9·8}{2} = 36`, badge and chime at line end.
17. **recap**. Line 0: "first light + gaps where it switches", mini strip. Line 1: four cards fold into one between a dashed ON and a dashed OFF.
    Line 2: the intro row with "715 patterns"; `<SignOff text="See you at the next one!" />` from 60% into the line.

## Traps
A 165: only rows off…off (on…on has the same count). B 330: only off…on. C 495: only rows starting off, 330 + 165. E 1287: 8 of 13 gaps (one step down short of 9).

## Thumb
Title: "12 Lights, 4 Step Ups: How Many Patterns? | AMC 10 Counting" (59 characters). Chip "AMC 10 Practice", hook **"Off, Then On"** ("On" red).
Figure: the example row in two lines of six (the break falls between tiles 6 and 7, both off, so it cuts no step up), a "?" badge. No bars, no extras, no 9, no 715.

## As built (differences from the plan above)
- Tiles are 100x150 (bulb + word); arrows are SVG; case table at x=70 (columns ends / switches / left out of 11 / rows); gap markers 84 px.
- sol1-switch: the ball hops below the strip; step up / step down legend at y=570. sol2-count shows the bars while the tiles refill. Recap: the dashed ON/OFF appear after the four cards have merged.
- Voice: trap line 3 reworded ("But a row can also start with an on light. Those rows add one hundred sixty-five, and fifty-five.").
- Review: hook is two short lines without 4,096; choices are up from the first question frame and stay in asked / try1; sol1-ends shows a real row per case; sol2-nine has no arrow chain and no closing label; trap line 3 stops at 495 + 165 + 55; badge "AMC 10-style · Level 4".
