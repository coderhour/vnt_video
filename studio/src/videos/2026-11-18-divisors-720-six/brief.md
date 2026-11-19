# Build brief: 2026-11-18-divisors-720-six

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-167` (difficulty 5). Answer **4, choice C**
(the divisors 12, 18, 20, 45). Variant (divisors of 720 with exactly EIGHT divisors) answer **3** (24, 40, 30).
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. No bank figure: number theory, so the visuals
are prime tiles, a divisor row, "shape" cards and a slot table (defined below).

Bank prompt (verbatim on the question card): "How many positive divisors of 720 have exactly 6 positive divisors
themselves?" Choices (letters fixed): A 2, B 3, C 4, D 5, E 6.

Hook pattern: **trap-first** (choice E, 6, from pairing the primes 2, 3, 5 as "square one, times another").

## Global rules
- Never show "4" as the answer, a C badge, a ✓ on choice C, or the four-item list 12, 18, 20, 45 as complete before
  `sol1-check` L6. Values 12 and 20 appear on L4, 18 and 45 on L5 (that's fine; no count chip until L6).
- Never show the variant's answer 3 or the values 24, 30, 40 before `variant-answer` L4–L6. The variant card shows only
  the question (720, "exactly 8 divisors").
- Never show 50 or 75 before traps L5.
- No "d(n)", no "τ", no "#", no "mod", no "!". Write "divisors" in words. Powers like `2^5` are OK on screen as a small
  grey tag under the spoken form, but the big row follows the voice ("two to the fifth" → `2^5 = 32` is fine since the
  voice says it; "four twos" → a row of four blue 2-tiles, with `2^4` small grey under it).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, use `\times` not `·`, longest row ends before x ≈ 1880. One idea per row.
- Shown == said: the "Numbers" listed per line are the full set of NEW numbers for that line.
- Every strike-through strikes the whole row (factors AND result), so no false equation stays on screen.
- Answer reveals (sol1-check L6, variant-answer L4): chime at the END of the line.

## Colors (one meaning each, whole video)
- Prime tiles: 2 = blue, 3 = amber, 5 = pink. Same in every scene.
- Violet `#7b61ff`: "shape" cards (the two shapes) and slot caps.
- Green `#0cc281` / success `#21c45d`: divisors that work (12, 18, 20, 45, and 32 in the variant), surviving rows, ✓.
- Red `#ef4343`: traps, ✗, struck rows, "out".

## Figure T (prime tiles)
Rounded squares (~110 px, digit 64 px): blue "2", amber "3", pink "5". A number = a row of tiles with its value to the
left ("720 =" then tiles). A "pick" is shown by lifting/ringing tiles green while the rest dim.

## Figure S (slot table)
Three column slots headed by tiles: blue "twos + 1", amber "threes + 1", pink "fives + 1". Under each header a violet cap
chip: "≤ 5", "≤ 3", "≤ 2". Nine rows, each `a × b × c = 6`, in this order (top to bottom):
1. 6 × 1 × 1
2. 1 × 6 × 1
3. 1 × 1 × 6
4. 3 × 2 × 1
5. 2 × 3 × 1
6. 3 × 1 × 2
7. 1 × 3 × 2
8. 2 × 1 × 3
9. 1 × 2 × 3
Row height ~70 px (rows y ≈ 200–830, number text 52 px) in the left/center (x 200–1100). The result column on the right
(x ≈ 1200–1700) stays empty until sol2 L8, then fills for the four survivors: row 4 → `2 \times 2 \times 3 = 12`,
row 5 → `2 \times 3 \times 3 = 18`, row 6 → `2 \times 2 \times 5 = 20`, row 7 → `3 \times 3 \times 5 = 45`
(tile-colored digits). If nine rows + results don't fit with 52 px text, put the table in two columns (rows 1–5 | 6–9).

## Scenes

**intro** (chapter "The question", 1 line, hold 0.3): on screen from frame 0
- L1 "720" big at top center, then three tiles 2, 3, 5 under it, labelled "the primes in 720" (NOT "720 =": it must not read
  as 720 = 2 × 3 × 5; the real row, four 2s, two 3s, one 5, first appears in sol1-check). As "pair up" is said, six small cards fan out, each
  "square one, times another": `2 \times 2 \times 3`, `2 \times 2 \times 5`, `3 \times 3 \times 2`, `3 \times 3 \times 5`,
  `5 \times 5 \times 2`, `5 \times 5 \times 3` (products NOT shown, so 50/75 and the answer stay hidden). On "six" a chip
  "6" appears; on "trap" it gets a red outline + small red "trap?" tag. Numbers: 720, 6 (and the prime digits 2, 3, 5 on tiles).

