# Build brief: 2026-11-29-three-prime-products

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-387` (difficulty 5, concept number_theory).
Answer **14** = **choice D** (index 3). Variant (50 to 100) answer **3**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus 4 caption overrides in `captions`). Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many whole numbers from \(100\) to \(200\) are the product of three
different prime numbers?"  Choices (in order, lettered A–E): 11, 12, 13, 14, 16.

**No figure** (bank has no SVG). Visuals: a "prime factory" row `small × middle × big` (three slots), a horizontal
**range bar 100 ⟶ 200** (labels 100 and 200 only, ticks unlabeled; a found number drops onto it as a dot with its value
when it is said), product rows, and group columns. Nothing is a length or area, so no to-scale concern; just keep the
range bar linear and never show a running count on it before sol1-threes L5.

Hook pattern: **one-line story with a person** ("Dev multiplies three different primes. How many results land from one
hundred to two hundred?"). No size claim, no method, rules out no choice. Trap-first is out (12, 13, 16 sit next to 14).

## TTS notes
- "Dev" (intro L1) must be heard as "Dev", not "Dave"/"Deb". If `--check` mishears, use "Devin" and list the change.
- "BIGGEST" (sol2 L1) is capitalised for emphasis. "Choice A, eleven, …" style: keep the comma after the letter.
- Long product lines: if a three-digit number drops a word, give it a noun ("the number one hundred five").

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L2 shows the card, L3 the choices; the intro is
  one line, ~6–7 s).
- Never show 14, a ✓ on choice D, a "5 + 4 + 2 + 3" row, or a total count of found numbers before sol1-threes L5.
  Group subtotals (5, 4, 2, 3) appear only on the lines that say them.
- Pre-pause scenes (intro, question, asked, try1) show no in-range product (no 102, 105, …). The only products allowed
  there: 116 = 2 × 2 × 29 (struck, "repeat") in asked L2. Intro example card: `? × ? × ?` slots only.
- Variant: never show 3 as a count, a "3 numbers" badge, or a count/total row before variant-answer L5. The three found
  products (66, 78, 70) appear as dots on a 50 ⟶ 100 range bar, not as a numbered column. variant + try2 cards show only the
  variant question (no choices).
- Shown == said: each line's numbers below are the full set of NEW numbers on screen for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\times`, not "·". No "mod", no "≡".
- Reveals (sol1-threes L5 "Fourteen!", variant-answer L5 "Three numbers!"): chime at the END of the line; strong motion
  beat only there.
- Trap cards in error red `#ef4343`; the correct count in success `#21c45d`. Primes in the "big" slot in secondary
  `#7b61ff`, fixed small pair in primary `#0cc281`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three tiles `? × ? × ?` labelled "3 different primes" above, an arrow down to the range bar 100 ⟶ 200 with a
question mark hovering over it. A small "Dev" name chip by the tiles. Numbers: 3 (in text), 100, 200.

### question, 3 lines
- L1 ("Hi, I'm Vantee."): tiles + bar shrink to the top; the prompt card fades in.
- L2: full prompt card with an "AMC 8-style" chip on it (the narration no longer says it) (highlight "from 100 to 200" and "three different prime numbers" as said). Numbers: 100, 200, 3.
- L3: choice row A 11, B 12, C 13, D 14, E 16, chips in as each value is said.

### asked, 2 lines
- L1: a "Primes" strip: 2, 3, 5, 7, 11, … ; a small grey "1" chip with a red "not prime" tag. Numbers: 2, 3, 5, 7, 11, 1.
- L2: row `2 × 2 × 29 = 116`, the second 2 red, tag "repeat", then the row struck. Numbers: 2, 29, 116.

### try1 (pause, hold 5)
`<PauseCard>`, `<Countdown seconds={5}>`, the prompt card + choice row visible.

### sol1-setup (chapter "Solution 1: smallest primes first"), 3 lines
- L1: three slots labelled small < middle < big. Numbers: none (3 in "three primes" may show as the slot count).
- L2: row `5 × 7 × 11 = 385` with red "> 200". Numbers: 5, 7, 11, 385.
- L3: "small = 2 or 3"; the small + middle slots get a green "fixed" bracket, the big slot a "?" in purple.
  Numbers: 2, 3.

### sol1-twos, 9 lines
Left: group column "2 × 3 = 6" etc.; right: the range bar 100 ⟶ 200 with dots dropping on as numbers are named.
- L1: group header `2 × 3 = 6`, row `6 × big`. Numbers: 2, 3, 6, 100, 200.
- L2: rows `6 × 13 = 78` (grey, left of the bar, "too small"), `6 × 17 = 102` (green, dot on bar). Numbers: 6, 13, 78, 17, 102.
- L3: prime chips 17, 19, 23, 29, 31 light up green one by one; as each lights, an UNLABELED dot drops onto the range
  bar (a dot isn't a number; the products 114, 138, 174, 186 are not shown as values, they aren't said until sol2).
  Numbers: 17, 19, 23, 29, 31.
- L4: row `6 × 37 = 222` red "too big"; group badge "5". Numbers: 6, 37, 222, 5.
- L5: group header `2 × 5 = 10`; row `10 × 7 = 70` grey "too small". Numbers: 2, 5, 10, 7, 70.
- L6: chips 11, 13, 17, 19 green, each dropping an UNLABELED dot on the bar; row `10 × 23 = 230` red; badge "4". Numbers: 11, 13, 17, 19, 10, 23, 230, 4.
- L7: header `2 × 7 = 14`; rows `14 × 11 = 154`, `14 × 13 = 182`, dots on bar. Numbers: 2, 7, 14, 11, 154, 13, 182.
- L8: row `14 × 17 = 238` red; badge "2". Numbers: 14, 17, 238, 2.
- L9: header `2 × 11 = 22`; row `22 × 13 = 286` red; the whole "small = 2" block gets a grey "done" tag. Numbers: 2, 11, 22, 13, 286.

