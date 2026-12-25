# Builder brief: 2026-12-25-first-ace-52-cards

Question `amc_practice_amc10_mock_test_template:c1-850` (AMC 10, level 4, no bank figure).
Prompt (question card, exact wording): A standard \(52\)-card deck is shuffled and cards are turned over one at a time until the first ace appears. What is the expected number of cards turned over, including the ace?
Choices A 48/5, B 52/5, C 53/5, D 49/4, E 53/4. Answer **C, 53/5** (10.6). Variant (3 red + 7 blue, stop at the second red): **11/2**.
Core trick: the 4 aces cut the 48 other cards into 5 gaps with equal averages (48/5), then add 1 for the ace.

`verify.py` asserts every number below (all 270,725 ace placements). 60 lines, so add none. Line numbers (L0...) are 0-based within a scene. `narration.json` has `caption_digits` plus a `captions` map: if a line is reworded, change its key too.
Hook pattern: **real-world setup** (game night, waiting for an ace), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Related, not duplicates: `2026-12-22-raffle-highest-minus-lowest` (gap averages, but the RANGE of 4 numbers) and `2026-12-15-red-and-blue-both-out` (waiting for the LATER of two colours). This one is the plain first-ace wait, and its joker circle is new.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from `tts.py`.

## Look
- Cards: reuse the suit SVGs / face-down back from `studio/src/videos/2026-12-22-call-the-card-color/Composition.tsx` (`Suit`, `FaceView`).
- Colours everywhere: ace = gold fill #f59e0b with a dark "A"; other card = pale blue-grey (#dbe3ee, border #9aa7b8); joker = purple #7b61ff with a white star; flipped-so-far = green outline #0cc281; seven of hearts = white card, red "7♥".
- **The row** (used in sol1, sol3, traps): 52 mini cards, 28 x 44, centre x = 144 + 32(k-1) for card k (144 to 1776), y = 330. Aces 28 x 64, always at **k = 4, 15, 27, 45**. Gaps are then 3, 10, 11, 17, 7 cards (sum 48), brackets under them labelled "gap 1" to "gap 5". Centres of the brackets: gap 1 x=176 (cards 1-3), gap 2 x=416 (5-14), gap 3 x=784 (16-26), gap 4 x=1264 (28-44), gap 5 x=1680 (46-52). Gap 1 is narrow: put its label below the bracket and never wider than 100 px ("3"), with the words "gap 1" one line lower.
- **The circle** (sol2): centre (520, 440), radius 300, 53 places, place k at angle 360k/53 degrees clockwise from the top. Joker at place 0 (top), aces at 4, 15, 27, 45, same row as before. Mini cards 22 x 32 turned to face the centre (spacing is about 35 px). Jumps 4, 11, 12, 18, 8 (sum 53).
- Fractions with `\dfrac`, digits at least 48 px. Stage above y = 860. Equations under the row (y from 520), or on the right panel x 1000 to 1860 in sol2.

## Global rules
- Never show 53/5, 10.6 or a highlighted C before sol1-add L2 (the neutral choice row is fine). Never show 48/5 as a result before sol1-add L0.
- Never show 11/2, 5.5 or 7/4 in variant / try2.
- The sample row is ONE shuffle. Its gaps are NOT equal: label them "this shuffle", and keep the word "average" for the 48/5 labels. Never draw five equal gaps in the deck itself.
- Gap = cards that are not aces. Jump (sol2) = steps, which include the card you land on. Always write the unit: "cards in the gap" / "steps".

## Scenes
**intro** (chapter "The question", at most 8 s). From frame 0: a table with a face-down deck at left (x = 480, y = 400) and flipped cards fanned to the right: K♠, 7♥, 2♣ face up, the next one mid-flip showing its back. L0: one more card flips (9♦, not an ace). L1: a "How many flips?" counter with "?".

**question** (hold 0.5). Full card on screen from the scene's frame 0. L0: "52-card deck" lights. L1: "first ace" lights. L2: "expected number" and "including the ace" light. L3 / L4: choices pulse as read, all neutral. L5: name line, no change.

**asked**. L0: "expected = average over many shuffles". L1: two short rows of cards (52 x 72). Row 1, y = 300: 3 plain, then the ace, tag "4 cards" at "count four". Row 2, y = 480: 18 plain, then the ace, tag "19 cards" at "nineteen" (spacing 60 px, x from 300). Do not average the two. L2: "4 aces" and "48 other cards" chips; they stay.

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-gaps** (chapter "Solution 1: Five gaps"). L0: the row deals in, aces still plain. L1: the 4 aces turn gold and grow. L2: brackets appear one by one: before the first, three between, after the last; counter to "5 gaps". L3: the sizes 3, 10, 11, 17, 7 appear on their words. L4: `3 + 10 + 11 + 17 + 7 = 48`. L5: cards 1 to 4 get the green outline, tag "flipped: gap 1 + the ace"; the rest dims.

**sol1-tiny** (hold 1). L0: 4 cards (2 aces, 2 others), brackets for 3 gaps. L1: table with all six orders: AAoo 0,0,2 / AoAo 0,1,1 / AooA 0,2,0 / oAAo 1,0,1 / oAoA 1,1,0 / ooAA 2,0,0. Left: the mini cards; right: columns gap 1, gap 2, gap 3. Rows 90 px apart from y = 190. L2: column sums 4, 4, 4 at the bottom on the three words, then "same average".

