# Builder brief: 2026-11-19-red-marble-which-bag

Question `amc_practice_amc8_counting_template:c1-992` (no bank figure). Answer **C = 1/2**
(both red = 1/2 × 3/4 × 2/3 = 1/4; red first = 1/2; 1/4 ÷ 1/2 = 1/2). Variant answer **7/12**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: **real-world setup**.
`caption_digits: true` is set. Add `captions` overrides so fractions read as fractions: "one over two" → `1/2`,
"one over three" → `1/3`, "one over four" → `1/4`, "one over eight" → `1/8`, "one over twelve" → `1/12`,
"two over three" → `2/3`, "three over four" → `3/4`, "three over eight" → `3/8`, "five over eight" → `5/8`,
"four over six" → `4/6`, "six over twelve" → `6/12`, "seven over twelve" → `7/12`, "ten over sixteen" → `10/16`,
"twenty-four" → `24` (never decimals). `<short pause>` → "...". Keep every caption ≤ 2 lines; the longest line is
`traps` L8 — with digits it is "3/4 times 3/4, plus 1/4 times 1/4, is 10/16. That's 5/8." (fits).

Choices (letters fixed): A `1/3`, B `3/8`, C `1/2`, D `5/8`, E `2/3` (KaTeX `\dfrac`).
Prompt on screen: "Bag A has 3 red marbles and 1 blue marble. Bag B has 1 red marble and 3 blue marbles. Max picks one
of the bags at random and draws a marble from it. The marble is red. He then draws a second marble from the same bag,
without putting the first one back. What is the probability that the second marble is also red?"

## Global rules
- **Never show 1/2 as a RESULT or "C" before `sol1-cross` L2.** (The "1/2 chance per bag" in question/asked is a
  bag-pick chance — show it only as "each bag: 1/2" on the bags, never near the goal "second red = ?".)
  Never show 7/12 before `variant-answer` L4. Never show 2/3 / 1/3 / 3/8 / 5/8 as a final value before its trap card
  (2/3 as "2 red of 3 left" in sol1/sol2 is fine — it's a draw chance, label it so).
- **Before the pause nothing reveals the answer**: just the two bags. No tree, no game grid, no bag-chance bars.
  There are no lengths, so nothing to draw off-scale.
- **The figure (reused all video):** two cloth bags side by side, drawn as rounded sacks with a tie at the top, each
  labelled "A" / "B" (48 px+). Bag A holds 3 red (`#ef4343`) + 1 blue (`#3b82f6`) marbles; bag B holds 1 red + 3 blue.
  Marbles are circles ~60 px, laid out in a 2×2 cluster inside each bag. Max = a simple hand/arrow icon or the word
  "Max" chip — no character art needed. A drawn marble moves out of the bag to a "draw 1" / "draw 2" slot to the right.
  NOTE: trap red `#ef4343` is also the marble color; for trap cards use the red card frame + strike, and keep marble red
  as the fill only. Strikes strike the whole row including its result.
- Colors: bag A tint primary `#0cc281`, bag B tint secondary `#7b61ff`, text `#333`, success `#21c45d`.
- No jargon on screen: no "P(A|R)", "conditional", "Bayes", no "∩" or "|". Use words: "chance of bag A", "both red",
  "red first".
- Shown == said: numbers listed per line must be on screen during that line, and nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): the two bags (no letters inside needed yet, but OK), a hand dips into one (it's not said which: leave
  a "?" tag on the bag it came from — draw the hand between/above both bags) and pulls out one red marble. A question
  bubble "next one red?". Shown: no numbers.

## question (4 lines), full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the START of L0 (top); bags shrink below/aside. Bag A's marbles pop in on its
  phrase (3 red, 1 blue), then bag B's (1 red, 3 blue). Shown: 3, 1, 1, 3.
- L1: mark-sweep "picks one of the bags at random"; a "?" coin-flip tag over the bags; red marble moves to slot "1st".
  Shown: nothing new.
- L2: mark "without putting the first one back"; a small "not back" X arrow from slot 1st to the bag. Slot "2nd = ?".
- L3: mark "second marble is also red". **At the END of L3 the choices row pops in** (A 1/3 … E 2/3), not read.
  Poster fallback: ~0.5 s after the choices appear.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to the top; bags stay.
- L1: tag "each bag: 1/2" over both bags, then a green "known: 1st is red" chip next to slot 1st. Shown: 1/2 (as the
  bag tag only).