**question** (same chapter): full question card + choice chips up at scene start (≈ 5 s).
- L1 "Hi, I'm Vantee." nothing new.
- L2 small "AMC 8-style" pill on the card.
- L3 Mark-sweep "divisors of 720" and "exactly 6 positive divisors themselves". Numbers: 720, 6.
- L4 choice chips pulse as read (A 2, B 3, C 4, D 5, E 6).

**asked** (card shrinks to a top strip with the choices)
- L1 row `12 \times 60 = 720`, 12 ringed green "divisor". Numbers: 12, 60, 720.
- L2 goal chip: "divisors of 720 with exactly 6 divisors". Numbers: 720, 6.

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-recipe** (chapter "Solution 1: six-divisor shapes")
- L1 big "12" center-left with a violet chip "6 divisors?". Numbers: 12, 6.
- L2 divisor row of 12 appears one chip at a time as read: 1, 2, 3, 4, 6, 12; then count chip "6 ✓" green. Numbers: 1, 2, 3, 4, 6, 12.
- L3 row `12 = 2 \times 2 \times 3` as tiles (two blue, one amber). Numbers: 12, 2, 3.
- L4 under the blue tiles a pick column "0, 1, 2" + chip "3 options"; under the amber tile "out / in" + chip "2 options".
  Numbers: 0, 1, 2, 3 (options), 2 (options).
- L5 row `3 \times 2 = 6`; then a rule card (violet border): "Recipe: add 1 to how many times each prime appears, then multiply."
  Keep the rule card visible (small, top-right) through sol2. Numbers: 3, 2, 6, 1.

**sol1-shapes**
- L1 two violet shape cards side by side: left "6", right "3 × 2". Numbers: 6, 3, 2.
- L2 left card fills: "one prime, 5 times" + five blue tiles + `2^5 = 32`. Numbers: 5, 2, 32. (Say/shows "two to the fifth" → `2^5`.)
- L3 right card fills: "one prime twice × a different prime once" + example tiles 2, 2, 3 = 12. Numbers: 12 (and tile digits).
  Keep the two shape cards (shrunk) at the top for sol1-check.

**sol1-check**
- L1 `720 = 16 \times 45`, then tiles: four blue 2s (under 16), two amber 3s and one pink 5 (under 45). Small grey
  `2^4 \times 3^2 \times 5`. Chips under the tile groups: "four 2s", "two 3s", "one 5". Numbers: 720, 16, 45, 4, 2, 1.
- L2 shape card "6" (five of one prime): five-slot ghost row next to the four blue tiles; the fifth slot empty and red;
  card gets a red ✗ "out". Numbers: 5, 4.
- L3 shape card "3 × 2": the single pink 5 ringed red "only one", so a squared 5 is ✗; the squared prime choices "2 or 3" highlighted. Numbers: 2, 3, 5.
- L4 rows `2 \times 2 = 4`, `4 \times 3 = 12`, `4 \times 5 = 20` (12, 20 green). Numbers: 4, 3, 12, 5, 20.
- L5 rows `3 \times 3 = 9`, `9 \times 2 = 18`, `9 \times 5 = 45` (18, 45 green). Numbers: 9, 2, 18, 5, 45.
- L6 the four green chips gather into one row "12, 20, 18, 45" with count "4"; the C chip in the choice strip lights green;
  Answer badge "4 — C". Chime at line END. Numbers: 12, 20, 18, 45, 4.

**sol2** (chapter "Solution 2: the slot table")
- L1 the 720 tile row (four 2s, two 3s, one 5) at top. Numbers: 720.
- L2 above the tile groups: "0–4 twos", "0–2 threes", "0–1 five". Numbers: 0, 4, 2, 1.
- L3 row `(\text{twos}+1) \times (\text{threes}+1) \times (\text{fives}+1)` with each bracket colored by its prime. Numbers: 1.
- L4 slot headers of Figure S appear with caps "≤ 5", "≤ 3", "≤ 2" (from 4+1, 2+1, 1+1: show the tiny `4+1`, `2+1`, `1+1`
  under each cap); target chip "= 6". Numbers: 5, 3, 2, 6 (and 4, 2, 1 small).
- L5 the nine rows draw in, top to bottom; a counter "9 rows". Numbers: 9 (row digits are part of the list).
- L6 rows 1–3 (each has a 6) flash the offending 6 red against its cap, then the WHOLE row is struck red and dims; chip "−3".
  Numbers: 6, 5, 3.
