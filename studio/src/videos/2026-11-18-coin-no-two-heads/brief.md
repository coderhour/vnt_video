# Builder brief: 2026-11-18-coin-no-two-heads

Question `amc_practice_amc8_counting_template:c1-701` (no bank figure, no geometry, so nothing needs drawing off-scale).
Answer **34/128 = 17/64, choice C** (index 2). `verify.py` checks every number below. Do not change any maths or line meaning.
50 lines. Hook pattern: real-world setup (a carnival coin game). `caption_digits` is on; fraction captions are overridden in
`captions` (keep the overrides in sync if TTS forces a reword).

Same batch: `2026-11-18-heads-two-groups` is also "seven coin flips". Make this one look different: carnival framing
(a striped booth banner / ticket look on the intro and thumb), and its own coin style.

## Visual language (all scenes)
- **Coin**: round token, 96 px (smaller, 64 px, inside long lists), letter inside at ≥ 48 px bold. **H** = gold `#f5b301` fill,
  **T** = silver/gray `#cbd2d9` fill. Always the letters H / T (the voice says "heads"/"tails").
- **Coin row**: n coins in a line with 16 px gaps. An HH "touch" = red `#ef4343` ring around the two adjacent heads.
- **Struck list**: gray out to 35% opacity + one red strike line through the whole row of coins.
- **"2⁷ = 128 lists" chip**: top-right, appears in `asked` L1 and stays for the rest of the video until `variant` (it is the
  on-screen source of 128 whenever a later line says it). Hide it from `variant` on.
- **Count chain** (sol1 onward): a row of boxes, each a count with its label under it: `1 flip`, `2 flips`, … Values fill
  in only when spoken: 2, 3, 5, 8, 13, 21, 34. Plus signs/arcs from the two previous boxes into the new one when a sum is said.
- KaTeX ≥ 56 px, `\dfrac` for fractions, one idea per row, rows end before x ≈ 1880, stage above y ≈ 860.
- No "!" factorial, no "C(6,2)" / "choose" notation: write `6 \times 5 \div 2 = 15`.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 15 words)
- From frame 0: carnival booth banner "COIN GAME" (no numbers on it besides the 7 coin slots), seven coins in a row, flipping
  in one by one (seeded order, e.g. T H T T H T H, no HH). On "Two heads in a row" the last two coins flip to H H with a red
  ring and a red "LOSE" tag. Shown: 7 coins (the "7" can be a small "7 flips" label).

