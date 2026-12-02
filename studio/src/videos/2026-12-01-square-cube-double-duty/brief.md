# Build brief: 2026-12-01-square-cube-double-duty

App-first AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-281` (difficulty 5). Answer **3**
(choice C, index 2): n = 12, 768, 8748. Variant (3n a perfect square, 2n a perfect cube, n < 10000) answer **2**
(n = 108, 6912).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number theory: the visuals are "test cards", equation rows, a k = 1…9 candidate
strip and prime-factor tallies. Nothing is drawn to scale, so the off-scale rule does not apply.

Near-twin: `2026-10-30-square-and-cube` (20n square, 50n cube, smallest n). This video uses a different main route (list
the cubes) and different wording; don't copy that video's layouts or phrases.

Bank prompt (verbatim on the question card): "How many positive integers \(n\) less than 10000 make \(12n\) a perfect
square and \(18n\) a perfect cube?"
Choices (in this order): 1, 2, 3, 4, 5. Chips labelled A–E are fine here (variables are n, k, x, t, j; no letter clash).

Hook pattern: **real-world setup / question** (a person, then the question), worded "Basil's n must make a square AND a
cube. How many work under ten thousand?" No size claim, no choice ruled out, no method named.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (question L2–L3; the intro is one line).
- Never show 3 as a count, a ✓ / highlight on the "3" chip, or a "3 values" badge before sol1-squares L8. The three values
  12, 768, 8748 may appear on L5 (they're spoken there), but not a count.
- Never show "sixth power", t⁶, 64, 729 or the 2/8/14 lists before sol2. Never show 216, 6k, 144 before sol1-cubes L4 /
  sol1-squares L1 (pre-pause scenes show only the prompt, chips, 6×6 = 36 and 3×3×3 = 27).
- Never show the variant's answer 2, its values 108 / 6912, or j = 3, 12 before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No `\tfrac`; use `\dfrac` if a
  fraction is ever needed (none planned). Powers as `k^3`, `t^6`, `2^2 \times 3`.
- **Never chain a false equation.** Write separate rows, e.g. `12 \times 9^3 = 8748` and `12000 > 10000`
  on their own rows. `n < 10000` written with "<", never "=".
- Answer reveals (sol1-squares L8, variant-answer L7): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct values use success `#21c45d`. Letters n, k, t, x, j in italic secondary
  `#7b61ff`.

## Shared visual: the two test cards
Two rounded cards, side by side: left **"Square test"** `12n = \square^2`, right **"Cube test"** `18n = \square^3`, plus a
small pill `n < 10000`. Reuse them scaled ~0.55 at the top of every solution scene; the card being worked on glows
(primary `#0cc281`), and gets a green ✓ when that test is used up.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two test cards, big, center stage, with a purple "n = ?" tile between them, and the pill `n < 10000`.
"Basil" as a small name tag above the n tile. Numbers on screen: 12, 18, 10000 (they're in the cards; L1 says ten thousand;
12 and 18 are read in question L2, acceptable as the question figure).

### question, 3 lines
Cards slide up (scale 0.6); the full prompt card appears under them on L1 ("Hi, I'm Vantee."), so the full question is on
screen by ~5 s.
- L2: highlight "12n a perfect square" and "18n a perfect cube" in the prompt.
- L3: highlight "less than 10000"; the five choice chips (A 1, B 2, C 3, D 4, E 5) slide in one per value as said.

### asked, 2 lines
Right panel "What we know".
- L1: row `6 \times 6 = 36` with a 6×6 dot square beside it ("perfect square"). Numbers: 6, 36.
- L2: row `3 \times 3 \times 3 = 27` with a small 3×3×3 cube of blocks ("perfect cube"); then a pill "same n, both tests".
  Numbers: 3, 27.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-cubes (chapter "Solution 1: list the cubes"), 7 lines
Cube test card glows.
- L1: row `18n = \square^3`. Numbers: 18.
- L2: row `18 = 2 \times 3 \times 3`; tags "has a 2", "has a 3" under the cube. Numbers: 18, 2, 3.
- L3: a note card: "a prime divides a cube → it divides the number being cubed" with small example tiles 2 and 3 (no new
  numbers). Numbers: 2, 3.
- L4: the □ fills with `6k`; rows `18n = (6k)^3` and, below, `(6k)^3 = 216k^3`. Numbers: 6, 216.
- L5: row `216 \div 18 = 12`, then on its own row `n = 12k^3` (big, boxed purple), and the pill `n < 10000` pulses. Numbers: 18, 12, 10000.
- L6: rows `12 \times 9^3 = 8748` (green tick "under") and `12 \times 10^3 = 12000` with a red tag "> 10000, too big".
  Numbers: 12, 9, 8748, 10, 12000.
- L7: a strip of nine tiles k = 1 … 9 steps in one by one, with a counter "9 candidates". Numbers: 1, 9.
  (Don't show the n values for each k: they aren't spoken.)

### sol1-squares, 8 lines
Square test card glows; the k strip stays visible (smaller) under it.
- L1: rows `12n = 12 \times 12k^3`, then on its own row `12n = 144k^3`. Numbers: 12, 144.
- L2: row `144 = 12 \times 12` with a green "square" tag; then `k^3` must be a square (purple "?" tag). Numbers: 144, 12.
- L3: row `k^3 = k^2 \times k`; `k^2` gets a green "square" tag. No new numbers.
- L4: rule pill "`k^3` is a square ⇔ `k` is a square" (write "exactly when", not ⇔, if the builder prefers words).
- L5: on the k strip, tiles 1, 4, 9 turn green, the other six dim. Then three green value chips appear one per spoken
  value: `12`, `768`, `8748` (no counter yet). Numbers: 1, 4, 9, 12, 768, 8748.
