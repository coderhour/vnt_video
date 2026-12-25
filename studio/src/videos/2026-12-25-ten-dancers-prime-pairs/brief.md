# Builder brief: 2026-12-25-ten-dancers-prime-pairs

Question `amc_practice_amc10_counting_template:c5-108` (AMC 10, level 4): The numbers 1 to 10 are split into 5 pairs so that the two numbers in each pair add up to a prime. In how many ways can this be done? (The order of the pairs does not matter.)
Choices A 12, B 18, C 20, D 24, **E 26** (correct_index 4). Answer **26** = 8 + 8 + 10. Variant (1 to 8, 4 pairs): **6** = 3 + 3.
Core trick: prime sums are odd, so match odds with evens; branch on the pickiest number (5 goes only with 2, 6, 8).
`verify.py` asserts every number (brute force over all pairings). `caption_digits: true` plus a `captions` map. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Put the chapter lines from tts.py in place of `CHAPTERS` in meta.json.
Hook pattern: **real-world setup** (ten numbered dancers), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Duplicate check: none. Nearest: `2026-12-14-card-pairs-odd-sums` (odd sums only, a different question), `2026-12-15-five-gaps-add-21` (differences), `2026-12-24-four-pairs-cant-touch` (numbers in a row, also "pickiest first").

## Packaging
Title: "Pair 1 to 10 So Every Sum Is Prime | AMC 10 Counting" (52). Thumb hook: **"24? Not Quite!"** ("24?" in red `#ef4343`).
Pairs considered: (1) chosen; (2) "10 Dancers, 5 Prime Pairs | AMC 10 Counting" / "24? Not Quite!" (dancers are not in the question); (3) "Who Can Dance With 5? | AMC 10 Counting" / "The Picky One"
(gives away the first step); (4) "Every Pair Must Be Prime | AMC 10 Counting" / "Think It's 18?" (a pair is not prime, its sum is); (5) "5 Pairs, 5 Prime Sums | AMC 10 Counting" / "How Many Ways?" (dry).
(1) beat (2): it states the whole puzzle in 34 characters, in the words a kid would search.

## Global rules
- Never show 26 as an answer before `sol1-total` (only exception: the choices in `question` / `try1`). Never show "10 ways" for case 3 before the last line of `sol1-case8`, or the variant's 6 before the last line of `variant-answer`.
- No grid, no odd/even colours and no hint which pairs are good before `sol1-parity` L3 (exception: 2 and 3 in `asked`). Until then all dancers are neutral grey.
- Colours from `sol1-parity` L3 on: odd dancers green `#0cc281`, even dancers purple `#7b61ff`; bad boxes = grey fill with a red `#ef4343` cross; picked box = solid yellow fill, dark text.
- Case counts always carry the word "ways", so they never look like dancers or sums. Dancers = round discs with a number (a tiny pair of shoes is enough character).
- Never draw a finished dance that uses a crossed box or one column twice. When twins swap, cross-fade between the two finished positions; no sliding through bad boxes.
- Maths ≥ 48 px, stage above y = 860. Line numbers below are 1-based (`at()` is 0-based).

## Reused figure: the grid (left)
Boxes 112×112, column centres x = 320 + 120·c for evens 2, 4, 6, 8, 10; row centres y = 290 + 120·r for odds 1, 3, 5, 7, 9 (y = 290, 410, 530, 650, 770). Column discs at y = 170, row discs at x = 190.
Each box shows its sum. Crossed (7): 1+8, 3+6, 5+4, 7+2 (sum 9) and 5+10, 7+8, 9+6 (sum 15). Open: row 1: 2, 4, 6, 10 · row 3: 2, 4, 8, 10 · row 5: 2, 6, 8 · row 7: 4, 6, 10 · row 9: 2, 4, 8, 10.
Right panel for text and case rows: x = 1000..1860. When a dancer is taken, dim the rest of its row and column.

## Scenes
**intro** (from frame 0): ten grey discs 1–10 standing on a dance floor, two rows of five (1–5 above, 6–10 below; columns are NOT partners, no links). L2: a pair of blank "?" discs joins hands, tag "? + ? = prime".

**question**: L1–L2 full question text (48 px) above the ten discs. L3: the choices row, A 12 … E 26, each lights up as spoken.

**asked**: L1 no change. L2: discs 2 and 3 link, `2 + 3 = 5`, green check, "prime". L3: the pair leaves; five empty couple frames in a row under the label "1 way = 5 pairs, everybody dancing"; blank discs, no digits.

**try1**: question + choices + `<Countdown seconds={5}>`.

**sol1-parity** (chapter): L1 `1 + 2 = 3`, tag "smallest sum". L2 prime strip 2, 3, 5, 7, 11, 13, 17, 19: 2 fades with the tag "even, too small", the rest tagged "odd".
L3: `odd + odd = even` ✗, `even + even = even` ✗, then `odd + even = odd` ✓; the discs take their colours and part into two lines.

**sol1-grid**: L1 row and column discs land, empty boxes draw. L2 sums fill in along diagonals; right panel lists 3, 5, 7, 9, 11, 13, 15, 17, 19 with `9 = 3 × 3` and `15 = 3 × 5` in red.
L3 the four 9s get crosses, then the three 15s. No count of open boxes on screen (18 is saved for the traps).
L4 rule card "one box in every row, no column twice"; demo highlight of one full dance, no count: 1–4, 3–2, 5–8, 7–6, 9–10. Clear it afterwards.

