# Build brief: 2026-11-16-divisor-product-n6

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-180` (difficulty 5). Answer **60, choice C**.
Variant answer **24**. `narration.json` (57 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on and `captions` overrides some captions; if you
reword a line, move its override key too. Line numbers are 1-based within each scene. Coordinates are px on the 1920×1080
frame (y down). Stage above y ≈ 860 (captions own the bottom).
No figure in the bank. Key visuals: **divisor rows with pairing arcs**, **the choice-check list**, **the "pick how many" choice
boxes** (divisor-count recipe), **the four splits of 12**, and the **trap cards**.

Question card text (≥ 48 px): "What is the smallest positive integer n > 1 for which the product of all the positive divisors
of n is equal to n⁶?" Choices (letters fixed): A 36, B 48, C 60, D 72, E 96.

## Global rules
- Never show 60 as "the answer" (green, ✓, badge) before `sol1-check` L6. 60 may appear as a choice chip and as the number
  being tested on `sol1-check` L4–L5 (the voice is listing it). Never show 24 as a result before `variant-answer` L5
  (it may appear as the computed shape value on L3, see there).
- The intro must NOT say or show why 72 is wrong (no "not the smallest" yet); only "72 ✓ works" + "wrong answer".
- Powers on screen as KaTeX: n^6, 12^3, 60^6, 2^{11}, 2^5\cdot 3, 2^3\cdot 3^2, 2^2\cdot 3\cdot 5, 3^3\cdot 2^2, 48^5, 36^4\cdot 6,
  2^7, 2^3\cdot 3, 2\cdot 3\cdot 5. No "!" / Σ / "d(n)" / "τ(n)" notation anywhere; label counts in words ("12 divisors").
- Math ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` if any fraction; longest row ends before x ≈ 1880.

## Colours (one meaning each)
- Pairing arcs / pair chips: primary green #0cc281 for each completed pair; a lone (self-paired) divisor: amber #f59f0a.
- Prime 2 = blue #3c83f6, prime 3 = violet #7b61ff, prime 5 = amber #f59f0a (in the recipe boxes and the split cards).
- Traps red #ef4343, the answer success green #21c45d.

## Figure A: divisor row with pairing arcs (sol1-pairs, sol1-check, traps, Thumb)
Divisors as round chips (diameter 110, number 52 px bold) evenly spaced on one row, centre y = 420, x from 200 to 1720.
Pair arcs above the row join chip i with chip (k−1−i) (smallest with largest), nested: outer arc for 1·n, inner arcs after.
Each arc gets a small "= 12" label at its top (48 px). For an odd count (36), the middle chip (6) has a small amber loop
pointing to itself with "6 × 6 = 36" under it.

## Scenes

**intro** (chapter "The question", ONE line, ≤ 8 s). Frame 0: the full question card already on screen across the top
(prompt + choice chips A–E). Under it, on the right: a big `72` chip, a KaTeX row
`\text{product of divisors of }72 = 72^6` with a green ✓ "works" tag; then, on "STILL the wrong answer", a red stamp
"wrong answer" across the 72 chip. Numbers on screen: 72, 72⁶. The D chip in the choice row gets a red outline on the stamp.

**question** (question card stays; the 72 hook panel fades out)
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep "n > 1". L3 Mark-sweep "product of all the positive divisors". L4 Mark-sweep "smallest" and "n⁶".
- L5 choice chips pulse as read: 36, 48, 60, 72, 96.

**asked** (question card shrinks to the top; work area below)
- L1 a chip `10` and its divisor row `1  2  5  10` (Figure A style, no arcs yet). Tag "divides with no remainder".
- L2 row `1 \times 2 \times 5 \times 10 = 100 = 10^2`, then a red-struck `10^6` next to it ("not 10⁶").
- L3 small side note: `n = 1`: divisors `1`, product `1 = 1^6` → "too easy, so n > 1".
- L4 goal card: "smallest n with  product of divisors = n⁶" (Mark on "smallest").

**try1** (pause, hold 5): PauseCard with the question card + choices, `<Countdown seconds={5}>`.

**sol1-pairs** (chapter "Solution 1: pair up the divisors"; Figure A for 12)
- L1 title "Pair them up!".
- L2 row of six chips 1, 2, 3, 4, 6, 12.
- L3 outer arc 1–12 draws, label `1 × 12 = 12`.
- L4 arc 2–6 (`2 × 6 = 12`), then arc 3–4 (`3 × 4 = 12`).
- L5 rule card: `12 ÷ 2 = 6`, `12 ÷ 3 = 4` ("divide by a divisor → its partner"), arcs pulse.
- L6 counter "6 divisors → 3 pairs", row `1\cdot2\cdot3\cdot4\cdot6\cdot12 = 12 \times 12 \times 12 = 12^3`.
- L7 key card (strong beat, keep it on screen to the end of sol1-check): "each pair = n" → `n^6` ⇒ "6 pairs" ⇒ "**12 divisors**".
- L8 a red-crossed note "6 divisors → only 3 pairs → n³" next to it.

