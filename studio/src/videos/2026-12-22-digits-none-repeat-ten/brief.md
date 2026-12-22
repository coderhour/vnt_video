# Builder brief: 2026-12-22-digits-none-repeat-ten

Question `amc_practice_amc10_mixed_template:c1-413` (AMC 10, level 4, counting / digits, no figure).
"How many positive integers less than 10,000 have all digits different and digits that add up to 10?"
Choices A 96, B 120, C 136, D 144, E 168. Answer **144 (D)**. `verify.py` (brute force + every number below) passes.
60 narration lines. Hook pattern: real-world setup (raffle tickets). Sign-off: "Happy solving!".

## Global rules
- Never show 144 (or "D" highlighted) before sol1-total line 1 ("That's one hundred forty-four"). The choice row in `question`
  is neutral. No running total readout that passes 144 early.
- Never show 98 before variant-answer line 4 (last line).
- Visual language: digits as rounded square **tiles** (Nunito, >= 64 px). Zero tile is always a distinct colour
  (secondary purple #7b61ff outline) so "the zero" is trackable everywhere. Nonzero tiles primary green #0cc281.
- Numbers built from tiles: tiles slide into **slots** (underlined boxes). A leading-zero slot = red #ef4343 cross.
- Sets on screen in curly braces via KaTeX: `\{1,9\}`. Multiplication counts as KaTeX rows, e.g. `3\times2\times1=6`.
- Keep the stage above y = 860 (captions). KaTeX >= 48 px.
- Spoken forms: "Choice A, ninety-six" etc. Every number spoken is on screen at that moment.

## Scenes (L0 = first line of the scene, 0-indexed like `at(scene, i, t)`)
**intro** (chapter "The question")
- Frame 0: three raffle tickets (simple ticket shapes) labelled 208, 505, 1027, no checks yet; under them `1 \text{ to } 9{,}999` big (L0).
- L1: rule pill "all digits different" + "digits add to 10".

**question**
- L0-L1: full question card (the prompt verbatim) up by ~8 s; highlight "less than 10,000", "all digits different", "add up to 10" (Mark sweep) as said.
- L2-L3: Choices row A 96, B 120, C 136, D 144, E 168 (neutral, appear as read: A-C on L2, D-E on L3).
- L4 name line.

**asked**
- L0: four length slots: `_`, `_ _`, `_ _ _`, `_ _ _ _` labelled 1, 2, 3, 4 digits.
- L1: ticket 208 gets a green check (2+0+8 = 10, all different); 505 gets a red cross, the two 5 tiles glow red ("repeats").
- L2: sum bar "= 10" emphasised.

**try1** pause card `hold 5`, `<Countdown seconds={5}>`, question still visible.

**sol1-plan** (chapter "Solution 1: count by length")
- L0: a 4-column table header: 1 digit | 2 digits | 3 digits | 4 digits (stays for all of Solution 1; each column fills with its count).
- L1: "1 digit" column: big 9 tile with "max 9 < 10" -> column shows **0**.

**sol1-two**
- L0: the 4 pairs as tile pairs: {1,9} {2,8} {3,7} {4,6} appear one by one as spoken.
- L1: {5,5} tile pair appears, both 5s red, struck out.
- L2: pair {1,9} flips into 19 and 91 (two slot rows). `4 \times 2 = 8`. "2 digits" column -> **8**.

**sol1-three**
- L0: sub-header "no zero" (green). L1: the 4 triples {1,2,7} {1,3,6} {1,4,5} {2,3,5} appear as spoken; under each a sum check small "=10".
- L2: three slots fill: "3 choices, 2 choices, 1 choice" labels under the slots; `3\times2\times1=6`.
- L3: `4 \times 6 = 24`.

**sol1-zero**
- L0: sub-header "with a zero" (purple). The 4 pairs from sol1-two reappear with a purple 0 tile added: {0,1,9} {0,2,8} {0,3,7} {0,4,6}.
- L1: three slots; the 0 tile tries the FIRST slot -> red cross, bounces out. Label under slot 1: "2 choices" (1 or 9).
- L2: slot 2 "2 choices", slot 3 "1 choice": `2\times2\times1=4`.
- L3: the four numbers 109, 190, 901, 910 appear as spoken (zero tile purple inside each).
- L4: `4\times4=16`, then `24+16=40`; "3 digits" column -> **40**.

**sol1-four**
- L0: tiles 1 2 3 4 with `1+2+3+4=10`; small note "smallest four digits".
- L1: `4\times3\times2\times1=24`.
- L2: "with a zero": the 4 triples get a purple 0: {0,1,2,7} {0,1,3,6} {0,1,4,5} {0,2,3,5}; example 0,1,2,7 bigger.
- L3: four slots: slot 1 "3 choices" (0 bounces out red, as before), then "3", "2", "1".
- L4: `3\times3\times2\times1=18`, `4\times18=72`.
- L5: `24+72=96`; "4 digits" column -> **96**.

**sol1-total**
- L0: table row `0 + 8 + 40 + 96` (the 0 column greyed; voice says "eight plus forty plus ninety-six").
- L1: `= 144` reveal + choice D highlighted green (chime at END of line). This is the one strong motion beat.

**sol2-idea** (chapter "Solution 2: zero as a blank")
- L0: two columns side by side: no-zero set {1,9} -> zero set {0,1,9} (arrow "+0").
- L1: tiles 1, 9 and a purple 0 drop into a 3-slot frame.
- L2: all 6 orders listed as 3-tile rows: 019, 091, 109, 190, 901, 910; `3\times2\times1=6`.
- L3: in 019 the leading 0 tile fades to a dashed blank -> reads 19 (same for 091 -> 91).
- L4: group the 6 rows: the 2 leading-zero rows labelled "2-digit" (19, 91), the other 4 labelled "3-digit".

**sol2-count**
- L0: `4 \text{ pairs} \times 6 = 24` (subtitle: 8 two-digit + 16 three-digit, matching Solution 1 columns faintly).
- L1: triple {1,2,7} + 0 -> 4 slots; `4\times3\times2\times1=24`.
- L2: `4 \times 24 = 96`.
- L3: {1,2,3,4} + 0 -> five slots drawn, the 5th slot red "too long"; keep `24`.
- L4: `24 + 96 + 24 = 144` (already revealed, fine), green check "same answer".
- L5: tip card: "zero allowed, but can't go first -> add 0 as a blank".

**traps** (chapter "Common traps"): one red trap card per line, each with its sum:
- L0 A 96: only the 4-digit column (96) lit, the 8 and 40 columns greyed and struck.
- L1 B 120: `8+40+72 = 120` (the {1,2,3,4} 24 missing, shown struck).
- L2 C 136: `40+96 = 136` (the 8 two-digit missing, struck).
- L3 E 168: four slots with purple 0 allowed in front (red warning) -> `4\times24=96` instead of `4\times18=72`.
- L4: `8+40+24+96 = 168`, and `96-72=24` "too many". Spoken "twenty-four, not eighteen" = per-set counts 24 vs 18 on screen.

**variant** (chapter "Your turn: digits that add to nine")
- L0-L1: variant card: "positive integers < 10,000, all digits different, digits add to 9". Pause card `try2` hold 5, `<Countdown seconds={5}>`.

**variant-answer**
- L0: {9} + 0 -> orders 09 (0 fades -> 9) and 90; `2`.
- L1: pairs {1,8} {2,7} {3,6} {4,5}; `4\times6=24`.
- L2: triples {1,2,6} {1,3,5} {2,3,4}; `3\times24=72`.
- L3: `1+2+3+4=10 > 9` -> "no four-digit no-zero set".
- L4: `2+24+72 = 98` reveal, chime at end of line.

**recap** (chapter "Recap")
- L0: key-idea card: "List digit sets -> count orders -> zero can't lead".
- L1: small 019 -> 19 animation (leading zero vanishes).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Can 0 Go First?"** with "0" in purple and "First?" in red.
- Figure: four big slots; tiles 1, 2, 7 sit in slots 2-4, a big purple 0 tile hovers over slot 1 with a red "?".
  Small `0+1+2+7=10` under it is OK (not the answer). No 144, no choices.
- Title/thumb pairs considered: (1) "Digits Add to 10, None Repeat: How Many?" / "Can 0 Go First?" (chosen),
  (2) "Is It 168? Different Digits Adding to 10" / "Zero Trap!", (3) "All Different Digits, Sum 10" / "Count Them All?",
  (4) "Raffle Tickets Under 10,000" / "Lucky Digits?", (5) "The Zero Shortcut for Digit Sums" / "No Repeats?".
  (1) won: the title says the exact rule a parent would search, and the thumb adds the twist (zero) without repeating a word; (2) leads with a trap value as an invented claim.
