# Builder brief: 2026-12-25-ann-more-books-than-ben

Question `amc_practice_amc10_counting_template:c5-094` (AMC 10, level 4).
Prompt: Seven different books are given to Ann, Ben and Cy so that each of them gets at least one book. In how many of these ways does Ann get more books than Ben? Choices A 707, B 777, C 903, D 1414, E 1806. **Answer 707 (A).**
Core trick: swap Ann's and Ben's piles; take out the ties, then halve what is left (1806 − 392 = 1414, half is 707).
Variant: six different books, same rules → **210**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below (run it from anywhere). Hook pattern: **trap-first** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Nearest older video: `2026-12-15-more-twos-than-ones` (base-3 digits, blanks allowed). It shares the swap idea, but here nobody may be left out, which adds the 1806 count, changes the cases and gives new traps. Use book piles here, not lock dials.

Title: "Seven Books, and Ann Must Beat Ben | AMC 10 Counting" (52). **Thumb hook: "Just Halve It?"** (Changed in review: SKILL §7, the thumb never rules out the trap.)
Pairs considered: (1) the chosen one; (2) "Ann Gets More Books: Think It's 903? | AMC 10 Counting" + "Just halve it?"; (3) "Why Half of 1806 Is Wrong Here | AMC 10 Counting" + "Watch the ties"; (4) "Trade the Piles, Halve the Work | AMC 10 Counting" + "Who has more?"; (5) "Three Kids, Seven Books: How Many Ways? | AMC 10 Counting" + "Ann > Ben".
(1) beat (2) because the title tells the puzzle in the problem's own words and leaves the halving trap for the thumbnail, so the two do different jobs.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: Ann purple `#7b61ff`, Ben blue `#3c83f6`, Cy amber `#f59f0a`. Green only for the answer, red only for traps.
- Books are upright spines, 44 × 150 px, numbered 1–7 in one neutral grey-green with white digits ≥ 30 px. They are DIFFERENT books, so the digit stays on its book when it moves. A shelf tray is a coloured rounded outline with the kid's name on it. Book digits are labels: never sum them or let one look like a count. Pile sizes go in a round badge above the tray.
- Case notation is always (Ann, Ben, Cy), with coloured digits and that header visible.
- **Never highlight 707 or choice A, and never write "= 707", before the end of `sol1-total[2]`.** The plain choice list is fine.
- **Never show 1806 as a count before `sol2-all[4]`, 392 before `sol2-ties[4]`, 1414 as a result before `sol2-half[0]`** (choice list excepted).
- In Solution 1 never show 7 × 56, or a subtotal of the four "Ben has one" cases. That subtotal is 392, by coincidence the same as the number of ties, and it would confuse.
- **Variant: never show 540 before `variant-a[0]`, 120 before `[2]`, 420 or 210 before `[3]`.** The 210 of the main problem (Solutions 1 and 2) must not be on screen during the variant.
- Maths ≥ 48 px, `\dfrac` for fractions, stage above y ≈ 860, rows end before x ≈ 1880, doubled backslashes in JS strings.

## Figure (shared component `Trays`)
Three trays, each 480 × 220, y from 330 to 550: Ann x 120–600, Ben x 720–1200, Cy x 1320–1800. Up to 7 spines fit in a tray (7 × 44 + 6 × 14 = 392 px), centred, sitting on the tray's bottom line. Loose books sit in a row at y = 640–790, centred on x = 960. In the solution scenes use a half-size version at the top left (x 80–900, y 110–300) and put the rows on the right or below.
A shown pile split is one example of its case. Label it "for example".

## Scenes
**intro** (≤ 8 s). Frame 0: full-size trays with the tie Ann {1, 4, 6}, Ben {2, 5, 7}, Cy {3}. Line 0: a red-tinted card "903?" above them gets a red strike at "wrong". Line 1: badges 3 and 3 over Ann and Ben pulse, "=" between them with the tag "tie".

**question**: the full question card is up from the scene's first frame, on the upper half, the choice row A–E under it.
- 0: sweep "Seven different books", then "at least one book". 1: sweep "Ann get more books than Ben". 2: light chips A, B, C. 3: light D, E. All neutral. 4 (name line): nothing new.

**asked**: full-size trays.
- 0: Ann {1, 2, 3}, Ben {4}, Cy {5, 6, 7}. Books 3 and 5 trade places between Ann and Cy: the badges stay 3, 1, 3, and the tag "a different way" appears.
- 1: goal strip "Ann > Ben". Then two small examples: (3, 1, 3) check mark, (2, 2, 3) red cross with "tie".

**try1** (pause): `<Countdown seconds={5}>`, question and choices visible.

**sol1-plan** (chapter): 
- 0: Ben's tray glows; case list on the right with the header "(Ann, Ben, Cy)", still empty.
- 1: order arrows 1 → Ben, 2 → Ann, 3 → Cy "gets the rest".
- 2: example (4, 3, 0): 4 + 3 = 7, Cy's tray empty and red, crossed out. Then two headings: "Ben has 1", "Ben has 2".

**sol1-one**: heading "Ben has 1: 7 ways, 6 books left". Table columns: case | Ann's choices | ways.
- 0: one book slides to Ben, 6 stay loose.
- 1: rows (2,1,4), (3,1,3), (4,1,2), (5,1,1) appear; (6,1,0) appears in grey and is crossed out.
- 2: "6 × 5 = 30", then two equal pairs "1, 2" and "2, 1" link together, "30 ÷ 2 = 15" in row 1.
- 3: "6 × 5 × 4 = 120", "one trio, 3 × 2 × 1 = 6 orders", "120 ÷ 6 = 20" in row 2.
- 4: 15 in row 3 (two books slide to Cy, the other four go to Ann), then 6 in row 4 (one book slides to Cy).
- 5: ways column fills on each number: 7 × 15 = 105, 7 × 20 = 140, 7 × 15 = 105, 7 × 6 = 42.

