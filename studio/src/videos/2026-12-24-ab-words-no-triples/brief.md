# Build brief: 2026-12-24-ab-words-no-triples

Question `amc_practice_amc8_counting_template:c1-692` (level 4). Answer **26** (index 2, third choice). Variant answer **48**.
Nearest by wording: `2026-12-15-every-a-needs-b` (different problem). Real cousins: `2026-10-30-no-three-in-a-row` (same rule on 8 coins, as a probability) and
`2026-11-29-no-three-heads`: publish far apart, and don't copy their coins; use letter tiles. New scenes.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No bank figure; nothing to scale.

Prompt (verbatim): "A \(6\)-letter word uses only the letters A and B, and never has the same letter three times in a row. How many such words are there?"
Choices, in order: 13, 24, 26, 32, 64.

**Letter collision:** A and B are the word's letters. The choices are five value chips WITHOUT letters, everywhere. A tiles green `#0cc281`, B tiles violet `#7b61ff`.

## Not on screen too early
- Blocks (cuts, "single", "double") not before sol1-rule. 26 (or a tick on its chip) not before sol1-table L3; L2 shows `16 + 10 = ?`.
- 48 not before variant-answer L4; L3 shows `26 + 14 + 8 = ?`. Variant and try2 cards show the question only.

## Scenes
- **intro**: two big tiles A and B, then six empty slots.
- **question**: L0 prompt card and value chips come up. L1 marks "6-letter", "A and B". L2 marks "never ... three times in a row". L3 chips pulse as read.
- **asked**: L0 tiles `A A B A B B`, green tick. L1 tiles `A B B B A A`, red bracket under the three B's, cross.
- **try1**: prompt card, chips, countdown.
- **sol1-start**: table "letters / good words" with columns 1-6. L1 tiles A; B; fill 2, then AA AB BA BB; fill 4.
- **sol1-rule**: L0 a word with its last block boxed. L1 `A A B A | B`: the last B slides off. L2 it slides back, always the other letter. L3 `A B A | B B`: both slide off.
  L4 they slide back. L5 rule bar over the table: two arrows from the two previous cells into the next.
- **sol1-table**: L0 `4 + 2 = 6`, side note `8 - 2 = 6` (AAA, BBB struck). L1 `6 + 4 = 10`, `10 + 6 = 16`. L2 `16 + 10 = ?`. L3 `26`, chip green, confetti.
- **sol2-blocks**: L0 `A A B A B B` is cut at each change. L1 sizes 2 1 1 2 under the blocks. L2 the sizes plus a switch "first letter: A / B" rebuild the word (flip shows the swapped word). L3 "sizes add to 6".
- **sol2-count**: four rows of grey bars (short = 1, long = 2). L0 1+1+1+1+1+1 : 1 pattern; 2+2+2 : 1 pattern. L1 the long bar steps through 5 places. L2 four blocks, `4 x 3 / 2`.
  L3 two doubles swap, nothing changes; `6`. L4 `1 + 5 + 6 + 1 = 13` with "starts with A / B". L5 `2 x 13 = 26`.
- **traps**: L0 `13`, "first letter?". L1 `2 x 2 x 2 x 2 x 2 x 2 = 64`. L2 `64 / 2 = 32`, "just a guess". L3 `26 - 2 = 24`, the row 2+2+2 greyed out. L4 tiles `A A B B A A` and `B B A A B B`, green ticks.
- **variant**: six empty slots; `A A A` tick, `A A A A` cross. **try2**: same card.
- **variant-answer**: L0 three arrows into the next cell. L1 table 2, 4, 8. L2 `8 + 4 + 2 = 14`, `14 + 8 + 4 = 26`. L3 `26 + 14 + 8 = ?`. L4 `48`.
- **recap**: L0 a word cut into blocks. L1 "patterns x 2 first letters". L2 `<SignOff start={at(scene, 2, 0.6)} text="Keep the pattern going!" />`.

## Traps in one line each
13: forgets the first letter (bank note). 24: misses the pattern 2+2+2. 32: guesses "half of 64". 64: ignores the rule (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Can You Spell Them All?"** ("All?" red); figure: tiles A and B above six empty slots with a small `AAA` struck in red. No counts, no cuts.
