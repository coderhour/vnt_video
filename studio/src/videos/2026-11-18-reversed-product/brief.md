# Builder brief: 2026-11-18-reversed-product

Question `amc_practice_amc8_mock_test_template:c2-138` (no bank figure). Answer **C = 4** (n = 11, 12, 21, 22; products 121, 252, 484).
Variant (n times n) answer **3** (n = 11, 22, 26; squares 121, 484, 676).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). `caption_digits: true` (one caption override for the x y y x line).

Choices (letters fixed): A 2, B 3, C 4, D 6, E 8.
Hook pattern: surprise (12 × 21 is a palindrome, 13 × 31 is not).

## Global rules
- Never show 4 as the answer (no badge, no C highlight, no "4 numbers" count) before `sol1-four` L8. The survivor list
  121, 252, 484 appears at `sol1-three` L6; the n list 11, 12, 21, 22 appears only at `sol1-four` L8.
- Variant: never show 26, 676, or "3" anywhere before `variant-answer` L4 (26, 676) / L5 (the 3). Nothing before the `try2` pause hints at squares.
- No figure to measure in this video (pure number theory), so nothing needs drawing off-scale. Just never let a readout/ticker pass
  through an answer value.
- Central objects:
  - **Digit tiles**: rounded square tiles (~120 px, digits ≥ 72 px). Tens digit = primary `#0cc281`, ones digit = secondary `#7b61ff`.
    Reversal = the two tiles swap along arcs (tens over the top, ones underneath), never a dissolve. For letters, tile `a` is green,
    `b` is purple, in every scene.
  - **Product rows**: KaTeX `12 \times 21 = 252`, with a mirror check: a small "read backwards" arrow under the product, then ✓
    (success `#21c45d`) or ✗ (error `#ef4343`).
  - **Column board** (sol2, variant): three boxes labelled `hundreds | tens | ones` (labels ≥ 40 px grey, contents ≥ 56 px).
- Math ≥ 48 px, stage above y ≈ 860, longest row ends before x ≈ 1880. Red only for ✗ / trap cards; green `#21c45d` for the answer.
- Use `\times` for "times". Write squares as `33 \times 33` (not 33²), since the narration always says "times".
- SFX: soft chime at the END of `sol1-four` L8 and `variant-answer` L5; ticks on the two pause cards.

## intro (1 line) — chapter "The question"
- L0: from frame 0, tiles `1 2` swap to `2 1`; row `12 \times 21 = 252` with mirror arrow and green ✓ on "a palindrome".
  Then below: tiles `1 3` → `3 1`, row `13 \times 31 = 403`, red ✗ on "Four hundred three". Numbers shown: 12, 21, 252, 13, 31, 403.

## question (4 lines)
- L0: Question card: "A two-digit number n has no zero digit." Tiles `a b`. Mark-sweep "no zero digit".
- L1: "m = n with its digits reversed. For how many such n is n × m a palindrome?" Tiles `a b` → `b a` labelled n and m.
  Mark-sweep "how many", "palindrome".
- L2: Choices row A–E: `2, 3, 4, 6, 8`, each chip popping on its spoken letter.
- L3: "Hi, I'm Vantee." Keep the full question + choices on screen (no new visuals).

