# Builder brief: 2026-12-24-heads-to-tails-thrice

Question `amc_practice_amc10_mixed_template:c4-052` (AMC 10, level 4): 10 flips, HT exactly 3 times.
Answer **330, choice D** (index 3). Variant: 7 flips, TH exactly 2 times → **56**.
`verify.py` asserts every number and every strip below by brute force. 57 narration lines.
Hook pattern: **real-world setup** (porch light, on → off three times in ten nights). Sign-off: `<SignOff text="Happy solving!" />`.
Line numbers start at 0 within each scene (as in `at(scene, i)`).

Bank prompt (question card): "A coin is flipped \(10\) times and the results are written in order as a string of H's and T's. How many of the
\(2^{10}\) possible strings contain HT (an H directly followed by a T) exactly \(3\) times?" Choices A–E: 120, 165, 210, 330, 462.

**Near relatives, not duplicates:** `2026-11-18-heads-two-groups` (groups of heads, marks 4 of 8, probability), `2026-11-19-ht-th-switches`
(when HT and TH counts tie), `2026-12-15-three-double-heads` (HH). They count different things. New here: the four end cases and the two extra
letters that merge them. Keep the look different: letter tiles with vertical SWITCH BARS in the gaps; no block outlines, no arcs, no start/end marks.

## Packaging
Title + thumb-hook pairs considered:
1. **"Heads Then Tails, 3 Times in 10 Flips" + "Think It's 210?"** (chosen)
2. "10 Coin Flips, HT Exactly 3 Times" + "Think It's 210?"
3. "A Porch Light Goes Off 3 Times in 10 Nights" + "Count the Switches"
4. "Four Cases or One? 10 Coin Flips" + "Fix the Ends"
5. "How Many Strings Have HT 3 Times?" + "On, Off, On..."

Pair 1 beats pair 2 because a parent understands "heads then tails" without knowing the HT shorthand. 210 is a wrong choice.
Full title: "Heads Then Tails, 3 Times in 10 Flips | AMC 10 Counting" (55 chars).

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", red hook "Think It's 210?". Figure: the ten tiles `H H T H T T T H H T` in two rows of five
(the row break falls between tiles 5 and 6, both T, so it cuts no HT), HT tiles joined by a green outline, a "?" badge. No 330, no 7, no T/H extras.

## Shared visuals
- **Strip:** ten rounded tiles 120 px wide, 16 px gaps. Tile i centre x = 348 + 136·(i − 1), i = 1…10. Letters ≥ 72 px.
  H = warm yellow fill, dark letter (light on). T = slate fill, white letter (light off).
- **Gap** i (between tiles i and i + 1): centre x = 416 + 136·(i − 1), i = 1…9.
- **Switch bar:** a vertical bar in the gap, taller than the tiles (≈ 170 px, 10 px wide), label above it (≥ 48 px).
  HT = green `#0cc281`; TH = purple `#7b61ff`. Neighbouring labels are 136 px apart, so keep each label under 110 px wide.
- **Padded strip:** the real ten tiles DO NOT move. Extra T centre x = 212, extra H centre x = 1708, both with a dashed outline.
  Padded gap j centre x = 280 + 136·(j − 1), j = 1…11. Real gap i is padded gap i + 1.
- Case table (from sol1-cases on), columns "ends", "switches", "left out of 9", "strings". Tables and rows sit under the strip, above y ≈ 860.

Strips (1-based gaps where the letter changes, all checked):
| use | string | switches at gaps |
|---|---|---|
| example, and case H…T | `HHTHTTTHHT` | 2 HT, 3 TH, 4 HT, 7 TH, 9 HT |
| case T…T | `THHTHTTHTT` | 1 TH, 3 HT, 4 TH, 5 HT, 7 TH, 8 HT |
| case H…H | `HTHHTHTTHH` | 1 HT, 2 TH, 4 HT, 5 TH, 6 HT, 8 TH |
| case T…H | `THTHHTHTTH` | 1 TH, 2 HT, 3 TH, 5 HT, 6 TH, 7 HT, 9 TH |
| padded example `T HHTHTTTHHT H` | padded gaps | 1 TH, 3 HT, 4 TH, 5 HT, 8 TH, 10 HT, 11 TH |

## Global rules
- 330 appears only as an unmarked choice (question, try1) until sol1-total line 1. The badge and chime come at the END of that line.
- Nothing about switches, bars, cases or extra letters before sol1-switch. Asked may only outline HT pairs.
- 126, 84, 36 each appear on the line that says them, never earlier. 120 as a sum and 210 as a sum only in traps.
- No extra T or H tile before sol2-pad line 1. No "7 switches always" before sol2-seven line 2.
- 56 only on variant-answer line 4. The variant's extra letters and "5" only inside variant-answer.
- Any chosen set of gaps on screen must be a real case from the table above; never show a string with the wrong number of HT as if it counted.
- Use `\dfrac`. The product and the division may share one fraction row. Every spoken number is on screen at that moment, ≥ 48 px.

## Scenes
1. **intro** (2 lines, ≤ 8 s). From frame 0: ten small night panels in a row, one porch lamp in each, pattern on/off = `HHTHTTTHHT`.
   Line 0: panels labelled "night 1" and "night 10" at the ends. Line 1: pulse the three on → off steps (nights 2–3, 4–5, 9–10), pill "on → off × 3".
2. **question** (5 lines). Line 0: each lamp panel flips into its tile (on → H, off → T), and the full question card comes in at once (up by ~8–10 s).
   Line 1: highlight "10 times". Line 2: highlight "HT … exactly 3 times". Line 3: choices A 120, B 165, C 210 on the words. Line 4: D 330, E 462.
