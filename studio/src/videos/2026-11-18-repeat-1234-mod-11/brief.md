# Builder brief: 2026-11-18-repeat-1234-mod-11

Question `amc_practice_amc8_number_theory_template:c1-785` (no bank figure). Answer **D = 6**. Variant (2468 on repeat,
60 digits) answer **5**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: real-world setup (a glitchy keyboard).

Choices (letters fixed): A `0`, B `2`, C `4`, D `6`, E `9`.
Prompt on screen (bank text): "A 100-digit number is made by writing 1234 over and over: 12341234…1234. What is the remainder
when it is divided by 11?"

## Central objects (keep them consistent all video)
- **Digit strip**: the long number drawn as a row of rounded **block tiles**, each tile holding `1234` (>= 56 px digits),
  alternating two light tints (light green / light purple) so blocks are easy to tell apart. 100 digits won't fit: show
  ~5 tiles, then a `…` gap tile, then the last 2 tiles, with a brace underneath "100 digits" (and later "25 blocks").
  The right end = the ones digit; mark it with a small "ones" tag when Solution 2 starts.
- **Elevens**: show "piles of elevens" as a faded grey stack/badge `11 × …` that fades OUT (cancelled), leaving the
  remainder chip in green. Remainder chips are small green rounded pills, e.g. `leaves 2`.
- **Signs**: in Solution 2 small `+` / `−` badges sit above each digit (green `+`, purple `−`), starting at the ones digit.
- Right panel: equation rows (KaTeX `\times`, thousands commas `1{,}234`, `9{,}999`, `10{,}000`). One idea per row,
  end before x ≈ 1880. Stage above y ≈ 860.
- Red `#ef4343` only for trap cards; success `#21c45d` for the answer badge.
- No "mod", no "≡", no "Σ" anywhere. Write "leaves 2" in words on chips.
- Never show 6 (as the answer) before `sol1-count` L2's short pause. Never show 5 or `60 − 55` before `variant-answer` L3.
  Never show `50` before `sol1-count` L0. Do not show a long-division of the full number.
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra.
- Nothing here can be measured off a picture, so no off-scale concern.