## asked (2 lines)
- L0: example `565` with a mirror arrow (5 ↔ 5, 6 in the middle) and the word "palindrome = same both ways".
- L1: two tiles labelled `n = 12` and `n = 21` as two separate counter slots ("count numbers n, not products"). Show no product and
  no ✓ here (12's product was in the hook; don't re-show 252 since this line doesn't say it).

## try1 (pause, hold 5) — PauseCard `<Countdown seconds={5}>` with the question + choices visible.

## sol1-size — chapter "Solution 1: sort by size" (3 lines)
- L0: title "Sort the products by size".
- L1: a horizontal number line from 121 to 9801: left end `11 \times 11 = 121`, right end `99 \times 99 = 9801`.
- L2: the line splits at 1000 into two zones: "3 digits" (left, 121–999) and "4 digits" (right, 1000–9801). Numbers shown: 1000 is
  implied by "three digits or four", so label the zones in words only, no "1000" tick.

## sol1-three (7 lines) — a table, left panel, rows added per line; right side a "too big" shelf
- L0: note `12 \times 21 = 21 \times 12` → "list each pair once, smaller digit first".
- L1: header "smaller digit 1"; rows `11 \times 11 = 121`, `12 \times 21 = 252`.
- L2: rows `13 \times 31 = 403`, `14 \times 41 = 574`, `15 \times 51 = 765`, `16 \times 61 = 976` (popping on each product word).
- L3: on the "too big" shelf (greyed, struck): `17 \times 71 = 1207` with tag "≥ 1000". Strike the whole row incl. result.
  Tag "bigger digits → bigger" (no further numbers).
- L4: header "smaller digit 2"; rows `22 \times 22 = 484`, `23 \times 32 = 736`.
- L5: too-big shelf: `24 \times 42 = 1008`; then `33 \times 33 = 1089` with tag "both digits 3+ → at least 1089".
- L6: run the mirror check down the 8 table rows (not the shelf): ✓ on 121, 252, 484; ✗ on 403, 574, 765, 976, 736.
  The table must have exactly 8 rows (traps E refers to "all eight pairs on our three-digit list").
  Keep 11, 12, 22 rows' ✓ visible; don't show a count.

## sol1-four — chapter "Solution 1: four digits" (9 lines)
- L0: four tiles `x y y x` (x tiles one colour, y tiles another); row `xyyx = 1001x + 110y` (caption override already set).
- L1: `1001 = 11 \times 91`, `110 = 11 \times 10`; then `xyyx = 11 \times (91x + 10y)` with tag "multiple of 11".
- L2: card "11 is prime: 11 goes into n × m → 11 goes into n or into m".
- L3: chips `11, 22, 33, 44, 55, 66, 77, 88, 99` (all nine, so the "both digits match" claim is visible); tag "m = n".
- L4: `11 \times 11`, `22 \times 22` chips go grey with tag "3 digits (done)"; then list header `33 \times 33 … 99 \times 99`.
- L5: rows `33 \times 33 = 1089`, `44 \times 44 = 1936`, `55 \times 55 = 3025`, `66 \times 66 = 4356`.
- L6: rows `77 \times 77 = 5929`, `88 \times 88 = 7744`, `99 \times 99 = 9801`. Red ✗ on all seven on "Not one palindrome!".
  (Note 7744 and 1089/9801: make the mirror arrow visibly fail on each; don't animate a ✓ flicker.)
- L7: the survivors 121, 252, 484 return with their pairs; the n chips `11, 12, 21, 22` light up green one by one.
- L8: Answer reveal (strong motion beat): choice row returns, C = 4 gets the green `Answer` badge. Chime at line end.

## sol2 — chapter "Solution 2: multiply in columns" (8 lines)
- L0: title "Multiply in columns (carry later)".
- L1: tiles n = `a b`, m = `b a` (a green, b purple), stacked like long multiplication.
- L2: column board fills: ones `a×b` (show as `b \times a`), hundreds `a \times b`, a "=" link between the two outer boxes
  ("the same!"), then tens `a \times a + b \times b`.
- L3: mirror arrows over the board: outer boxes match; tag "no carry → palindrome".
- L4: tag "no carry: a × a + b × b ≤ 9". Rows: `1 \times 1 + 1 \times 1 = 2` (n = 11), `1 \times 1 + 2 \times 2 = 5` (12, 21),
  `2 \times 2 + 2 \times 2 = 8` (22). Small note "any digit 3+ gives 10 or more".
- L5: board for 13 × 31: `3 | 10 | 3`; the 1 of the 10 travels left into the hundreds box: `4 | 0 | 3` → `403`, red ✗.
  Keep the board true after the carry (show the carried 1 as its own small chip added to the 3, then the result 4).
- L6: highlight: the carry arrow points only LEFT, into the hundreds box; the ones box never changes → "ends can't match"
  (label "3-digit products").
- L7: two chips: "Columns → find winners fast", "Size check (Solution 1) → nothing else sneaks in".

## traps — chapter "Common traps" (5 lines). Trap cards: red border + ✗, one per line, value big.
- L0: card A `2`: chips 12, 21 kept; chips 11, 22 slide in with "count too!".
- L1: card B `3`: three products `121, 252, 484`; on "two numbers", 252 splits into arrows to 12 and 21.
- L2: card D `6`: tens box holding `10` with "if you let it stay" ✗; chips 13, 31 added to 11, 12, 21, 22 (six chips).
  Show `1 \times 1 + 3 \times 3 = 10`. Don't show 403 again (not said).
- L3: card E `8`: the 8-row three-digit table (mini), all rows highlighted, no ✓/✗, tag "never read backwards".
- L4: habit card (neutral, not red): "Multiply in columns. Watch every carry."

## variant — chapter "Your turn: n times n" (1 line)
- L0: question card: "Two-digit n, no zero digit. For how many n is n × n a palindrome?" Tiles `a b` × `a b`. No choices.

## try2 (pause, hold 5) — PauseCard `<Countdown seconds={5}>` with the variant card visible.

## variant-answer (6 lines)
- L0: column board: hundreds `a \times a`, tens `2 \times a \times b`, ones `b \times b`.
- L1: tag "no carry: ends match → a = b"; then "2 × a × a ≤ 9" → chips `11`, `22`. (Don't show their squares yet.)
- L2: "carries can surprise us" tag, then two zones like sol1-size: "4 digits": `11 | n×n` → `n = 33 … 99` chips with ✗ and tag "checked in Solution 1".
- L3: "3 digits" zone: tiles 11–19, 21–29, 31 (19 tiles; 20 and 30 shown faded/struck as "has a zero");
  `32 \times 32 = 1024` on the too-big shelf.
- L4: three tiles light up green: `11 \times 11 = 121`, `22 \times 22 = 484`, `26 \times 26 = 676` (the 26 one last, bigger).
  Show only these three squares (the other 16 tiles go grey, no squares written).
- L5 (the line "So the answer is three!..."): green answer badge **3**; board for 26 × 26: `4 | 24 | 36` with tag "carries, still a palindrome".
  Chime at line end. (Only show the 4 | 24 | 36 board here if it fits; otherwise just tag 26 "carries".)


## recap — chapter "Recap" (2 lines)
- L0: card: "n × reverse: columns are a mirror" / "no carry → always a palindrome" / "carries → check by size".
- L1: `<SignOff start={at(scene, 1, 0.1)} text="Happy multiplying!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Flip It. Multiply. Palindrome?"**
- Figure: big tiles `1 2` with a curved swap arrow to `2 1`, row `12 \times 21 = 252` ✓, and below `13 \times 31 = ?` in red.
  Never 4, never 11/22, no choices row.

## meta.json (videos/2026-11-18-reversed-product/meta.json)
- title (59 chars): `12 × 21 = 252 Works. Why Not 13 × 31? | AMC 8 Number Theory`
- description:
  ```
  Reverse a two-digit number and multiply the two: for how many numbers does the product read the same backwards?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on palindromes and reversed digits, solved by sorting the products by size and multiplying in columns. (Level 5 of 5)
  Vantee checks every three-digit product, uses a multiple-of-11 trick for four digits, and shows why carries matter.
  Then try the variant: when is n times n a palindrome?

  <chapter lines from tts.py>
  ```
- pinned_comment: `A two-digit number n has no zero digit, and m is n with its digits reversed. For how many such n is n × m a palindrome: 2, 3, 4, 6 or 8? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_mock_test_template:c2-138`, posts `[]`, no status.
