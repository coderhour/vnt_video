# Builder brief: 2026-12-25-no-card-at-home

Question `amc_practice_amc10_counting_template:c1-892` (AMC 10, level 4, no bank figure).
Prompt (question card, exact wording): Cards numbered \(1\) to \(6\) are placed in a random order into spots numbered \(1\) to \(6\), one card per spot. Given that no card is in the spot with its own number, what is the probability that card \(1\) is in spot \(2\)?
Choices A 1/6, B 1/5, C 1/4, D 1/3, E 1/2. Answer **B, 1/5** (53 of 265). Variant (8 cards, no match, card 3 in an even spot): **4/7**.
Core trick: the clue treats spots 2 to 6 alike (trade two names and the clue still fits), so card 1 is equally likely in each of the 5.

`verify.py` asserts every number below by brute force. 56 lines. Line numbers (L0...) are 0-based within a scene. `narration.json` has `caption_digits` plus a `captions` map: if a line is reworded, change its key too.
Hook pattern: **trap-first** (1/6), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Related, not duplicates: `2026-12-15-ana-misses-her-hat` (expected number of matches given one miss), `2026-11-18-one-back-in-seat` and `2026-12-15-gift-swap-no-trades` (counts, no probability).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from `tts.py`.

## Look
- **The row**: 6 spots, centre x = 360 + 240(k-1) for spot k (360 to 1560). Spot = grey dashed tile 180 x 230 centred at y = 400, with a round label (number, 56 px) under it at y = 560. Card = white rounded card 150 x 200 sitting in the tile, number at 96 px. Pills and equations from y = 640 to 840.
- Colours: card 1 = purple #7b61ff with a white number, everywhere; spot 2 = green ring #0cc281 (the target); banned spot = red cross #ef4343; other cards white with dark numbers. In the name trade, number 2 = blue and number 3 = orange, on cards and labels alike.
- Always say which number is a card and which is a spot: card numbers sit on cards, spot numbers only in the round labels below.
- Orders are written spot by spot, left to right: "4 1 5 6 3 2" = card 4 in spot 1, card 1 in spot 2, and so on.
- Fractions with `\dfrac`, digits at least 48 px. Stage above y = 860.

## Global rules
- Never show 1/5 as a result, a highlighted B, or a "÷ 5" before sol1-add L1 (the neutral choice row is fine).
- In sol1-spots the five spots are only "open", not "equal": show "equal?" with a question mark until sol1-swap L5.
- Never show 4/7, "7 spots" or a crossed-out spot 3 in variant / try2.
- Never show 53 or 265 before sol2-total.
- The trade renames BOTH cards and spots. Never draw it as swapping the two cards in spots 2 and 3 (that can create a match, so the proof would be false).
- Every drawn order must have no match, except the "out" order in asked L0.

## Scenes
**intro** (chapter "The question", at most 8 s). Frame 0: the six empty spots, and the six cards face up in a loose fan above them (all y above 300). L0: choice chip `\dfrac16` appears, gets a red cross on "wrong". L1: a small clue tag drops in, "no card in its own spot".

**question** (hold 0.5). Full question card and choices on screen from the scene's first frame. L0: "random order" lights. L1: "one card per spot" lights. L2: "no card is in the spot with its own number" lights in red. L3: "card 1 is in spot 2" lights in green. L4: choices pulse as read, all neutral. L5: name line, no change.

**asked**. L0: row with the order **2 1 3 5 6 4**; card 3 in spot 3 flashes red, stamp "OUT". L1: it is replaced by **4 1 5 6 3 2**; each card gets a small tick (card number ≠ spot number), stamp "IN". L2: text fraction `\dfrac{\text{IN orders with card 1 in spot 2}}{\text{all IN orders}} = \;?`, no numbers.

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-spots** (chapter "Solution 1: Five equal spots", hold 0.5). L0: empty row, only card 1 (purple) hovering above at y = 180. L1: spot 1 gets a red cross; spots 2 to 6 light one by one on their words; tag "5 spots left". L2: faint ghosts of card 1 in spots 2 to 6 with "?" on each, and the row `? + ? + ? + ? + ? = 1`. L3: tag "equal?"; spots 2 and 3 pulse, the rest dims.

**sol1-swap** (hold 0.5). The heart of the video: slow and clean.
- L0: order **4 1 5 6 3 2** in the row, card 1 in spot 2 glows. Colour number 2 blue (card 2 in spot 6, label of spot 2) and number 3 orange (card 3 in spot 5, label of spot 3).
- L1: nothing moves. The numbers flip in place on their words: labels now read 1, **3**, **2**, 4, 5, 6; cards read 4, 1, 5, 6, **2**, **3**.
- L2: each column shows its card and its label with a ≠ between them (4≠1, 1≠3, 5≠2, 6≠4, 2≠5, 3≠6), tag "still no match".
- L3: card 1 pulses on "kept its name". Then the second and third columns (label AND card together) cross over, one arcing above the other. End: labels 1 to 6 in order, cards **4 5 1 6 2 3**, card 1 in spot 3.
- L4: both orders stacked small, `4 1 5 6 3 2` (y = 300, "card 1 in spot 2") and `4 5 1 6 2 3` (y = 520, "card 1 in spot 3"), with a two-way arrow "trade 2 and 3". Then more faint pairs as plain dots left and right, joined one to one; put no count on them.
- L5: `spot 2 = spot 3` ("equally likely"), then two-way arrows hop over the other pairs of spots 2 to 6 and all five turn the same colour, "equal".