- L2: goal chip "chance 2nd is red = ?". No numbers.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-games, Solution 1: play it 24 times (6 lines)
Layout: a grid of 24 small game cards (each card = a tiny pair of slots "1st | 2nd"), 2 blocks of 12 (4 × 3 each):
LEFT block "bag A" (green tint), RIGHT block "bag B" (purple tint). Counters above each block.
- L0: chip "play it many times". No grid yet.
- L1: the 24 cards deal in (step-in, rows); counters "bag A: 12", "bag B: 12", total "24". Shown: 24, 12, 12.
- L2: bag A's mini bag icon shows 3 red of 4 → row `\dfrac{3}{4} \times 12 = 9`; 9 of bag A's cards get a red 1st slot,
  the other 3 get blue. Shown: 3, 4, 9, 12 (and 3/4 in the row).
- L3: mini bag A icon now shows 2 red + 1 blue left → row `\dfrac{2}{3} \times 9 = 6`; 6 of those 9 cards get a red
  2nd slot (the other 3 get blue). Shown: 2, 3, 6, 9 (2/3 in the row).
- L4: bag B: 1 red of 4 → row `\dfrac{1}{4} \times 12 = 3`; 3 of bag B's cards get a red 1st slot, 9 blue. Shown: 1, 4, 3, 12.
- L5: bag B icon: 0 red left → row "0 red left → 0"; those 3 cards get blue 2nd slots. Shown: 0, 3.

## sol1-cross (5 lines)
- L0: every card with a blue 1st slot (3 in A + 9 in B) gets a red strike and fades to 20%. Chip "1st was red!".
- L1: row `9 + 3 = 12` (survivors counted, 9 in A + 3 in B). Shown: 9, 3, 12.
- L2: the 6 "red-red" cards glow green; row `\dfrac{6}{12}` → `= \dfrac{1}{2}`; badge "1/2 — choice C" at the END
  of L2 + chime; choice C lights green. Shown: 6, 12, 1/2, C.
- L3: two rows: "both red: `\dfrac{6}{24} = \dfrac{1}{4}`", "red first: `\dfrac{12}{24} = \dfrac{1}{2}`". (Faded
  cards come back to 50% so all 24 count.) Shown: 6, 24, 1/4, 12, 24, 1/2.
- L4: row `\dfrac{1}{4} \div \dfrac{1}{2} = \dfrac{1}{2}` with a label "both ÷ first". Shown: 1/4, 1/2, 1/2.

## sol2, Solution 2: the red marble is a clue (9 lines)
Layout: the two bags big on the LEFT (all 8 marbles visible), equation rows on the RIGHT panel.
- L0: "which bag?" chip with a "?" between the bags.
- L1: tag "1/2" on each bag; then a tag "1/4" on one marble in bag A (one marble pulses). Shown: 1/2, 4 (count of
  marbles, the 4 marbles pulse), 1/4.
- L2: row `\dfrac{1}{2} \times \dfrac{1}{4} = \dfrac{1}{8}`; every one of the 8 marbles gets a small "1/8" tag. Chip
  "all 8 equally likely". Shown: 8, 1/2, 1/4, 1/8.
- L3: blue marbles fade; the 4 red marbles glow (3 in A, 1 in B). Chip "it's one of these 4". Shown: 4.
- L4: bag A's 3 red bracketed; row "bag A: `\dfrac{3}{4}`"; bag A grows a bit. Shown: 3, 4, 3/4.
- L5: bag B's 1 red bracketed; row "bag B: `\dfrac{1}{4}`". Shown: 1, 1/4.
- L6: bag A with one red removed shows 2 red + 1 blue → row "next red: `\dfrac{2}{3}`"; bag B with its red removed
  shows 3 blue → "next red: 0". Shown: 2, 3, 2/3, 0.
- L7: rows `\dfrac{3}{4} \times \dfrac{2}{3} = \dfrac{1}{2}`, `\dfrac{1}{4} \times 0 = 0`, then
  `\dfrac{1}{2} + 0 = \dfrac{1}{2}` ✓ (green). Shown: 3/4, 2/3, 1/2, 1/4, 0, 1/2.
- L8: two chips: "24 games: see every case", "the clue: update the bag". No numbers.

## traps, Common traps (10 lines). One red card per wrong choice; the card shows its sum.
- L0: card E "2/3": only bag A shown, bag B greyed with a "for sure?" tag. Shown: 2/3, E.
- L1: row "2 red left of 3 → `\dfrac{2}{3}`", then bag B un-greys with a "still possible!" tag; the row is struck
  (whole row). Shown: 2, 3, 2/3.