**question** (no chapter; FULL question card + choice row on screen from this scene's first frame, ≈ 4.5 s)
- Card: "A fair coin is flipped 7 times. What is the probability that heads never comes up twice in a row?"
  Choice row: A `21/128`, B `1/4`, C `17/64`, D `55/128`, E `17/32` (KaTeX `\dfrac`, ≥ 48 px digits).
- L1 highlight sentence 1; seven empty coin slots under the card. Shown: 7.
- L2 highlight sentence 2, then the choice row pulses. Shown: 7 + the five choices.
- L3 "Hi, I'm Vantee." Card stays. No new numbers.
- Do NOT repeat the carnival hook here.

**asked**
- L1 the 7 slots get a "H or T" mini-flip each (2 options per slot, a tiny "×2" under each), then the chip `2⁷ = 128 lists`
  and a small "all equally likely" tag. Shown: 2 (×2 under each of the 7 slots), 7, 128.
- L2 goal chip: "Count the lists with no HH touching". One example good list (H T T H T H T) with a green check and one bad
  list (T H H T T H T) with the red HH ring. Shown: 128 chip.

**try1** pause card `kind: pause`, `<Countdown seconds={5}>`, question card + choices + 128 chip visible. Nothing from the count
chain (2, 3, 5, …) on screen: 21 and 34 are choice numerators.

**sol1-small** (chapter "Solution 1: start small")
- L1 title "Start small". Column "1 flip": coins **H**, **T**, both green-checked; chain box `1 flip` = 2. Shown: 7 (in "Seven
  flips" title tag), 1, 2.
- L2 column "2 flips": all four lists HH, HT, TH, TT; HH gets the red ring and is struck; chain box `2 flips` = 3.
  Shown: 2, 4, 3.
- L3 column "3 flips": all eight lists HHH, HHT, HTH, HTT, THH, THT, TTH, TTT; strike HHH, HHT, THH (red rings on their
  touching heads) with a "3 struck" tag; chain box `3 flips` = 5. Shown: 3, 8, 3, 5.

**sol1-ends**
- L1 chain 2, 3, 5 pulses; a "?" box after it. Re-sort the five good 3-flip lists into two groups on screen (keep through L4):
  left "ends in T": HTT, THT, TTT; right "ends in H": HTH, TTH. Shown: 2, 3, 5.
- L2 left group: the last T of each list glows; the first two coins of each are boxed "any good 2-flip list". Shown: none new.
- L3 right group: the final H glows, the coin before it glows silver with the tag "must be T"; the coins before those two are
  boxed "any good list". Shown: none new.
- L4 left group labelled "the 3 good 2-flip lists + T" (an arrow from the `2 flips` = 3 chain box); right group labelled
  "the 2 good 1-flip lists + TH" (arrow from the `1 flip` = 2 box). Shown: 3, 2.
- L5 row `3 + 2 = 5` and a green check on the `3 flips` = 5 box; then the rule card "new count = sum of the two counts before
  it" (stays to the end of sol1). Shown: 3, 2, 5.

**sol1-build**
- L1 chain grows: `4 flips` = 3 + 5 = 8, then `5 flips` = 5 + 8 = 13 (arcs from the two previous boxes). Shown: 3, 5, 8, 13 (+ 4, 5 flip labels).
- L2 `6 flips` = 8 + 13 = 21, `7 flips` = 13 + 21 = 34 (the 34 box gets a gold glow). Shown: 8, 13, 21, 34 (+ 6, 7 labels).
- L3 row `\dfrac{34}{128}` with an arrow from the 34 box and from the 128 chip. Shown: 34, 128.
- L4 row `\dfrac{34}{128} = \dfrac{17}{64}` (÷2 marks on top and bottom), choice C chip goes green; Answer reveal + chime at the
  END of the line. Shown: 34, 128, 2, 17, 64, C.
- Keep the full chain (2, 3, 5, 8, 13, 21, 34 with flip labels) available: traps A and D point back at it.

**sol2** (chapter "Solution 2: tails first")
- Visual: a row of T coins with thin gap slots (dashed rounded rectangles) before, between and after them; heads drop into
  gaps, at most one per gap. A tally table on the right: `heads | lists` filling row by row.
- L1 title "Sort by number of heads"; empty tally table. Shown: none.
- L2 three T coins with their 4 gap slots (illustration only, no counts), one H dropping into a gap, a second H bouncing off a
  filled gap ("one per gap"). Shown: none (no labels with numbers here).
- L3 tally `0 | 1` (seven T coins, all tails); then six T coins with 7 gap slots numbered 1–7, one H hops through them gap
  by gap (slide one H, faint ghosts, ×7 counter); tally `1 | 7`. Shown: 0, 1, 6, 7.
- L4 five T coins, 6 gaps; two H drop into two gaps; row `6 \times 5 \div 2 = 15` with a tag "order doesn't matter"; tally
  `2 | 15`. Shown: 2, 5, 6, 2, 6, 5, 15.
- L5 four T coins, 5 gaps; the TWO EMPTY gaps are highlighted (the counting story is "pick the two left empty"), heads in the
  other three; row `5 \times 4 \div 2 = 10`; tally `3 | 10`. Shown: 3, 4, 5, 2, 5, 4, 10.
- L6 three T coins, 4 gaps, all filled: H T H T H T H; tally `4 | 1`. Shown: 4, 3, 4, 1.
- L7 two T coins, 3 gaps, five H coins trying to fit: two left over, red "won't fit"; tally rows `5, 6, 7 | 0` grayed.
  Shown: 5, 2, 3 (+ 6, 7 in the grayed tally rows).
- L8 row `1 + 7 + 15 + 10 + 1 = 34`, green check, "Same answer!". Shown: 1, 7, 15, 10, 1, 34.
- L9 compare chip: "Start small: any length" vs "Tails first: exact number of heads". No numbers.

**traps** (chapter "Common traps"; one red trap card per choice, card stays for its two lines)
- L1 card **A `21/128`**: the count chain with the `6 flips` = 21 box ringed red. Shown: 21, 128.
- L2 arrow from the 21 box's label "6 flips" to the question's "7 flips", red ✕. Shown: 21, 6, 7.
- L3 card **D `55/128`**: the chain extended with a red dashed `8 flips` box. Shown: 55, 128.
- L4 row `21 + 34 = 55` filling that box; tag "8 flips, but we flip 7". Shown: 21, 34, 55, 8.
- L5 card **E `17/32`**: row `\dfrac{34}{2^6} = \dfrac{34}{64} = \dfrac{17}{32}`. Shown: 17, 32, 34, 2⁶, 64.
- L6 strike the WHOLE row from L5 (every term, so no false equation stays); beside it `2^7 = 128` in green, tag "7 flips".
  Shown: 64, 7, 128.
- L7 card **B `1/4`**: seven coins with only flips 1 and 2 boxed, both H; row `\dfrac12 \times \dfrac12 = \dfrac14`.
  Shown: 1, 2 (flip labels), 1/2, 1/2, 1/4.
- L8 tag on that box "chance flips 1 and 2 are BOTH heads"; then the six neighbor pairs (1-2, 2-3, …, 6-7) light up one after
  another with "no HH anywhere" over the row; strike the whole `1/2 × 1/2 = 1/4` row as an answer. Shown: 1, 2 (labels).
  Do NOT show any count of the pairs (the voice doesn't say one).
- L9 habit card: "Test your rule on tiny cases you can list by hand" with the small 1-, 2-, 3-flip lists from sol1-small. Shown: none new.

**variant** (chapter "Your turn: three in a row")
- L1 "Your turn!" card; FIVE empty coin slots. Shown: 5.
- L2 card text "5 flips. Probability heads never comes up 3 times in a row?" and a red-ringed H H H example triple.
  Shown: 5, 3. Nothing else: no chain, no 32, no 24, no 3/4.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible. No working, no answer.

**variant-answer** (chapter "Five flips: the answer")
- L1 three ending tiles: "…T", "…TH", "…THH", each with a box "any good list" before it. No numbers.
- L2 rule card "new count = sum of the THREE counts before it". Shown: 3 (as "THREE").
- L3 new chain: `1 flip` = 2, `2 flips` = 4, `3 flips` = `8 - 1 = 7` (a struck HHH row beside it). Shown: 1, 2, 2, 4, 3, 8, 7.
- L4 `4 flips` = 2 + 4 + 7 = 13, `5 flips` = 4 + 7 + 13 = 24 (arcs from the three previous boxes). Shown: 4, 2, 4, 7, 13, 5, 24.
- L5 row `2^5 = 32`, then `\dfrac{24}{32} = \dfrac34`; "3/4" success green, chime at the END of the line. Shown: 5, 32, 24, 3/4.
- L6 "Check the bad lists" panel: group 1 = the 4 lists HHHHH, HHHHT, HHHTH, HHHTT (first three coins ringed red, last two
  coins highlighted "free"), tag `2 \times 2 = 4`. Shown: 4, 2, 2.
- L7 group 2 = THHHH, THHHT (tag "1 free flip", 2); group 3 = HTHHH, TTHHH (tag "1 free flip", 2); total row
  `4 + 2 + 2 = 8 bad`, then `32 - 8 = 24 good` with a green check against the chain's 24. Shown: 2, 2, 8, 24 (+ 4, 32).

**recap** (chapter "Recap")
- L1 card: "Count the good lists by how they end" with the two ending tiles "…T" and "…TH". No numbers.
- L2 card adds "No HH: new count = sum of the two before it" with the chain 2, 3, 5, 8, 13, 21, 34 small underneath.
  Shown: 2, 3, 5, 8, 13, 21, 34.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Grab a coin and test it!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Never Two Heads?"** (the "Two Heads" in red).
- Figure big: seven coins in a row in the carnival style, one adjacent H H pair ringed red with a red ✕. No 17/64, no
  34, no choice numbers, no chain, no captions.

## meta.json (step 7)
- **title**: `Can You Beat This Coin Game? | AMC 8 Probability` (48 chars)
- **description**:
  ```
  Flip a fair coin 7 times. What's the chance that heads never comes up twice in a row?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on coin-flip probability, solved by counting the good lists by how they end and by placing heads in the gaps between tails. (Level 5 of 5)
  Vantee builds the count from tiny cases, checks it a second way, explains every wrong choice, and gives you a three-in-a-row version to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A fair coin is flipped 7 times. What is the probability that heads never comes up twice in a row? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_counting_template:c1-701`, `posts`: [].

## TTS watch-outs
- Spoken coin lists ("heads, heads", "tails, heads, heads, heads") are the likely `--check` failures. Permitted reword:
  "heads then heads" / "tails then three heads" style, same meaning. Report every reworded line.
- "two-flip lists" / "one-flip lists" may blur; permitted: "lists of two flips" / "lists of one flip".
- Fractions are spoken "X over Y"; keep it that way (never "one half of").
