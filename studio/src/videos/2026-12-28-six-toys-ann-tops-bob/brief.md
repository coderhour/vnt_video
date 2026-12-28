# Builder brief: 2026-12-28-six-toys-ann-tops-bob

Question `amc_practice_amc10_mock_test_template:c4-136` (AMC 10, level 4). The bank has no figure.
Prompt (verbatim, for the question card): "Six different toys are given to three children, Ann, Bob and Cy, so that each child gets at least one toy. In how many ways can this be done so that Ann gets more toys than Bob?"
Choices: A 210, B 225, C 270, D 294, E 420. **Answer 210 (A, index 0).** Variant (five different toys, same rules): **50**.
Core trick: swap Ann's and Bob's piles; take out the ties, then halve what is left (540 − 120 = 420, half is 210).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Parent: `2026-12-25-ann-more-books-than-ben`. Copy its `Composition.tsx` scene structure (same scene ids) and change what is listed here.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`. Replace `CHAPTERS` in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Six Toys: How Often Does Ann Beat Bob? | AMC 10 Counting" (56). **Thumb hook: "Who Gets More?"**

## What differs from the parent (leftover check)
- Six TOYS, not seven books. **Bob**, not Ben. No "Ben", "book" or spine drawing anywhere, no toy 7 in any scene.
- Answer 210 (parent 707). 210 was the parent's VARIANT answer; here it is the main answer. The new variant is five toys → 50.
- Solution 1 has 4 cases, not 6: three with Bob 1, one with Bob 2. The parent's "Bob has 2, Ann has 4" row does not exist.
- Ties: only 1–1 and 2–2. 3–3 leaves Cy with nothing. The parent's "4 + 4 = 8 > 7" row does not exist.
- Letters: B = 225 misses the **1 and 1** ties (parent's B missed 3 and 3). C = 270 is the plain half. **D = 294 is a new trap** (empty hands allowed). E = 420 forgets to halve (that was D in the parent).

Line refs are `scene[line]`, 0-based. 1920×1080.

## Global rules
- Colours: Ann purple `#7b61ff`, Bob blue `#3c83f6`, Cy amber `#f59f0a`. Green only for the answer, red only for traps.
- Toys: six simple, clearly different shapes in one neutral grey-green (1 car, 2 ball, 3 kite, 4 boat, 5 drum, 6 robot), about 90 × 90 px, each with its white number ≥ 30 px. A toy keeps its shape and number when it moves. Numbers are labels: never sum them. Pile sizes go in a round badge above the tray.
- Case notation is always (Ann, Bob, Cy), with coloured digits and that header visible.
- Badge "AMC 10-style · Level 4". Both pauses `<Countdown seconds={5}>` with the question card visible. Chime at the END of each reveal line.
- Maths ≥ 48 px, `\dfrac` for fractions, stage above y ≈ 860, rows end before x ≈ 1880, doubled backslashes in JS strings.

## Not on screen too early (the plain choice list is fine)
- Never highlight 210 or choice A, and never write "= 210", before the end of `sol1-total[1]`.
- 540 not before `sol2-all[4]`; 120 not before `sol2-ties[2]`; 420 as a result not before `sol2-half[0]`.
- 141 not before `traps[5]`; 588 not before `traps[6]`.
- Variant: 150 not before `variant-a[0]`; the tie total 50 not before `[2]`; 100 and the answer 50 not before `[3]`. The main problem's 210 must not be on screen during the variant.

## Figure (shared component `Trays`)
Three trays, each 480 × 220, y 330 to 550: Ann x 120–600, Bob x 720–1200, Cy x 1320–1800, name on each. Up to 4 toys sit in one row (4 × 90 + 3 × 14 = 402 px); 5 or 6 toys use two rows of up to 3 (3 × 90 + 2 × 14 = 298 px wide, 2 × 90 + 14 = 194 px high). Loose toys sit in one row at y 640–730, centred on x = 960 (6 × 90 + 5 × 24 = 660 px, x 630–1290). In solution scenes use a half-size version at the top left (x 80–900, y 110–300), with the rows on the right or below. A shown split is one example of its case: label it "for example".

## Scenes
**intro** (≤ 8 s). Frame 0: full-size trays with the tie Ann {1, 5}, Bob {2, 6}, Cy {3, 4}. 0: red-tinted card "270?" gets a red strike at "wrong". 1: badges 2 and 2 over Ann and Bob pulse, "=" between them, tag "tie".

**question**: the full question card is up from the scene's first frame, choice row A–E under it.
- 0: sweep "Six different toys", then "at least one toy". 1: sweep "Ann gets more toys than Bob". 2: light chips A, B, C. 3: D, E. All neutral. 4 (name line): nothing new.

**asked**: full-size trays.
- 0: Ann {1, 2, 3}, Bob {4}, Cy {5, 6}. Toys 3 and 5 trade places between Ann and Cy: badges stay 3, 1, 2, tag "a different way".
- 1: goal strip "Ann > Bob", then two examples: (3, 1, 2) check mark, (2, 2, 2) red cross "tie".

**try1** (pause): question and choices visible.

**sol1-plan** (chapter):
- 0: Bob's tray glows; empty case list on the right with the header "(Ann, Bob, Cy)".
- 1: order arrows 1 → Bob, 2 → Ann, 3 → Cy "gets the rest".
- 2: "3 + 4 = 7", with 7 > 6 crossed in red. Then two headings "Bob has 1", "Bob has 2".