**sol1-add** (hold 1.5). L0: one bar, 1200 wide x 120 tall, x 360 to 1560, y = 300, labelled "1 whole", cut into five equal pieces labelled spot 2 to spot 6. L1: `1 \div 5 = \dfrac15`, the result on "one over five"; the spot 2 piece turns green; Answer badge "B", chime at the END of the line.

**sol2-four** (chapter "Solution 2: Count the orders", hold 0.5). L0: four spots and four cards (small row at the top). L1: three columns, headed "card 1 in spot 2 / 3 / 4", x = 480, 960, 1440, each filling as named, rows 100 px apart from y = 330, card 1 purple in every order:
  - spot 2: 2143, 3142, 4123
  - spot 3: 2413, 3412, 4312
  - spot 4: 2341, 3421, 4321
  L2: `3 + 3 + 3 = 9`; a chip "4 cards: 9" stays in the top right corner until sol2-total.

**sol2-split**. L0: six-spot row, card 1 locked in spot 2 (dim, "done"); card 2 hovers. L1: left branch (half scale, x under 920): card 2 in spot 1; cards 3, 4, 5, 6 above spots 3, 4, 5, 6, each with its own spot crossed; `9`. L2: right branch (x over 1000): cards 2, 3, 4, 5, 6 above spots 1, 3, 4, 5, 6; one red "not here" link each: 2✕1, 3✕3, 4✕4, 5✕5, 6✕6. L3: tag "same as 5 cards, no match", with "?" for its count.

**sol2-five** (hold 0.5). Small tree with five plain cards named "first", "friend" and three grey ones (no numbers, since the right branch has no spot 2). L0: the first card's own spot is crossed, four open, "4 choices"; an arrow takes it to the friend's spot. L1: branch "they trade": three grey cards left, two rings of arrows (one each way), `2`. L2: branch "they don't trade": the friend may not take the first card's spot and the three grey cards may not take their own, so 4 cards with one banned spot each, `9` (pulse the "4 cards: 9" chip); `2 + 9 = 11`. L3: `4 \times 11 = 44`; chip "5 cards: 44".

**sol2-total** (hold 1). L0: the two branches again, `9 + 44 = 53`. L1: the row with 53 under each of spots 2, 3, 4, 5, 6 and 0 under spot 1; `5 \times 53 = 265`. L2: `\dfrac{53}{265} = \dfrac{53}{5 \times 53} = \dfrac15`, strike both 53s, green check, chime at the END of the line. L3: two pills, "Need the count? List the cases" and "Need a chance? Look for equal spots".

**traps** (chapter "Common traps", hold 0.5). One red card per choice; earlier ones stay small on the left.
- L0 **A 1/6**: six equal bars of `\dfrac16` over spots 1 to 6, tag "plain shuffle". L1: spot 1's bar is crossed out, cut in five, and its bits land on the other bars: `\dfrac16 + \dfrac16 \div 5 = \dfrac{5}{30} + \dfrac{1}{30} = \dfrac{6}{30} = \dfrac15`.
- L2 **C 1/4**: spot 2 against spots 3, 4, 5, 6, "1 against 4". L3: all five in one bracket, "1 out of 5".
- L4 **D 1/3**: the four-card row, spot 1 crossed, 3 open: `\dfrac13` "right for 4 cards"; beside it the six-card row with 5 open.
- L5 **E 1/2**: two equal boxes "there" / "not there". L6: the boxes resize to 1 piece and 4 pieces (spot 2 | spots 3, 4, 5, 6).

**variant** (chapter "Your turn: eight cards"). Eight empty spots, 150 x 190, centre x = 330 + 180(k-1) (330 to 1590), y = 400, cards fanned above. L1: clue tag "no card in its own spot". L2: card 3 lifts (purple) and "even-numbered spot" lights in the text. Do not colour the even spots yet.

**try2** pause: variant card and `<Countdown seconds={5}>`.

**variant-answer** (hold 1). L0: spot 3 crossed out, "7 spots left". L1: spots 2, 4, 6, 8 turn green on their words, then `\dfrac47`, chime at the END of the line. L2: `\dfrac48 = \dfrac12` in red, with spot 3 flashing as the extra one.

**recap** (chapter "Recap", hold 1.5). L0: the six-spot row, spots 2 to 6 the same colour, "alike → equally likely". L1: spot 1 crossed, five open, `\dfrac15`. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Is It Here?"**, "Here?" in red. Figure: six spots in 2 rows of 3 (labels 1 to 6), all empty except card 1 (big, purple) hovering tilted over spot 2 with a "?". No crossed-out spot 1 (that is the key step), no fractions.
Title: "6 Cards, None at Home: Where's Card 1? | AMC 10 Probability" (59 characters).
Pairs considered:
1. "6 Cards, None at Home: Where's Card 1?" + "Is It Here?" (chosen: the title gives the whole puzzle in 38 characters, and the thumb points at one spot)
2. "Every Card Is Misplaced: Now What?" + "Spot 2?" (runner-up: no number from the problem, vaguer)
3. "1/6 or 1/5? The Misplaced Card Puzzle" + "One Clue" (fine pattern, but names the answer)
4. "It Looks Easy: Is Card 1 in Spot 2?" + "Read the Clue" (hints at the trap)
5. "The Wrong-Spot Trap: Six Shuffled Cards" + "Where's 1?" (does not say what is asked)
Searches it should match: "AMC 10 probability cards", "conditional probability derangement problem", "no card in its own spot probability".