## intro (1 line, chapter "The question")
- L0 (frame 0): a cartoon keyboard with the 1, 2, 3, 4 keys glowing in turn (seeded/looped, deterministic) and the digit
  strip typing out across the top, tile by tile, running off the right edge. No numbers said; the digits on the keys/strip are
  fine (they're the object, not a count).

## question (4 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card at top (bank text); strip shrinks under it with the brace "100 digits". Shown: 100, 1234.
- L1: Mark-sweep "remainder when it is divided by 11". Shown: 11.
- L2: choices row A–E (`0, 2, 4, 6, 9`). Shown: the five values. Poster fallback: ~1 s into L2.
- L3: name line (shared clip). Nothing new.

## asked (3 lines)
- L0: one tile pops forward with a bracket "4 digits" over `1 2 3 4`. Shown: 4 (and the digits).
- L1: row `100 \div 4 = 25`; brace changes to "25 blocks". Shown: 100, 4, 25.
- L2: goal card: "take out as many 11s as we can → what's left?" with a "?" chip. Shown: 11.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-one, chapter "Solution 1: block by block" (3 lines)
- L0: strip is long; a "too long!" wobble; then everything but ONE tile fades. No numbers.
- L1: tile `1{,}234` big. Shown: 1,234.
- L2: rows `11 \times 112 = 1{,}232` and `1{,}234 = 1{,}232 + 2`; chip `leaves 2` under the tile. Shown: 11, 112, 1,232, 2.

## sol1-slide (6 lines). Key visual: a block sliding left four places.
- L0: second tile appears; the first tile slides left by four digit-widths (four little arrows / place markers);
  row: the two tiles `[1234][1234]` (as tiles, not as a written 8-digit number) `= 1{,}234 \times 10{,}000 + 1{,}234`.
  Shown: 4 (as "4 places" label), 10,000 (1,234 already shown).
- L1: row `10{,}000 = 9{,}999 + 1`. Shown: 10,000, 9,999, 1.
- L2: row `9{,}999 = 11 \times 909`; small "all 11s!" tag. Shown: 9,999, 11, 909.
- L3: row `1{,}234 \times 10{,}000 = 1{,}234 \times 9{,}999 + 1{,}234`; the `1{,}234 \times 9{,}999` part goes grey
  with a label "pile of 11s" and fades; the `+ 1{,}234` stays bright ("plain block"). No new numbers.
- L4: chips `leaves 2` under each of the two tiles, then `2 + 2 = 4` "two blocks leave 4". Shown: 2, 2, 4.
- L5: the strip returns with several tiles; each tile gets its own `leaves 2` chip one by one (stepping left, not all at
  once); a "× 10,000 per slide" arrow between tiles. Shown: 2, 10,000.

## sol1-count (3 lines)
- L0: brace "25 blocks", row `25 \times 2 = 50`. Shown: 25, 2, 50.
- L1: note "remainder must be < 11"; row `50 = 4 \times 11 + 6` with `4 \times 11` labelled `44`. Shown: 11, 4, 44, 6.
  (The 6 here is shown as part of the row; that's fine because it's said on this line. Don't badge it yet.)
- L2: answer badge **D · 6** after the short pause, chime at the END. Strong motion beat #1. Shown: 6.

## sol2, chapter "Solution 2: the plus-minus trick" (7 lines). Left: a short strip / place-value chart; right: rows.
- L0: title chip "plus and minus signs"; row `10 = 11 - 1` → tag "each ten acts like −1". Shown: 10, 11, 1.
- L1: rows `100 = 99 + 1`, `99 = 9 \times 11` → tag "each hundred acts like +1". Shown: 100, 99, 1, 9, 11.
- L2: row/tag "1,000 = ten hundreds → flips back to −1" (write it in words + `10 \times 100`, don't show 1,001); then the
  place-value chart: columns "ones, tens, hundreds, thousands, …" with signs `+ − + −` dropping in from the right
  (ones first). Shown: 1,000 (or "thousand"), 10, 100 (as "ten hundreds").
- L3: one tile `1 2 3 4` with signs above (right to left `+4 −3 +2 −1`); row `4 - 3 + 2 - 1 = 2`, tick "same as before".
  Shown: 4, 3, 2, 1, 2.
- L4: the strip with signs over 2–3 tiles: every tile begins `+` at its right end (highlight each tile's ones-end `+`);
  each tile gets a `2` chip. Shown: 4 (label "4 digits per block"), 2.
- L5: rows `25 \times 2 = 50`, `50 \to` "leaves 6", tick "same answer". Shown: 25, 2, 50, 6.
- L6: tip card "Dividing by 11? Read from the right: + − + −. Negative total? Add 11s." Shown: 11.

## sol3, chapter "Solution 3: chunks of two" (4 lines)
- L0: tag "each hundred acts like +1"; the strip's digits regroup into two-digit chunks `12 | 34 | 12 | 34 …`, all with
  green `+`. No numbers besides the chunks (100 and 1 are in the tag text: shown).
- L1: one block `12 | 34`; row `12 + 34 = 46`. Shown: 12, 34, 46.
- L2: row `25 \times 46 = 1{,}150`. Shown: 25, 46, 1,150.
- L3: rows `11 \times 104 = 1{,}144`, `1{,}150 - 1{,}144 = 6`, tick "6 again". Shown: 11, 104, 1,144, 6.

## traps (8 lines). Red trap cards, choice chip at the card's left. Strike the WHOLE equation (result included).
- L0: card A `0`: chunks `12 | 34 | 12 | 34` with ALTERNATING red signs (`+34 −12 +34 −12` from the right). No new numbers.
- L1: row `34 - 12 = 22`. Shown: 34, 12, 22.
- L2: row `22 \times 25 = 550 = 11 \times 50` → "leaves 0". Shown: 22, 25, 550, 11, 50.
- L3: the red minus signs flip to green plus (all chunks `+`); strike the whole card A rows incl. `= 550 = 11 \times 50`
  and "leaves 0". Show `100 → +1` tag. Shown: 100 (in tag), 1.
- L4: card B `2`: one tile with `leaves 2`, then the other 24 tiles ghost in behind it with "×25 blocks!". Strike `2`.
  Shown: 2, 25.
- L5: card C `4`: the last digit `4` circled on the strip; "÷10 → last digit" OK, "÷11 → NOT last digit"; strike.
  Shown: 4, 10, 11.
- L6: card E `9`: ONE tile with signs started on the LEFT (`+1 −2 +3 −4`); row `1 - 2 + 3 - 4`. Shown: 1, 2, 3, 4.
- L7: row `= -2`, `-2 + 11 = 9`; strike the whole row (incl. `= 9`); arrows "start at the ones digit" + "count every
  block". Shown: 2 (as −2), 11, 9.

## variant (2 lines, chapter "Your turn: 2468 on repeat")
- L0: new card "A 60-digit number is made by writing 2468 over and over: 24682468…2468." New strip with `2468` tiles,
  brace "60 digits". Shown: 60, 2468.
- L1: card line "What is the remainder when it is divided by 11?" Shown: 11.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible. No choices.

## variant-answer (4 lines, chapter "2468 on repeat: the answer")
- L0: row `60 \div 4 = 15`, brace "15 blocks". Shown: 60, 4, 15.
- L1: one tile with signs from the right; row `8 - 6 + 4 - 2 = 4`. Shown: 8, 6, 4, 2, 4.
- L2: row `2{,}468 = 11 \times 224 + 4` (check). Shown: 2,468, 11, 224, 4. (Don't show 2,464; it isn't said.)
- L3: rows `15 \times 4 = 60`, `55 = 5 \times 11`, then "leaves 5" after the short pause; green badge **5**, chime at END.
  Shown: 15, 4, 60, 55, 5, 11, 5.

## recap (3 lines, chapter "Recap")
- L0: card "Split a long repeating number into blocks." + the strip of tiles. No numbers.
- L1: three steps with icons: ① one block leaves ? ② a slide does ? ③ count the blocks. No numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep slicing!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Too Long to Divide?"** (the words "Too Long" can be in red), with a smaller sub-tag `÷ 11`.
- Figure: big digit strip `1234 1234 1234 … 1234` (tinted tiles), a brace "100 digits", and a big `÷ 11` badge with a "?".
  Optional small keyboard corner. Never 6, any choice value, "leaves …" chips or a caption.

## meta.json text (step 7 format)
- **title** (59 chars): `100 Digits of 1234 ÷ 11: What's Left? | AMC 8 Number Theory`
- **description**:
  ```
  Write 1234 over and over until the number is 100 digits long. What's the remainder when you divide it by 11?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on remainders and divisibility by 11 with a repeating-digit number, solved block by block, with the alternating-sign test, and with two-digit chunks. (Level 5 of 5)
  Vantee solves it three ways, explains every wrong choice, and gives you a 2468 variant to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A 100-digit number is made by writing 1234 over and over. What is the remainder when it is divided by 11? Comment your answer before you watch the solution!`
