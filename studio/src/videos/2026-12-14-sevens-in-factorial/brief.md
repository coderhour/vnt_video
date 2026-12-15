# Build brief: 2026-12-14-sevens-in-factorial

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-653` (difficulty 5). Answer **7** (choice B,
index 1). Variant (n! divisible by 5⁴ but not 5⁵) answer **5**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; the `captions` map gives the symbol forms (n!, 7³, ×, −). Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic only): `2026-11-29-skipped-zero-counts`** (factorial trailing zeros, count board + number line with
hop arrows). Keep visuals different: NO count board, NO number line with hop arrows, NO step graph. This video's look is a
row of number tiles feeding a "sevens jar" (below).

**No figure** in the bank. Nothing is drawn to a scale that could act as a ruler. Pre-pause visuals must not show any
multiple of 7 beyond 7 itself, any tile row 21–27, or any window/bracket.

Bank prompt (verbatim on the question card): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). For how many positive
integers \(n\) is \(n!\) divisible by \(7^3\) but not by \(7^4\)?"
Choices (in this order, lettered A–E): 6, 7, 8, 21, 27.

Hook pattern: **guess-first** ("Kasia's factorial needs exactly three sevens hiding inside. Guess first: how many n work?").
Kasia is only the hook's character (she owns the jar); she isn't in the bank prompt. No size claim, no method named, no choice ruled out.

## Global rules
- Full question card AND the choice row (A 6, B 7, C 8, D 21, E 27) on screen by ~8 s (question L2–L4 at the latest).
- Never show 7 as a result, a ✓ on choice B, the tile band 21–27, "27 − 21 + 1" or the count "7 values" before sol1-count L3.
  sol1-count L2 ("So the number of values of n is…") shows only "= ?" — the lead-in line must not show the answer.
- Never show the variant's answer 5, the band 20–24, or "24 − 20 + 1" before variant-answer L4; the result "5" only on L5.
  variant/try2 cards: the variant question only, no choices.
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` / `\left\lfloor \dfrac{n}{7} \right\rfloor` (never `\tfrac`).
- Never chain false equations (write `27 − 21 = 6` and `6 + 1 = 7` as two rows, not `27 − 21 = 6 + 1 = 7`).
- Answer reveals (sol1-count L3, variant-answer L5): soft chime at the END of the line.
- Trap cards use error red `#ef4343`; correct things success `#21c45d`; sevens (the "7 coins") in primary `#0cc281`; fives in the variant in secondary `#7b61ff`.

## Shared visuals
- **Product strip**: `1 × 2 × 3 × ⋯ × n` as KaTeX, with "n!" label.
- **Number tiles**: a row of square tiles (≈ 56 px, label ≥ 48 px) for 1…30, two rows of 15 if needed (y ≈ 300 and 380).
  A tile "lights up" when the factorial grows past it. A multiple of 7 splits: under it a small tag `14 = 2 × 7`, and a
  green "7" coin drops from it into the jar.