**sol1-two**: heading "Ben has 2".
- 0: "7 × 6 ÷ 2 = 21 pairs", 5 books loose. The "Ben has 1" table stays, small and dimmed, as a list of four totals.
- 1: rows (3,2,2) and (4,2,1); "5 × 4 ÷ 2 = 10" in the first (two books slide to Cy).
- 2: 5 in the second (one book slides to Cy).
- 3: 21 × 10 = 210, 21 × 5 = 105.

**sol1-total**: the six case cards in one row: (2,1,4) 105, (3,1,3) 140, (4,1,2) 105, (5,1,1) 42, (3,2,2) 210, (4,2,1) 105.
- 0: the three 105 cards slide together: "3 × 105 = 315".
- 1: "315 + 140 = 455", "455 + 42 = 497".
- 2: "497 + 210 = 707" → chip **707 · A**, light confetti, chime at the END of the line.

**sol2-swap** (chapter): full-size trays, the video's aha beat.
- 0: Ann {1, 2, 5, 6}, Ben {3, 7}, Cy {4}. On "trade" Ann's and Ben's whole piles arc past each other (Ann's over the top, Ben's under).
- 1: badges now 2 and 4, "Ann > Ben" flips to "Ben > Ann"; Cy's tray stays still with a small lock.
- 2: the piles trade back; then two columns "Ann ahead" and "Ben ahead" with three linked pairs: (4,2,1)–(2,4,1), (3,1,3)–(1,3,3), (5,1,1)–(1,5,1). Tag "same size".
- 3: (2,2,3): Ann {1, 5}, Ben {2, 6}, Cy {3, 4, 7}. They trade, and the badges stay 2 and 2. Tag "still a tie". (It is a different tie, since the books moved. Never write "the same way".)
- 4: plan strip, kept to the end of `sol2-half`: "all ways → − ties → ÷ 2". No numbers yet.

**sol2-all**: "all ways" in the strip glows.
- 0: seven books, each with three small coloured arrows; "3 × 3 × 3 × 3 × 3 × 3 × 3 = 3⁷ = 2187".
- 1: Ann's tray greys out, each book keeps two arrows.
- 2: "2⁷ = 128", then three cards "no Ann 128", "no Ben 128", "no Cy 128", "3 × 128 = 384".
- 3: all seven books in Ben's tray; the card "no Ann" and the card "no Cy" both light, tag "taken off twice".
- 4: three small icons "Ann has all 7", "Ben has all 7", "Cy has all 7" → "+ 3"; row "2187 − 384 + 3 = 1806"; 1806 drops into the strip.

**sol2-ties**: "− ties" glows. Table: case | Ann | Ben | ways.
- 0: (1,1,5): 7 × 6 = 42. 1: (2,2,3): "21 (from before)" × "5 × 4 ÷ 2 = 10" = 210.
- 2: (3,3,1): "7 × 6 × 5 ÷ 6 = 35", note "3 × 2 × 1 = 6 orders". 3: × 4 = 140.
- 4: (4,4,?) crossed out, "4 + 4 = 8 > 7"; "42 + 210 + 140 = 392" drops into the strip.

**sol2-half**: 
- 0: "1806 − 392 = 1414". 1: a 1414 bar splits into two equal halves, "Ann ahead" purple and "Ben ahead" blue, "1414 ÷ 2 = 707", check mark next to a small "Solution 1: 707", chime at the END of the line.
- 2: two tip cards: "short list → cases", "same rules for two people → trade".

**traps** (chapter): one card per choice, struck red after its line.
- 0, C: "1806 ÷ 2 = 903", tag "ties still inside".
- 1, B: "42 + 210 = 252", "(1806 − 252) ÷ 2 = 777", with a missing "3 and 3" tie row in dashed red.
- 2, same card: "140 ÷ 2 = 70" and "777 = 707 + 70".
- 3, D: "1806 − 392 = 1414", then two halves, "Ann ahead 707" and "Ben ahead 707".
- 4, E: "2187 − 384 + 3 = 1806", tag "no Ann > Ben rule".

**variant** (chapter): new card with six books (1–6) and three empty trays: "Six different books. Each kid gets at least one. In how many ways does Ann get more books than Ben?" "Six" is swept on line 0.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: the same strip "all ways → − ties → ÷ 2".
- 0: "3⁶ = 729", "3 × 2⁶ = 3 × 64 = 192", "729 − 192 + 3 = 540".
- 1: "(1,1,4): 6 × 5 = 30", "(2,2,2): 15 × 6 = 90" with the notes "6 × 5 ÷ 2 = 15" and "4 × 3 ÷ 2 = 6".
- 2: "(3,3,0)" crossed out with Cy's tray empty; "30 + 90 = 120".
- 3: "540 − 120 = 420", "420 ÷ 2 = 210" chip, chime at the END of the line.

**recap** (chapter): line 0: trays trade once more, "Ann ahead = Ben ahead". Line 1: "(all ways − ties) ÷ 2". Line 2: `SignOff`. Check that the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Just Halve It?" at 96 px, "Halve It?" in red. Figure, big: Ann's tray with 4 spines and Ben's with 2, names on the trays, a large ">" between them, Cy's tray small with 1 spine. No choice row, no 707, no 903, no 1806. Check at scale 0.25.