### sol1-threes, 5 lines
- L1: header `3 × 5 = 15`; row `15 × 7 = 105` (dot on bar). Numbers: 3, 5, 15, 7, 105.
- L2: rows `15 × 11 = 165`, `15 × 13 = 195`; badge "3". Numbers: 15, 11, 165, 13, 195, 3.
- L3: header `3 × 7 = 21`; row `21 × 11 = 231` red; "done". Numbers: 3, 7, 21, 11, 231.
- L4: the four badges line up: `5 + 4 + 2 + 3 =` (no total yet). Numbers: 5, 4, 2, 3.
- L5: `= 14` appears big in green, choice D chip turns green with ✓. Chime at line end. Numbers: 14.

### sol2 (chapter "Solution 2: biggest prime first"), 9 lines
Columns keyed by the biggest prime; the range bar stays (now all 14 dots may show, faint, since the answer is out).
- L1: header "sort by the BIGGEST prime". No numbers.
- L2: column "7": `2 × 3 × 7 = 42`, `2 × 5 × 7 = 70` grey "too small", `3 × 5 × 7 = 105` green. Numbers: 7, 42, 70, 3, 5, 105 (2 in the rows is fine: the factors).
- L3: column "11": `66` grey; `110`, `154`, `165` green. Numbers: 11, 66, 110, 154, 165.
- L4: column "13": `130`, `182`, `195`; badge "3". Numbers: 13, 130, 182, 195, 3.
- L5: note "17 and up: only 6 or 10 fit" (14 × 17 = 238 too big may show small); column "17": `102`, `170`.
  Numbers: 17, 6, 10, 102, 170.
- L6: column "19": `114`, `190`. Numbers: 19, 114, 190.
- L7: columns 23, 29, 31 with "1 each", then `138`, `174`, `186` under them as said. Numbers: 23, 29, 31, 1, 138, 174, 186.
- L8: column badges 1, 3, 3, 2, 2, 3 (the last 3 brackets the 23/29/31 group) → `= 14` green. Numbers: 1, 3, 2, 14.
- L9: "When to use it" pill: "As a check: a second sort catches misses". No numbers.

### traps (chapter "Common traps"), 5 lines
One red card per wrong choice, headed by letter + value; the voiced card full opacity, others dimmed.
- L1 (A 11): `14 − 3 = 11` with the three rows 15 × 7, 15 × 11, 15 × 13 shown as "left out" (all-odd group), each as said.
  Numbers: 11, 15, 7, 13.
- L2 (B 12): `14 − 2 = 12`, rows 14 × 11, 14 × 13 "left out". Numbers: 12, 14, 11, 13.
- L3 (E 16): `14 + 2 = 16`, those two rows shown doubled with a red "×2"; then a green "small < middle < big → each one once".
  Numbers: 16, 2.
- L4 (C 13): sol2's columns with column "7" greyed out; 105 struck "missed"; `14 − 1 = 13`. Numbers: 13, 11, 105.
- L5 ("Last trap: …"): tag "1 isn't prime", then row `1 × 2 × 53 = 106` with the 1 in red, row struck. Numbers: 1, 2, 53, 106.

### variant (chapter "Your turn: fifty to one hundred"), 1 line
Card: "How many whole numbers from 50 to 100 are the product of three different primes?" + range bar 50 ⟶ 100. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer (chapter "Fifty to one hundred: the answer"), 5 lines
- L1: header `2 × 3 = 6`; `6 × 11 = 66`, `6 × 13 = 78` (dots on the 50–100 bar). Numbers: 2, 3, 6, 11, 66, 13, 78.
- L2: `6 × 7 = 42` grey, `6 × 17 = 102` red. Numbers: 6, 7, 42, 17, 102.
- L3: header `2 × 5 = 10`; `10 × 7 = 70` (dot); then `14 × 11 = 154` and `15 × 7 = 105` red "> 100". Numbers: 2, 5, 10, 7, 70, 14, 11, 154, 15, 105, 100.
- L4: the three dots pulse (no count). No numbers.
- L5: green badge "3 numbers" + chime at line end. Numbers: 3.

### recap (chapter "Recap"), 3 lines
- L1: card "Write the 3 primes in order. Fix the 2 smallest." Numbers: 3, 2.
- L2: card "Count the big primes that land in range. Stop when even the smallest products are too big." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun prime hunting!" />`.

## Title + thumb options
1. Products of 3 Primes in 100–200? | AMC 8 Number Theory (54) / thumb "Like 2 × 3 × 17?"  **← picked**
2. p × q × r From 100 to 200: How Many? | AMC 8 Number Theory (58) / "Count Them All?"
3. Three Primes Multiplied, 100 to 200? | AMC 8 Number Theory (58) / "Dev's Big Hunt"
4. Product of 3 Different Primes, 100–200? | AMC 8 Number Theory (61, over) / "How Many Fit?"
5. Dev's 3 Primes: How Many Land in 100–200? | AMC 8 Number Theory (63, over) / "Find Them All?"
Picked 1 over 2: it carries the search words "products" and "primes" (query test: "AMC 8 product of three primes",
"product of three different primes between 100 and 200"), and the thumb's 2 × 3 × 17 (=102, one member, not the count)
shows the idea without repeating any title word.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Like 2 × 3 × 17?"**. Figure: three big prime tiles 2 × 3 × 17 (green, green,
purple) over the range bar 100 ⟶ 200 with a few "?" dots. Never 14, no choice row, no count.

## meta.json
Written at `videos/2026-11-29-three-prime-products/meta.json`; the builder adds chapter lines from `tts.py` before
"Sound effects".