**sol1-one**: heading "Bob has 1: 6 ways, 5 toys left". Table: case | Ann's choices | ways.
- 0: one toy slides to Bob, 5 stay loose.
- 1: rows (2,1,3), (3,1,2), (4,1,1) appear; (5,1,0) appears grey and is crossed out.
- 2: "5 × 4 = 20", two equal pairs "1, 2" and "2, 1" link, "20 ÷ 2 = 10" in row 1.
- 3: 10 in row 2 (two toys slide to Cy, the other three to Ann), then 5 in row 3 (one toy to Cy).
- 4: ways column fills on each number: 6 × 10 = 60, 6 × 10 = 60, 6 × 5 = 30.

**sol1-two**: heading "Bob has 2". The "Bob has 1" table stays, small and dimmed.
- 0: "6 × 5 ÷ 2 = 15 pairs", 4 toys loose.
- 1: row (3,2,1); (4,2,0) appears grey and is crossed out.
- 2: one toy slides to Cy, "4 ways", then "15 × 4 = 60".

**sol1-total**: four case cards in a row: (2,1,3) 60, (3,1,2) 60, (4,1,1) 30, (3,2,1) 60.
- 0: the three 60 cards slide together, "3 × 60 = 180".
- 1: "180 + 30 = 210" → chip **210 · A**, light confetti, chime.

**sol2-swap** (chapter): full-size trays, the aha beat.
- 0: Ann {1, 2, 5, 6}, Bob {3}, Cy {4}. On "trade" the whole piles arc past each other (Ann's over, Bob's under).
- 1: badges now 1 and 4, "Ann > Bob" flips to "Bob > Ann"; Cy's tray stays still with a small lock.
- 2: piles trade back; columns "Ann ahead" and "Bob ahead" with linked pairs (4,1,1)–(1,4,1), (3,2,1)–(2,3,1), (3,1,2)–(1,3,2), (2,1,3)–(1,2,3). Tag "same number of ways".
- 3: (2,2,2): Ann {1, 5}, Bob {2, 6}, Cy {3, 4}. They trade, badges stay 2 and 2, tag "still a tie". (Never write "the same way": the toys moved.)
- 4: plan strip, kept to the end of `sol2-half`: "all ways → − ties → ÷ 2". No numbers yet.

**sol2-all**: "all ways" glows.
- 0: six toys, each with three small coloured arrows; "3 × 3 × 3 × 3 × 3 × 3 = 3⁶ = 729".
- 1: Ann's tray greys out, each toy keeps two arrows.
- 2: "2⁶ = 64", three cards "no Ann 64", "no Bob 64", "no Cy 64", "3 × 64 = 192".
- 3: all six toys in Bob's tray; the cards "no Ann" and "no Cy" both light, tag "taken off twice".
- 4: icons "Ann has all 6", "Bob has all 6", "Cy has all 6" → "+ 3"; "729 − 192 + 3 = 540" drops into the strip.

**sol2-ties**: "− ties" glows. Table: case | Ann | Bob | ways.
- 0: (1,1,4): 6 × 5 = 30.
- 1: (2,2,2): "15 (from before)" × "4 × 3 ÷ 2 = 6" = 90.
- 2: (3,3,0) crossed out, Cy's tray empty; "30 + 90 = 120" drops into the strip.

**sol2-half**:
- 0: "540 − 120 = 420". 1: a 420 bar splits into two equal halves, "Ann ahead" purple and "Bob ahead" blue, "420 ÷ 2 = 210", check mark next to a small "Solution 1: 210", chime.
- 2: two tip cards: "short list → cases", "same rules for two people → trade".

**traps** (chapter): one card per choice, struck red after its last line.
- 0, C: "540 ÷ 2 = 270", tag "ties still inside".
- 1, B: "(540 − 90) ÷ 2 = 225", with a missing "1 and 1: 30" tie row in dashed red. 2, same card: "30 ÷ 2 = 15", "210 + 15 = 225".
- 3, D: example split (4, 2, 0), Cy's tray empty, tag "breaks: at least one toy". 4: "3⁶ = 729"; two new rows "0 and 0", "3 and 3", counts blank.
  5: "0 and 0: 1" (Cy has all 6), "3 and 3: 6 × 5 × 4 ÷ 6 = 20" (Ann's trio, Bob gets the rest), "1 + 120 + 20 = 141". 6: "729 − 141 = 588", "588 ÷ 2 = 294".
- 7, E: "540 − 120 = 420", then two halves "Ann ahead 210", "Bob ahead 210".

**variant** (chapter): new card with five toys (1–5) and three empty trays: "Five different toys. Each kid gets at least one. In how many ways does Ann get more toys than Bob?" Sweep "Five" on line 0.

**try2** (pause): variant card visible.

**variant-a**: the same strip "all ways → − ties → ÷ 2".
- 0: "3⁵ = 243", "3 × 2⁵ = 3 × 32 = 96", "243 − 96 + 3 = 150".
- 1: "(1,1,3): 5 × 4 = 20", "(2,2,1): 10 × 3 = 30" with the notes "5 × 4 ÷ 2 = 10" and "3 × 2 ÷ 2 = 3".
- 2: "3 + 3 = 6 > 5" crossed out; "20 + 30 = 50 ties".
- 3: "150 − 50 = 100", "100 ÷ 2 = 50" chip, chime.
- 4: bar of 150 in three equal parts: "Ann ahead 50", "tie 50", "Bob ahead 50", tag "just luck". Reason to keep it: otherwise the kid thinks the answer IS the tie count (in the main problem it is 210 / 120 / 210).

**recap** (chapter): 0: trays trade once more, "Ann ahead = Bob ahead". 1: "(all ways − ties) ÷ 2". 2: `SignOff`. Check that the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Who Gets More?" at 96 px, "More?" in red. Figure, big: the six loose toys in a row above three empty trays named Ann, Bob, Cy, with a "?" badge over Ann's and Bob's. No choice row, no 210, 270, 420 or 540. Check at scale 0.25.
