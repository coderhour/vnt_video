# Build brief: 2026-12-28-twelve-letters-ht-three-times

Question `amc_practice_amc10_mock_test_template:c2-105` (AMC 10, level 4). Answer **D = 1716** (index 3). Variant: 8 letters, TH exactly 2 times -> **126**.
Parent: `2026-12-24-heads-to-tails-thrice` (10 coin flips, 330). Same scenes, tiles, switch bars and porch lamp.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed within a scene (L0 = first line). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each
reveal line. `\dfrac` everywhere. The bank has no figure.

Prompt (verbatim): "A string of \(12\) letters is made, each letter H or T. In how many such strings does the pair HT (an H with a T right after it) appear exactly \(3\) times?"
Choices: A \(330\), B \(462\), C \(924\), D \(1716\), E \(3432\).

## What differs from the parent
- 12 letters, 11 gaps (padded: 14 letters, 13 gaps). Parent: 10, 9, 12, 11. Tiles must shrink: use the coordinates below.
- No coin here: say and write "letters", "string", H and T. Never "heads", "tails", "flip" or "coin".
- Cases are 462, 462, 462, 330 (parent 126, 84, 84, 36). **330 was the parent's answer; here it is choice A, a trap**, and also the T...H case.
- D stays the right letter, but the value is 1716. Choices A, B, C and E all have new stories.
- Variant: 8 letters (parent 7), 10 padded letters, 9 gaps, 126 (parent 56).
- `sol1-cases` has 8 lines (parent 6), `sol2-count` 5 (parent 4), `traps` 5 (parent 7). Re-map every `at(scene, i)` there.

## Coordinates
- **Strip**: 12 tiles 108 px wide, pitch 124. Tile i centre x = 154 + 124 i (278 ... 1642). H = yellow, dark letter; T = slate, white letter; letters >= 64 px.
- **Gap** i (between tiles i and i + 1) centre x = 216 + 124 i, i = 1 ... 11 (340 ... 1580).
- **Padded strip**: real tiles DO NOT move. Extra T centre x = 154, extra H centre x = 1766, dashed outlines.
  Padded gap j centre x = 92 + 124 j, j = 1 ... 13 (216 ... 1704). Real gap i = padded gap i + 1.
- **Switch bar**: vertical, taller than the tiles, label above at 48 px (keep each label under 100 px wide). HT green `#0cc281`, TH purple `#7b61ff`.
- **Variant strip** `THTTTHHT`: 8 tiles, pitch 136, tile i centre x = 348 + 136 i (484 ... 1436); extra H x = 348, extra T x = 1572; padded gap j x = 280 + 136 j, j = 1 ... 9.

Strips (gaps where the letter changes, all asserted in verify.py):
| use | string | switches at gaps | left out |
|---|---|---|---|
| example and case H...T | `HHTHTTTHHHTT` | 2 HT, 3 TH, 4 HT, 7 TH, 10 HT | 1, 5, 6, 8, 9, 11 |
| case T...T | `THHTHTTTHHTT` | 1 TH, 3 HT, 4 TH, 5 HT, 8 TH, 10 HT | 2, 6, 7, 9, 11 |
| case H...H | `HTTHHTHHTTHH` | 1 HT, 3 TH, 5 HT, 6 TH, 8 HT, 10 TH | 2, 4, 7, 9, 11 |
| case T...H | `THTTHHTHTTHH` | 1 TH, 2 HT, 4 TH, 6 HT, 7 TH, 8 HT, 10 TH | 3, 5, 9, 11 |
| padded `T HHTHTTTHHHTT H` | padded gaps | 1 TH, 3 HT, 4 TH, 5 HT, 8 TH, 11 HT, 13 TH | 2, 6, 7, 9, 10, 12 |
| variant `H THTTTHHT T` | padded gaps | 1 HT, 2 TH, 3 HT, 6 TH, 8 HT | 4, 5, 7, 9 |

## Not on screen too early
- 1716 only as an unmarked choice (question, try1) until sol1-total L1; badge and chime at the end of that line.
- No switches, bars, cases or extra letters before sol1-switch. `asked` outlines HT pairs only.
- 462 (first case) not before sol1-cases L2, 330 as a case not before L7. Choice stories only in traps.
- No extra T or H tile before sol2-pad L1. "Always 7 switches" not before sol2-seven L2. In sol2-count the `= 1716` waits for L2.
- Variant's extra letters and "5" only inside variant-answer; 126 not before L4.
- Never show a string with the wrong number of HT as if it counted.