3. **asked** (3 lines). Line 1: example strip; green outlines around tiles 2–3, 4–5, 9–10 on "here, here and here", counter 1, 2, 3.
   Line 2: two chips "HT ✓" and "TH: different pair"; tiles 3–4 (T H) get a grey outline.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-switch** (5 lines). Line 0: example strip, neutral grey bars drop into gaps 2, 3, 4, 7, 9. Line 1: bars take colour and labels HT / TH; legend.
   Line 2: a small lamp goes off, on, off. Line 3: a ball hops bar to bar: HT, TH, HT, TH, HT. Line 4: chips "3 HT", "2 TH", then "at least 5 switches".
6. **sol1-ends** (3 lines). Line 0: abstract chain `HT TH HT TH HT` with a dashed empty slot at each end. Line 1: left slot fills with TH, tag
   "starts with T". Line 2: left slot empties, right slot fills with TH, tag "ends with H" (show each extra alone; both together wait for case 4).
7. **sol1-gaps** (2 lines). Line 0: ten blank tiles, nine gap markers count 1…9; then first letter H appears, bars drop into 2, 3, 4, 7, 9, and the letters
   fill left to right, changing at each bar. Line 1: empty case table, "ends" column H…T, T…T, H…H, T…H.
8. **sol1-cases** (6 lines). The strip swaps to the string of the current case, bars shown, first and last tile ringed.
   - Line 0: case H…T, 5 bars; the four empty gaps (1, 5, 6, 8) get a hollow ring "left out: 4".
   - Line 1: `\dfrac{9·8·7·6}{24} = 126`, side note `4·3·2·1 = 24 orders`. Table row 5 | 4 | 126.
   - Line 2: case T…T, 6 bars; left out gaps 2, 6, 9. Line 3: `\dfrac{9·8·7}{6} = 84`, note `3·2·1 = 6 orders`. Row 6 | 3 | 84.
   - Line 4: case H…H, 6 bars; left out gaps 3, 7, 9. Row 6 | 3 | 84.
   - Line 5: case T…H, 7 bars; left out gaps 4, 8; `\dfrac{9·8}{2} = 36`. Row 7 | 2 | 36.
9. **sol1-total** (2 lines). Line 0: `126 + 84 + 84 + 36` lifts out of the table. Line 1: `= 330`, green badge "D 330", chime at line end.
10. **sol2-pad** (3 lines). Line 0: the four-row table shrinks aside, ends column pulsing. Line 1: example strip; dashed T slides in on "extra T in front",
    dashed H on "extra H at the end". Line 2: front chips "T T" and "T H", end chips "T H" and "H H", each with a tag "not HT"; then "new HT: 0".
11. **sol2-seven** (3 lines). Line 0: padded strip, bars in padded gaps 1 and 11 light up purple. Line 1: the rest light up; bracket
    `TH HT TH HT TH HT TH`; chips "3 HT", "4 TH". Line 2: `3 + 4 = 7 switches`; the four table rows merge into one card.
12. **sol2-count** (4 lines). Line 0: eleven gap markers count 1…11 under the 12 tiles; "pick 7" and "leave out 4" (hollow rings at padded gaps 2, 6, 7, 9).
    Line 1: `\dfrac{11·10·9·8}{24} = 330`. Line 2: tiles go blank except the extra T, letters refill left to right,
    changing at each bar; the dashed tiles then fade out and the ten real tiles stay. Line 3: pill "messy ends? → add extra letters".
13. **traps** (7 lines). One red card at a time, all four parked in a grid by the end. Line 0: A 120, `84 + 36 = 120`, table rows T…T and T…H lit.
    Line 1: C 210, `126 + 84 = 210`, rows H…T and H…H lit. Line 2: `120 + 210 = 330`. Line 3: B 165, `\dfrac{11·10·9}{6} = 165`, three green bars on
    the padded strip (gaps 3, 5, 10). Line 4: the missing purple slots (1, 4, 8, 11) flash red. Line 5: E 462, `\dfrac{11·10·9·8·7}{120} = 462`, "5 of 11".
    Line 6: chain of 5 with the first and last TH missing in red dashes, then filled: "7, not 5".
14. **variant** (2 lines). Line 0: seven blank tiles. Line 1: card "7 flips. TH exactly 2 times. How many strings?", with TH emphasised (≠ HT).
15. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible. Do not show the two extra slots.
16. **variant-answer** (5 lines). Strip `THHTHHT`, tile centre x = 552 + 136·(i − 1); extra H centre x = 416, extra T centre x = 1504.
    Padded gap j centre x = 484 + 136·(j − 1), j = 1…8. Switches in padded gaps 1 HT, 2 TH, 4 HT, 5 TH, 7 HT.
    Line 0: extra H and T slide in, tag "new TH: 0". Line 1: bars 1 and 7 light up green (the last switch is at gap 7, NOT at the end gap 8: the string already
    ends in T). Line 2: the other bars; `2 + 3 = 5 switches`. Line 3: eight gap markers; "pick 5 = leave out 3" (hollow rings at 3, 6, 8).
    Line 4: `\dfrac{8·7·6}{6} = 56`, badge and chime at line end.
17. **recap** (3 lines). Line 0: "first letter + gaps where it switches", mini strip. Line 1: four cards fold into one between a dashed T and a dashed H.
    Line 2: the porch-light row from the intro with "330 patterns"; SignOff from 60% into the line.