- **Sevens jar** (Kasia's jar, right side, x ≈ 1450–1750, y ≈ 300–760): 4 stacked slots. Slots 1–3 outlined green
  ("7³ needs three"), slot 4 outlined red ("7⁴: too many"). Counter pill above: "sevens: k".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the product strip `n! = 1 × 2 × 3 × ⋯ × n` big at top center, the sevens jar (empty, 3 green slots + 1 red slot)
to the right, a small "Kasia" name tag on the jar. On "exactly three sevens": the three green slots pulse. A "Guess first!"
pill on "Guess first". Numbers on screen: 7 (as "three 7s"/the jar labels 7³, 7⁴ may appear). No tiles, no multiples.

### question, 4 lines
Question card fades in under the strip on L1 ("Hi, I'm Vantee.") so the full prompt shows by ~5–8 s.
- L2: highlight "\(n!\) means \(1 \times 2 \times \cdots \times n\)". Numbers: 1, 2, 3.
- L3: highlight "divisible by \(7^3\)" (green) and "not by \(7^4\)" (red). Numbers: 7³, 7⁴.
- L4: choice chips A–E slide in one per value as spoken: 6, 7, 8, 21, 27.

### asked, 3 lines
"What we know" panel, jar next to it.
- L1: row `7³ = 7 × 7 × 7`; the 3 green slots of the jar get "7" ghost labels. Row "n! needs at least three 7s". Numbers: 7, 3.
- L2: red slot 4 gets an ✗; row "no fourth 7 → exactly three". Numbers: 7⁴, 3.
- L3: row "Goal: HOW MANY values of n?" with "how many" underlined (Mark). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card + choice row visible, calm.

### sol1-grow (chapter "Solution 1: watch the sevens arrive"), 5 lines
Tiles 1…30 appear (dim), jar on the right, counter "sevens: 0".
- L1: tile 1 lights, the strip shows `1!`. No new numbers beyond the tiles.
- L2: tiles 1–6 light one after another (no coins, small "no 7" grey tag); tile 7 lights and drops the first green coin
  into slot 1; counter "sevens: 1". Row `7!: one 7`. Numbers: 1, 6, 7.
- L3: tiles 8–13 light (grey "no 7"); tile 14 splits `14 = 2 × 7`, coin → slot 2, counter 2. Numbers: 8, 13, 14, 2, 7.
- L4: tile 21 (after 15–20 light quietly) splits `21 = 3 × 7`, coin → slot 3, counter 3; the three green slots glow (aha beat).
  Numbers: 21, 3, 7.
- L5: tile 21 gets a green "first ✓" flag; row `21! is divisible by 7³`. Numbers: 21, 7³.

### sol1-hold, 5 lines
- L1: a small "sevens only pile up" note with an up-arrow beside the counter (coins never leave). No numbers.
- L2: tiles 22–27 light one by one, each with a grey "no 7"; counter stays 3; tiles 21–27 get a soft green fill
  (they are all "exactly three" — the band appears here, AFTER the pause; still no count of them). Numbers: 22, 27, 3.
- L3: tile 28 splits `28 = 4 × 7`; a coin drops into the RED slot 4, the slot flashes red; counter 4. Numbers: 28, 4, 7.
- L4: tiles 28–30 tinted red with a "→ at least four 7s" arrow running off the right edge. Numbers: 28, 4.
- L5: a row `7³ = 343` appears, then a red-struck note "n ≥ 343?" (the false idea, a struck inequality, not an equation)
  and three green coins linked by lines back to tiles 7, 14, 21. Numbers: 343, 7 (and the tiles already shown).

### sol1-count, 4 lines
- L1: a bracket over tiles 21–27; rows `27 − 21 = 6` then `6 + 1 = ?` (the "?" stays). Numbers: 21, 27, 1 (6 shown in the row: it is 27 − 21, said as such).
- L2: the "?" pulses. No new numbers.
- L3: `?` → **7**; choice B chip (7) turns green with ✓ (strong motion beat; chime at line end). Numbers: 7.
- L4: the seven tiles 21…27 bounce in turn as each number is said, a tally under each. Numbers: 21–27.

### sol2 (chapter "Solution 2: the rounding-down count"), 6 lines
Clean stage, equation rows center/left, a mini tile row on top.
- L1: row `sevens in n! = \left\lfloor \dfrac{n}{7} \right\rfloor` with a "round down" tag. Numbers: 7.
- L2: on the mini row 1…30, multiples 7, 14, 21, 28 highlighted with green coins; note "one 7 each". Numbers: 7.
- L3: tile `49 = 7 × 7` with TWO coins; row `+ \left\lfloor \dfrac{n}{49} \right\rfloor` appended. Numbers: 49, 7.
- L4: rows `\left\lfloor \dfrac{49}{7} \right\rfloor + \left\lfloor \dfrac{49}{49} \right\rfloor = 7 + 1 = 8` (7 + 1 = 8 is true, ok)
  and "8 > 3, so n < 49". Numbers: 49, 7, 1, 8.
- L5: row `\left\lfloor \dfrac{n}{7} \right\rfloor = 3` → `21 ≤ n ≤ 27` (green). Numbers: 7, 3, 21, 27.
- L6: "When to use it" pill: "big factorials"; row `100!: \left\lfloor \dfrac{100}{7} \right\rfloor + \left\lfloor \dfrac{100}{49} \right\rfloor = 14 + 2 = 16` sevens.
  Numbers: 100, 14, 2, 16 (7 and 49 already shown).

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by letter + value; the voiced card full opacity, the others dimmed. Tile band
21–27 stays visible at top for reference.
- L1 (C, 8): band stretched to include tile 28 (28 in red); row `28 − 21 + 1 = 8`; jar shows 4 coins with slot 4 red. Numbers: 8, 28, 21, 1.
- L2 (A, 6): band shortened to 21–26 (27 greyed); row `26 − 21 + 1 = 6`. Numbers: 6, 26, 21, 1.
- L3 (A, 6 cont.): row `27 − 21 = 6` with a red "+ 1 forgotten" tag. Numbers: 27, 21, 6, 1.
- L4 (D, 21): tile 21 circled, tag "smallest n, not a count". Numbers: 21.
- L5 (E, 27): tile 27 circled, tag "biggest n, not a count"; the "HOW MANY" goal row from `asked` returns. Numbers: 27.

### variant (chapter "Your turn: fives in a factorial"), 2 lines
Variant card: "For how many positive integers \(n\) is \(n!\) divisible by \(5^4\) but not by \(5^5\)?" plus a purple jar
(4 purple slots + 1 red slot). L1 numbers: 5⁴. L2: 5⁵. No tiles, no choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Fives in a factorial: the answer"), 6 lines
Tiles 1…30, purple coins for fives, jar with slots 1–4 purple, slot 5 red, plus an extra overflow slot 6.
- L1: tiles 5, 10, 15, 20 drop one purple coin each; counter "fives: 4"; tile 20 flag "first". Numbers: 5, 10, 15, 20, 4.
- L2: tiles 21–24 light with grey "no 5"; counter stays 4. Numbers: 21, 24, 4.
- L3: tile `25 = 5 × 5` drops TWO coins at once; they land in slots 5 AND 6, counter jumps 4 → 6 (show "5" skipped, struck); red flash. Numbers: 25, 5, 2, 6.
- L4: bracket over tiles 20–24; rows `24 − 20 = 4` then `4 + 1 = ?`. Numbers: 20, 24, 1 (4 = 24 − 20).
- L5: `?` → **5**, green badge "5 values" (chime at line end). Numbers: 5.
- L6: side by side: band 21–27 (seven tiles, from the main question) vs band 20–24 (five tiles), tile 25 marked "two 5s". Numbers: 7, 25.

### recap (chapter "Recap"), 3 lines
- L1: card "Find where the prime's count FIRST reaches your level, and where it next goes up." (jar icon). No numbers.
- L2: card "Count the n's in that gap: include both ends (last − first + 1)." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy factoring!" />`.

## Titles (5 title + thumb-hook pairs)
1. `n! Divisible by 7³ but Not 7⁴? | AMC 8 Number Theory` + "Three Sevens Only?"  ← **picked**
2. `7³ Yes, 7⁴ No: How Many Factorials? | AMC 8 Number Theory` + "Count the Window"
3. `Three Sevens in a Factorial: How Many n? | AMC 8 Factorials` + "Not a Fourth 7!"
4. `Exactly Three 7s Inside n!: How Many n? | AMC 8 Number Theory` + "Kasia's Sevens Jar"
5. `Guess First: When Does n! Get Three 7s? | AMC 8 Number Theory` + "Room for One More?"
Picked 1 over 2: it carries the exact search words parents/kids type ("n! divisible by 7³", "AMC 8 number theory") and reads
as the puzzle in ~30 chars; 2 drops "divisible". Query test: "AMC 8 factorial divisible by 7^3", "n factorial divisible by power
of prime" → title + description line 1/3.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Three Sevens Only?"** (shares no key word with the title). Figure: the sevens jar big,
three green "7" coins in the green slots, the fourth slot red with ✗, and `n! = 1 × 2 × ⋯ × n` above it. Never 7 as an
answer, no choice row, no tiles 21–28.

## meta.json
Already written at `videos/2026-12-14-sevens-in-factorial/meta.json` (title, description, pinned_comment, question_id,
`"mp4": "pending"`). Builder adds the chapter lines from `tts.py` to the description and "Sound effects: Freesound (CC0)."