- L6: check rows `12 \times 12 = 144`, `144 = 12^2` (✓ square card), `18 \times 12 = 216`, `216 = 6^3` (✓ cube card). Numbers: 12, 144,
  18, 216, 6.
- L7: the three green value chips pulse; a "?" badge. No numbers.
- L8: big "3" badge in success green; the C chip (3) turns green with a ✓ (the strong motion beat). Chime at line end.

### sol2 (chapter "Solution 2: count the twos and threes"), 7 lines
Two tally columns: "twos" (left) and "threes" (right).
- L1: rows `12 = 2^2 \times 3` and `18 = 2 \times 3^2`. Numbers: 12, 2, 3, 18.
- L2: twos column: `n` has `x` twos; `12n` has `x + 2` → "even (square)" → "x even". Numbers: 2.
- L3: `18n` has `x + 1` → "multiple of 3 (cube)"; then a number line 0–15 where even values and "x + 1 multiple of 3"
  values overlap at 2, 8, 14 (green dots). Numbers: 1, 3, 2, 8, 14.
- L4: threes column fills fast: green dots at 1, 7, 13; a note "other primes: multiple of 6". Numbers: 1, 7, 13, 6.
- L5: row `n = 2^2 \times 3 \times t^6`, then `n = 12t^6` (boxed). Numbers: 2, 3, 12 (and the 6 of "sixth").
- L6: rows `1^6 = 1`, `2^6 = 64`, `3^6 = 729` (green) and `4^6` with a red "too big" tag (don't show 4096 here: it's said
  in traps L4). Numbers: 1, 64, 729, 4.
- L7: pill "When? A huge limit: sixth powers grow fast." No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice chip. Voiced card at full opacity, others dimmed.
- L1 (A, 1): the value chip `12` alone with a "smallest" tag, then a red note "stopped here". Numbers: 1, 12.
- L2–L3 (B, 2): chips `12`, `768` (and `8748` greyed, then green with "missed!"); L3: row `12 \times 729 = 8748` and
  `8748 < 10000`. Numbers L2: 2, 768, 8748. L3: 729, 12, 10000.
- L4–L5 (D, 4): row `12 \times 4096 = 49152`; L5: red tag `49152 > 10000`, strike the extra chip. Numbers L4: 4, 12, 4096,
  49152. L5: 10000.
- L6 (E, 5): row `t = 5` → a red tag "over 180,000" (don't show 187500: it isn't said). Numbers: 5, 180000.

### variant (chapter "Your turn: three n and two n"), 2 lines
Test cards re-labelled: square test `3n = \square^2`, cube test `2n = \square^3`, pill `n < 10000`. "How many?".
Numbers: 3, 2, 10000. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three n and two n: the answer"), 7 lines
- L1: rows `2n = (2j)^3`, then `(2j)^3 = 8j^3`, then `n = 4j^3` (boxed), each on its own row. Numbers: 2, 8, 4.
- L2: rows `4j^3 < 10000` → `j^3 < 2500` → tag "j ≤ 13" (separate rows, not chained). Numbers: 4, 10000, 2500, 13.
- L3: rows `3n = 12j^3` and `12j^3 = 4 \times 3j^3`. Numbers: 3, 12, 4.
- L4: `4` gets a green "square" tag; `3j^3` gets the purple "must be a square" tag. Numbers: 4, 3.
- L5: row `3j^3 = 3j \times j^2`; then j chips 3, 12 (green) and 27 (red, "past 13"). Numbers: 3, 12, 27, 13.
- L6: rows `4 \times 3^3 = 108` and `4 \times 12^3 = 6912`, value chips 108, 6912 in green. Numbers: 4, 3, 108, 12, 6912.
- L7: big "2" badge in success green (chime at line end).

### recap (chapter "Recap"), 3 lines
- L1: card "n = fixed part × a power. Count the powers under the limit." (text, no numbers).
- L2: card "square AND cube → sixth power. Pass one test, then check the other." Numbers: none beyond "sixth".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun exploring!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Under 10,000?"**. Figure: the two test cards `12n = □²` and `18n = □³` big, with
the purple "n = ?" tile between them. Never 3, no choice row, no "sixth power".

## Title + thumb options (picked: 1)
1. `12n a Square, 18n a Cube: How Many n? | AMC 8 Number Theory` (59) + thumb "Under 10,000?"
2. `Square AND Cube Below 10,000: How Many? | AMC 8 Number Theory` (61, too long) + "12n? 18n?"
3. `One n, Two Jobs: Square and Cube | AMC 8 Number Theory` (54) + "How Many Under 10,000?"
4. `12n Square, 18n Cube, n < 10,000 | AMC 8 Number Theory` (54) + "How Many n?"
5. `Make 12n a Square, 18n a Cube: How Many? | AMC 8 Number Theory` (62, too long) + "Below 10,000?"
Why 1 over 3: it carries the problem's own numbers (12n, 18n) and the exact search words "square", "cube", and its thumb
adds the limit without repeating a title word.
Query test: "AMC 8 perfect square perfect cube problem", "12n square 18n cube", "number both square and cube under 10000":
square, cube, 12n, 18n, AMC 8 in the title; "perfect square", "perfect cube", "less than 10000" in description line 1.