- L2: card A "1/3": both bags still tagged "1/2" (the clue arrow from the red marble is greyed out). Shown: 1/3, A, 1/2.
- L3: row `\dfrac{1}{2} \times \dfrac{2}{3} + \dfrac{1}{2} \times 0 = \dfrac{1}{3}`, struck; chip "clue ignored".
  Shown: 1/2, 2/3, 1/2, 0, 1/3.
- L4: card B "3/8": bag A + one red marble in slot 1st, slot 2nd empty with a "?". Shown: 3/8, B.
- L5: row `\dfrac{1}{2} \times \dfrac{3}{4} = \dfrac{3}{8}`, struck; label "1st draw only". Shown: 1/2, 3/4, 3/8.
- L6: card D "5/8": the red marble drawn from bag A goes BACK into the bag (dashed arrow, red X on it: "it stays out!").
  Shown: 5/8, D.
- L7: bag-chance tags "bag A: 3/4", "bag B: 1/4" (from sol2), and both bags shown full (A: 3 red + 1 blue,
  B: 1 red + 3 blue). Shown: 3/4, 1/4, 4.
- L8: row `\dfrac{3}{4} \times \dfrac{3}{4} + \dfrac{1}{4} \times \dfrac{1}{4} = \dfrac{10}{16} = \dfrac{5}{8}`, struck
  as a whole. Shown: 3/4, 3/4, 1/4, 1/4, 10/16, 5/8.
- L9: habit card "1st marble → update the bags. Keep it OUT." No numbers.

## variant, Your turn: five marbles a bag (2 lines)
- L0: new bags: A = 4 red + 1 blue, B = 2 red + 3 blue. Card text "A: 4 red, 1 blue · B: 2 red, 3 blue". Shown: 4, 1, 2, 3.
- L1: a red marble in slot 1st (bag unknown, "?"); slot 2nd "?"; chip "chance 2nd is red?". No numbers. No bag-chance tags.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, Five marbles: the answer (5 lines)
Bags on the LEFT, rows on the RIGHT, as in sol2.
- L0: chip "5 in each bag → all 10 equally likely"; blue fades, the 6 reds glow, bracketed "4" in A and "2" in B.
  Shown: 5, 10, 6, 4, 2.
- L1: rows "bag A: `\dfrac{4}{6} = \dfrac{2}{3}`", "bag B: `\dfrac{1}{3}`". Shown: 4/6, 2/3, 1/3.
- L2: A minus one red shows 3 red + 1 blue → "next red: `\dfrac{3}{4}`"; B minus one red shows 1 red + 3 blue →
  "next red: `\dfrac{1}{4}`". Shown: 3, 4, 3/4, 1, 4, 1/4.
- L3: rows `\dfrac{2}{3} \times \dfrac{3}{4} = \dfrac{1}{2}`, `\dfrac{1}{3} \times \dfrac{1}{4} = \dfrac{1}{12}`.
  Shown: 2/3, 3/4, 1/2, 1/3, 1/4, 1/12.
- L4: row `\dfrac{6}{12} + \dfrac{1}{12} = \dfrac{7}{12}` (show 1/2 turning into 6/12 first); badge `\dfrac{7}{12}` at the
  END of L4 + chime. Shown: 6/12, 1/12, 7/12.

## recap (3 lines)
- L0: card "chance of BOTH ÷ chance of the FIRST" (two small bars "both", "first"). No numbers.
- L1: card "1st result = a clue → update the bag" with the two bag icons and an arrow. No numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy marble hunting!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice". Hook at 96 px: **"Which Bag?"** (dark text) with a small red-marble icon beside it.
Figure: the two bags big — A (3 red + 1 blue) and B (1 red + 3 blue) — and one red marble floating above them with a "?"
between the bags. NO fractions, no 1/2, no tree, no choice row.

## meta.json (builder writes it; chapters from tts.py)
- title: `One Red Marble: Which Bag Is It? | AMC 8 Probability` (52 chars)
- description:
```
Max picks one of two bags at random and draws a red marble. What is the chance the next marble from that bag is red too?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on conditional probability without replacement, solved by imagining many equally likely games and by using the first red marble as a clue about the bag. (Level 5 of 5)
How one red marble changes the odds of each bag.
Four tempting wrong answers, and the slip behind each one.

<chapter lines from tts.py>
```
- pinned_comment: `Bag A has 3 red marbles and 1 blue. Bag B has 1 red and 3 blue. Max picks a bag at random and draws a red marble. Without putting it back, he draws again from the same bag. What is the probability the second marble is also red? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_counting_template:c1-992`, `created`: `2026-11-19`, `posts`: [].