## Scenes
- **intro**: twelve small night panels from frame 0, one porch lamp each, on/off = `HHTHTTTHHHTT`. L0 ends labelled "night 1", "night 12". L1 pulse the on -> off steps (nights 2-3, 4-5, 10-11), then the question card and all five choices enter (before frame 240).
- **question**: L0 each lamp flips to its tile (on -> H, off -> T) and the full question card comes in. L1 highlight "12 letters". L2 highlight "HT ... exactly 3 times". L3, L4 each choice turns purple as it is read.
- **asked**: L1 example strip, green outlines on tiles 2-3, 4-5, 10-11 with counter 1, 2, 3. L2 chips "HT" with a tick and "TH: different pair"; tiles 3-4 get a grey outline.
- **try1**: pause, question, choices and the example strip visible.
- **sol1-switch**: L0 grey bars drop into gaps 2, 3, 4, 7, 10. L1 bars take colour and labels. L2 a small lamp goes off, on, off. L3 a ball hops bar to bar: HT, TH, HT, TH, HT. L4 chips "3 HT", "2 TH", then "at least 5 switches".
- **sol1-ends**: L0 chain `HT TH HT TH HT` with a dashed empty slot at each end. L1 left slot fills with TH, tag "starts with T". L2 left empties, right fills with TH, tag "ends with H".
- **sol1-gaps**: L0 twelve blank tiles, gap markers count 1 ... 11; the first H appears, bars drop into 2, 3, 4, 7, 10, letters fill left to right, changing at each bar. L1 empty case table (ends, switches, strings), rows H...T, T...T, H...H, T...H.
- **sol1-cases**: strip swaps to the current case's string, end tiles ringed.
  L0 case H...T, 5 bars, "pick 5 of 11". L1 `11·10·9·8·7`, tag "5 gaps, in order". L2 `\dfrac{11·10·9·8·7}{120} = 462`, side note `5·4·3·2·1 = 120 orders`; row H...T done.
  L3 case T...T, 6 bars, five hollow rings on the left-out gaps. L4 "leave out 5 = pick 5", `462`; row done. L5 case H...H, 6 bars, five rings, `462`; row done.
  L6 case T...H, 7 bars, four rings. L7 `\dfrac{11·10·9·8}{24} = 330`, side note `4·3·2·1 = 24 orders`; row done.
- **sol1-total**: L0 `462 + 462 + 462 + 330` lifts out of the table. L1 `= 1716`, green badge "D 1716".
- **sol2-pad**: L0 the table shrinks aside, ends column pulsing. L1 example strip; dashed T slides in at the front, dashed H at the end, on the words. L2 front chips "TT", "TH", end chips "TH", "HH", each tagged "not HT"; then "new HT: 0".
- **sol2-seven**: L0 bars at padded gaps 1 and 13 light up purple. L1 the rest light up; bracket `TH HT TH HT TH HT TH`, chips "3 HT", "4 TH". L2 `3 + 4 = 7 switches`; the four table rows merge into one card.
- **sol2-count**: L0 markers count 1 ... 13 under the 14 tiles; "pick 7" and "leave out 6" (rings at padded gaps 2, 6, 7, 9, 10, 12). L1 `\dfrac{13·12·11·10·9·8}{720}`, side note `6·5·4·3·2·1 = 720 orders`. L2 `= 1716`, chime.
  L3 tiles go blank except the extra T, letters refill, changing at each bar; the dashed tiles fade out. L4 pill "messy ends? -> add extra letters".
- **traps**: one red card at a time, parked in a grid. L0 A 330, table row T...H lit. L1 B 462, row H...T lit only. L2 C 924, tag "never ends with H", rows H...T and T...T lit, then `462 + 462 = 924`; rows H...H and T...H flash as missing.
  L3 E 3432, `\dbinom{14}{7} = 3432` as "7 gaps out of 14". L4 14 tiles with 13 gap markers counted, "13 gaps, not 14"; `2 × 1716 = 3432`.
- **variant**: L0 eight blank tiles. L1 card "8 letters, each H or T. TH exactly 2 times. How many strings?", TH emphasised (not HT).
- **try2**: pause, variant card visible, no extra slots shown.
- **variant-answer**: L0 extra H and T slide in, tag "new TH: 0". L1 bars 1 and 8 light up green (the last switch is at gap 8, not at the end gap 9: the string already ends in T). L2 the other bars; `2 + 3 = 5 switches`. L3 nine gap markers, "pick 5 = leave out 4" (rings at 4, 5, 7, 9). L4 `\dfrac{9·8·7·6}{24} = 126`, side note "24 orders", badge.
- **recap**: L0 "first letter + gaps where it switches", mini strip. L1 four cards fold into one between a dashed T and a dashed H. L2 the lamp row with "1716 patterns", then `<SignOff text="Now go try the variant again without me!" />` from about 55% into the line.

## Traps in one line each
A 330: only T...H strings, C(11,7) · B 462: only H...T strings, C(11,5) · C 924: strings that end with T, C(12,6) = 462 + 462 · E 3432: C(14,7), 14 gaps instead of 13, exactly double.

## Thumb
Title: "12 Letters, H or T: HT Exactly 3 Times? | AMC 10 Counting". Chip "AMC 10 Practice", hook **"How Many Patterns?"** ("Patterns?" red).
Figure: tiles `H H T H T T / T H H H T T` in two rows of six (the break falls between two T tiles, so it cuts no HT), HT tiles joined by a green outline. No 1716, no switch bars, no extra T or H, no choices.
Title + hook pairs considered: this one; "Only H and T: HT 3 Times in 12 Letters" + "Can You Count Them?"; "A Porch Light Goes Off 3 Times in 12 Nights" + "Every Pattern?";
"HT Three Times: Four Cases or One?" + "Fix the Ends" (leaks the method); "12 Letters, HT 3 Times" + "Is It 924?" (names a trap). The first wins: it states the whole puzzle and leaks nothing.

## Build notes
- Built from the parent scenes; reveals keyed to words.json via wf/lineEnd (parts.tsx). Table headers/markers raised to 48 px; traps table sits at x=860 beside the card. Thumb: hook "How Many / Patterns?", no "?" badge.