**sol1-swap** (hold 0.5). L0: back to the row; blocks "gap 1" (3 cards) and "gap 2" (10 cards) lift. L1: they trade sides of the first ace, which moves from place 4 to place 11; labels now 10, 3, 11, 17, 7; tag "just as likely". The old row stays above as a ghost. L2: arrows both ways between the two rows, "3 then 10" ⇄ "10 then 3". L3: a swap arrow under each neighbouring pair in turn (1-2, 2-3, 3-4, 4-5), then `avg gap 1 = avg gap 2 = ... = avg gap 5`.

**sol1-add** (hold 1). L0: `48 \div 5 = \dfrac{48}{5}`, tag "average cards in gap 1". L1: gold ace card, `1 = \dfrac55`. L2: `\dfrac{48}{5} + \dfrac55 = \dfrac{53}{5}`, the result on "fifty-three over five"; Answer badge "C", chime at the END of the line. L3: `= 10.6`.

**sol2** (chapter "Solution 2: Add a joker", hold 1). L0: joker card drops in. L1: joker at the top; the row (same shuffle) bends round clockwise until it closes. L2: "52 + 1 = 53 cards", the five special cards pulse, "5 special". L3: a marker steps joker → place 4, step counter 1 to 4, "4 cards flipped". L4: the five arcs colour in and read 4, 11, 12, 18, 8 on their words, then `4+11+12+18+8 = 53`. L5: the circle turns slowly (cards rigid, never mid-swap) and an ace comes to the top; all five arcs get the same tag "same average". L6: `\text{5 jumps} = 53`, then `\text{average jump} = \dfrac{53}{5}`, green check, chime. L7: `\dfrac{\text{cards}+1}{\text{aces}+1} = \dfrac{52+1}{4+1}`.

**sol3** (chapter "Solution 3: Follow one card", hold 1). L0: the row; the seven of hearts lit at place 9 (in this shuffle it comes after the first ace, so it is NOT flipped). L1: rule "flipped only if it is before all 4 aces"; the first ace (place 4) is before it here: grey "not this time". L2: all other cards fade, leaving five cards 7♥, A, A, A, A; five slots, 7♥ visits each slot in turn, "first in 1 of 5" → `\dfrac15`. L3: `48 \times \dfrac15 = \dfrac{48}{5}`. L4: `+ 1 = \dfrac{53}{5}`, green check, chime. L5: pill "Use it when one card's chance is easy to find".

**traps** (chapter "Common traps", hold 0.5). One red card per choice; earlier ones stay small on the left. L0 **A 48/5**: row with only gap 1 outlined, the ace ringed "+1 missing". L1 **B 52/5**: `\dfrac{48+4}{5}`, the 4 struck ("aces are not in a gap"). L2 **13**: `52 \div 4 = 13` with a red "?", labelled "not a choice, still a trap". L3: the row with gap 5 (cards 46 to 52) flashing red, "forgotten gap". L4 **D 49/4**: `\dfrac{48+1}{4}`, the 4 ringed, "5 gaps!". L5 **E 53/4**: `\dfrac{52+1}{4}`, top green, bottom red.

**variant** (chapter "Your turn: a variant"). L0: ten cards, 3 red and 7 blue, face up in two piles (no row yet, so no gaps are given away). L1: "SECOND red". L2: "including that red card".

**try2** pause: variant card and `<Countdown seconds={5}>`.

**variant-sol** (hold 1). Row of ten cards (100 x 140, centre x = 330 + 140(k-1), y = 280), reds at k = 2, 6, 9: gaps 1, 3, 2, 1 (sum 7), labelled "one shuffle". L0: 4 brackets, `\dfrac74` "average each". L1: gaps 1 and 2 and the first two reds get the green outline. L2: `2\times\dfrac74 = \dfrac72`, `2 = \dfrac42`, `\dfrac72 + \dfrac42 = \dfrac{11}{2}`, the result on its words, chime at the end. L3: number line 1 to 10 with the midpoint 5.5 and "red 2 of 3 = the middle one".

**recap** (chapter "Recap", hold 1.5). L0: the row with its five brackets, "equal averages". L1: `4 \text{ aces} \to 5 \text{ gaps}`, `\dfrac{48}{5} + 1 = \dfrac{53}{5}` with the +1 pulsing. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Still Waiting?"**, "Waiting?" in red (never put 13 on the thumb: it rules the 52 ÷ 4 trap out). Figure: a big gold ace of spades, half hidden behind three face-down cards, with a large "?" on the front one. No 53/5, no 10.6, no choices.
Title: "Flip Cards Until an Ace: How Many? | AMC 10 Probability" (55 characters).
Pairs considered:
1. "Flip Cards Until an Ace: How Many?" + "Still Waiting?" (chosen: the title is the whole puzzle and the thumb is the feeling of it, with no trap given away)
2. "52 Cards, 4 Aces: When's the First?" + "Not every 13!" (runner-up: gives the trap away before the viewer has guessed)
3. "Waiting for the First Ace" + "How many flips?"
4. "Add a Joker to Solve This Deck" + "Why 53?" (leaks the answer's top number)
5. "How Deep Is the First Ace?" + "Five gaps?"
Searches it should match: "expected number of cards until first ace", "AMC 10 probability expected value cards".