**sol1-plan**: L1 rows 5 and 7 glow, tag "3 open" on both, then only row 5 stays. L2 rows 3 and 9 outlined together, matching columns 2, 4, 8, 10 ticked in both, label "twins" (stays for all of Solution 1).

**sol1-case2** (panel title "Case 1: 5 with 2"): L1 box 5–2 picked; remaining columns 4, 6, 8, 10; boxes 7–4, 7–10, 7–6 pulse; three panel rows "7 with 4", "7 with 10", "7 with 6".
L2 pick 7–4; column 6: crosses at 3 and 9 flash, pick 1–6. L3 twins: 3–8, 9–10 ⇄ 3–10, 9–8; row 1 gets "2 ways". L4 7–10, 1–6, twins on 4 and 8, "2 ways".
L5 7–6; cross at 1–8 flashes; 1–4 (twins 8, 10) then 1–10 (twins 4, 8); `2 × 2 = 4 ways`. L6 `2 + 2 + 4 = 8 ways`.

**sol1-case6** ("Case 2: 5 with 6"): L1 box 5–6 picked, 7–4 and 7–10 pulse. L2 show 7–4 first: evens left 2, 8, 10; 1 crosses out 8, `2 choices` (2 or 10). Small note for 7–10: evens left 2, 4, 8; 1 takes 2 or 4.
L3 twins swap, `2 × 2 = 4 ways` for 7–4 and the same for 7–10, then `4 + 4 = 8 ways`.

**sol1-case8** ("Case 3: 5 with 8"): L1 box 5–8 picked, 7–4 and 7–10 pulse. L2 column 6 crosses at 3 and 9 flash, 1–6 picked, twins swap (on 2 and 10 when 7–4; on 2 and 4 when 7–10): `2 + 2 = 4 ways`.
L3 7–6: the 3 × 3 block rows 1, 3, 9 × columns 2, 4, 10 glows, all nine boxes open. L4 `3 × 2 × 1 = 6 ways`, then `4 + 6 = 10 ways`.

**sol1-total**: three case cards "5 with 2: 8", "5 with 6: 8", "5 with 8: 10"; `8 + 8 + 10 = 26`, Answer badge "26 (E)", chime at the END of the line.

**sol2-columns** (chapter): clean grid (no twins label, no picks). L1 the column discs hop. L2 column 6 glows (crosses at 3, 9), then column 8 (crosses at 1, 7). L3 column 2 (cross at 7), then columns 4 and 10 (cross at 5), tag "last".
Panel table "refuses": 6: 3, 9 · 8: 1, 7 · 2: 7 · 4: 5 · 10: 5.

**sol2-count**: three panel blocks, one per case. L1 5–2; column 6 open at 1, 7 (`2`), column 8 open at 3, 9 (`2`). L2 pick 6–1, 8–3; 4 and 10 swap on rows 7 and 9 (`2`); `2 × 2 × 2 = 8`.
L3 5–6; column 8 open at 3, 9 (`2`), pick 8–3; rows left 1, 7, 9, column 2 crossed at 7. L4 column 2 open at 1, 9 (`2`), pick 2–1; 4 and 10 swap on 7 and 9 (`2`); `2 × 2 × 2 = 8`.
L5 5–8; pick 6–7; 3 × 3 block open, `3 × 2 × 1 = 6 ways`. L6 pick 6–1; column 2 open at 3, 9 (`2`), 4 and 10 swap (`2`); `2 × 2 = 4 ways`; `6 + 4 = 10`.

**sol2-total**: L1 `8 + 8 + 10 = 26`, green check. L2 two tags: "Grid + twins: when two rows match" / "Pickiest first: when both sides are picky".

**traps** (chapter): one card per line. L1 D: `8 + 8 + 8 = 24`, the third 8 has a red "guess" tag, real value 10 beside it. L2 C: `26 − 6 = 20`, the picks 5–8 and 7–6 with "6 ways" crossed as "missed".
L3 B: the grid, open boxes counted per row `4 + 4 + 3 + 3 + 4 = 18`, tag "good pairs, not full dances". L4 A: twins 3 and 9 with columns 2, 4, 8, 10, `4 × 3 = 12`; then rows 1, 5, 7 pulse as "still to place".

**variant** (chapter): discs 1–8, neutral; L1 the variant text in full, L2 "How many ways?". **try2**: same card + `<Countdown seconds={5}>`.

**variant-answer**: 4 × 4 grid, same style, columns x = 320 + 120·c for 2, 4, 6, 8, rows y = 290 + 120·r for 1, 3, 5, 7. Crossed: 1+8, 3+6, 5+4, 7+2, 7+8.
L1 row 7 (open at 4, 6) and column 8 (open at 3, 5) glow, then row 7 stays. L2 7–4, 1–2, 3–8, 5–6, "1 way". L3 7–4, 1–6; 3 and 5 swap 2 and 8, "2 ways"; `1 + 2 = 3`.
L4 7–6, 1–2, 5–8, 3–4, "1 way". L5 7–6, 1–4; 3 and 5 swap 2 and 8, "2 ways"; `1 + 2 = 3`. L6 `3 + 3 = 6 ways`, answer pill, chime at the END of the line.

**recap** (chapter): L1 green and purple discs in two lines, `odd + even = odd`. L2 disc 5 steps out first with three arrows to 2, 6, 8. L3 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "24? Not Quite!" at 96 px, "24?" in red. Figure: ten big numbered discs in two loose rows (1–5 above, 6–10 below), all one neutral colour, with 2 and 3 joined by a green link tagged "= 5" and
1 and 8 joined by a red broken link tagged "= 9". No grid, no odd/even colours, no 26, no choices row.