**sol1-check** (the key card from sol1-pairs stays small top-right; one row per choice, left side)
- L1 header "List the divisors, smallest choice first". Rows for 36, 48, 60 to come (72 and 96 greyed, not checked).
- L2 row `36:` chips 1 2 3 4 6 9 12 18 36 with a count badge `9` (red ✗ "not 12").
- L3 row `48:` chips 1 2 3 4 6 8 12 16 24 48, badge `10` (red ✗, "so close").
- L4 row `60:` chips 1 2 3 4 5 6 10 12 15 20 30 60 appear one by one as said (no badge yet). Chips small enough to fit
  (12 chips: diameter 90, 48 px). Check it ends before x ≈ 1880.
- L5 badge `12` ✓ and six small pair arcs over the 60 row; row `= 60^6`.
- L6 reveal: Answer badge "C · 60" (the one strong beat), chime at the END of the line.
- L7 a small note "below 36? → Solution 2" with an arrow.

**sol2-recipe** (chapter "Solution 2: build the smallest")
- L1 row `60 = 2 \times 2 \times 3 \times 5` (2s blue, 3 violet, 5 amber), then `= 2^2 \cdot 3 \cdot 5`.
- L2 a blue box "how many 2s?" with three options `1, 2, 4` (labels "none / one / two": 2⁰, 2¹, 2²), tag "3 ways".
- L3 violet box "how many 3s?" `1, 3` → "2 ways"; amber box "how many 5s?" `1, 5` → "2 ways".
- L4 row `3 \times 2 \times 2 = 12` ✓ "matches the list" (the 60 row from sol1-check can flash back small).
- L5 rule card: "for each prime: (times it appears) + 1, then multiply". Keep it top-right through sol2-shapes.

**sol2-shapes** (four split cards in a 2×2 grid, left half x 120–1100; working rows right)
- L1 header "ways to split 12" with four empty cards labelled `12`, `6 × 2`, `4 × 3`, `3 × 2 × 2`.
- L2 card `12`: `2^{11} = 2048` (red "huge").
- L3 card `6 × 2`: `2^5 \cdot 3 = 32 \times 3 = 96`.
- L4 card `4 × 3`: `2^3 \cdot 3^2 = 8 \times 9 = 72`.
- L5 card `3 × 2 × 2`: `2^2 \cdot 3 \cdot 5 = 4 \times 3 \times 5 = 60`.
- L6 side row: `3^3 \cdot 2^2 = 27 \times 4 = 108 > 72` (red), with a small "biggest power on 2" tag.
- L7 the 60 card glows green, the other three dim; sort chips `60 < 72 < 96 < 2048`; "C" badge.
- L8 small "when?" card: "answer too big to list".

**traps** (chapter "Common traps"; one card per wrong choice, revealed in turn; red border on each)
- L1 card D `72`: `12 \text{ divisors} → 72^6` ✓ "works".
- L2 under it: "4 × 3 split only, missed 3 × 2 × 2" and `72 > 60` (red ✗ "not smallest").
- L3 card E `96`: `12 \text{ divisors} → 96^6` ✓ "works", "6 × 2 split", `96 > 72 > 60` ✗.
- L4 card B `48`: "10 divisors → 5 pairs → `48^5`", red "one pair short".
- L5 card A `36`: Figure A row 1 2 3 4 6 9 12 18 36 with the middle 6 in amber and its self-loop ("6 × 6 = 36").
- L6 four green arcs over the other eight chips; row `36^4 \times 6` with a red-struck `36^6`.
- L7 habit card: "Smallest? One that works isn't enough. Try every split."

**variant** (chapter "Your turn: a variant"): card "Smallest n > 1 whose divisors multiply to n⁴?" No choices.

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer**
- L1 row `n^4` ⇒ "4 pairs" ⇒ "8 divisors".
- L2 three split cards: `8`, `4 × 2`, `2 × 2 × 2`.
- L3 card `8`: `2^7 = 128`; card `4 × 2`: `2^3 \cdot 3 = 24` (neutral colour, no ✓ yet).
- L4 card `2 × 2 × 2`: `2 \cdot 3 \cdot 5 = 30`.
- L5 reveal: the 24 card turns green ✓ (chime at the END of the line); tag on the 30 card: "3 primes: not smallest this time".
- L6 Figure A for 24: chips 1 2 3 4 6 8 12 24 with four arcs `1×24, 2×12, 3×8, 4×6`, each "= 24".

**recap** (chapter "Recap")
- L1 summary card: the 12 pairing-arc figure, "each pair = n".
- L2 rows "n⁶ → 6 pairs → 12 divisors" and "try every split of 12".
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy factoring!" />` (`at()` is 0-indexed: 2 = the third line).

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"72 works. Still wrong?"** ("72" in red). Figure, big on the right: the
divisor row of 12 (1 2 3 4 6 12) with the three green pairing arcs, each labelled "= 12", and a KaTeX tag
`\text{product} = n^6\,?` above it. No 60, no "12 divisors", no choice row.

## meta.json text
- title: `AMC 8 Practice: Product of All Divisors — Why 72 Is Wrong` (57 chars)
- description line 1: `AMC 8 practice problem on the product of all divisors of a number, solved by pairing divisors and building the smallest number from prime powers. (Level 5 of 5)`
- description lines 2–4:
  `72 really passes this test, and it's still the wrong answer. Why?`
  `Vantee pairs up the divisors to see what the product must be, then builds the smallest number that fits, and explains every wrong choice.`
  `Then try the variant: the smallest number whose divisors multiply to n to the fourth.`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `What is the smallest n > 1 whose positive divisors multiply to n⁶? 36, 48, 60, 72 or 96? Comment your answer before you watch the solution!`