- L7 rows 8–9 (3 in the last slot): the 3 in the pink column flashes against "≤ 2", note "3 = two fives + 1"; whole rows
  struck; chip "−2". Numbers: 3, 2 (and 1 five said as "one").
- L8 the four survivors (rows 4–7) glow green and their results fill in: 12, 18, 20, 45; chip "4 rows". Numbers: 12, 18, 20, 45, 4.
- L9 small tag "many primes → slot table" under the table. No new numbers.

**traps** (chapter "Common traps"): one red trap card per line (choice chip + story), with the supporting row.
- L1 chip A "2": two squared-2 cards `4 \times 3 = 12`, `4 \times 5 = 20`; the squared-3 pair (18, 45) shown as dashed
  "missed" ghosts. Numbers: 2, 12, 20.
- L2 chip B "3": list 12, 20, 45 with a red gap where `9 \times 2 = 18` slides in green. Numbers: 3, 18, 9, 2.
- L3 chip D "5": list 12, 18, 20, 45 + 32 in red; next to 32 five blue tiles vs 720's four blue tiles, fifth one red ✗.
  Numbers: 5, 32, 720, 4.
- L4 chip E "6": the six pairing cards from the intro return; caption row `3 \times 2 = 6` ("3 to square × 2 picks"). Numbers: 6, 3, 2.
- L5 the two 5-squared cards turn red: `5 \times 5 \times 2 = 50`, `5 \times 5 \times 3 = 75`; each shows two pink tiles vs 720's
  one pink tile. Numbers: 50, 75, 720 (and "one" five).
- L6 habit card: "Check each shape against the primes your number really has." No new numbers.

**variant** (chapter "Your turn: eight divisors")
- L1 card "Same number: 720" with the 720 tile row (four 2s, two 3s, one 5). Numbers: 720.
- L2 question: "How many divisors of 720 have exactly 8 divisors?" ("8" violet, big). Numbers: 8.

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Eight divisors: the answer")
- L1 three violet shape cards: "8", "4 × 2", "2 × 2 × 2". Numbers: 8, 4, 2, 2, 2, 2.
- L2 card "8": "one prime, 7 times" with seven ghost blue slots vs 720's four blue tiles; card ✗ "out". Numbers: 8, 7, 4.
- L3 card "4 × 2": "one prime 3 times × another prime". Under it the 720 tiles: blue 2s ✓ (four ≥ three), amber 3s ✗ (two),
  pink 5 ✗ (one). Numbers: 4, 2, 3 (the "three copies").
- L4 rows `2 \times 2 \times 2 = 8`, `8 \times 3 = 24`, `8 \times 5 = 40` (24, 40 green). Numbers: 8, 3, 24, 5, 40.
- L5 card "2 × 2 × 2": "3 different primes, once each"; row `2 \times 3 \times 5 = 30` (30 green, one tile of each color).
  Numbers: 2, 3, 5, 30.
- L6 the three green chips gather: 24, 40, 30, count "3"; Answer badge "3". Chime at line END. Numbers: 24, 40, 30, 3.

**recap** (chapter "Recap")
- L1 two-step card: "1. Find the shapes with 6 divisors" / "2. Check which ones your number can afford". Numbers: 6.
- L2 the two shape cards side by side: "p × p × p × p × p" (one prime, 5 times) and "p × p × q" (q a different prime),
  written with tiles or plain letters p, q explained in the card text ("p, q = different primes"). Numbers: 5.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice".
- Hook (96 px): "Think it's 6?" with "6" in red.
- Figure: big "720 =" then the prime tiles (four blue 2s, two amber 3s, one pink 5), and under it three or four of the
  pairing cards `2×2×3`, `3×3×5`, `5×5×2`… with question marks (no products, no ✓/✗). Never show 4, 12/18/20/45 as a set, or a C.

## meta.json text (step 7)
- title (66 chars): `AMC 8 Practice: Divisors With Exactly 6 Divisors — Is It Really 6?`
- description:
  ```
  AMC 8 practice problem on counting divisors, solved with prime factorization and the divisor-count recipe. (Level 5 of 5)
  How many divisors of 720 have exactly six divisors of their own? Vantee shows what every six-divisor number looks like,
  then checks which shapes 720 can afford, with a slot table that never misses a case. Plus every trap and an eight-divisor variant.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many positive divisors of 720 have exactly 6 positive divisors themselves? A) 2  B) 3  C) 4  D) 5  E) 6. Comment your answer before you watch the solution!`
