# Build brief: 2026-11-18-twelve-times-factors

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-395` (difficulty 5). Answer **240, choice D**.
Variant (nine times its factor count; choices 72, 81, 108, 144, 162) answer **108**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS,
and list every reworded line). `caption_digits` is on. Line numbers are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. No figure in the bank: this is a number-theory
video, so the visuals are factor-pair "rainbows", prime tiles and target tables (defined below).

Bank prompt (show verbatim on the question card): "Exactly one positive whole number n is equal to 12 times the number
of its positive factors. What is n?" (n italic). Choices (letters fixed): A 144, B 180, C 216, D 240, E 288.

Hook pattern: **surprise** (12 has six factors, so 12 = 2 × its own factor count). It is a small true case of the same
kind of rule, and it does not reveal anything about 240.

## Global rules
- Never show 240 as "the answer", the D badge, "20 factors" for 240, or a ✓ next to 240 before `sol1-pairs` L7. The target
  table (sol1-target) may show 240 → needs 20 (that's just 240 ÷ 12), but no factor counts there.
- Never show the variant's answer 108 as a match / ✓, or 108's factor count 12, before `variant-answer` L6. The variant
  card (variant, try2) shows only the five choices.
- Never put a factor count of a wrong choice on screen before the line that says it (sol2 L7–L10, traps).
- Products: write `12 \times 20 = 240`, primes as `2 \times 2 \times 2 \times 2 \times 3 \times 5`. You MAY also show the compact
  `2^4 \times 3 \times 5` under it in small grey, but the voice says "four twos", so the big row is the tile row.
- No "d(n)", no "τ", no "#". Write "number of factors" or "factors" in words. "÷" is fine.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row.
- Shown == said: the "numbers on screen" listed per line below are the full set of NEW numbers for that line.
- Answer reveals (sol1-pairs L8, variant-answer L6): chime at the END of the line.

## TTS note
The letter "n" is said alone and as a possessive ("n's number of factors", "n's factor count"). If `--check` hears
"ends" / "and", reword to "the number of factors of n" and list it in your report.

## Colors (one meaning each, whole video)
- Primary green `#0cc281`: matches / ✓ / "hits target".
- Violet `#7b61ff`: targets (n ÷ 12 values).
- Prime tiles: 2 = blue, 3 = amber, 5 = pink (keep these the same in sol2, traps and the variant; 3-tiles amber in 81, 108, 162 too).
- Red `#ef4343`: traps, ✗, "not".

## Figure P (factor-pair rainbow for 240)
A number line of small circles (r ≈ 34, numbers 40 px+ … use 48 px labels under/inside) along y ≈ 520, x 120–1800, holding the
20 factors of 240 in increasing order: 1, 2, 3, 4, 5, 6, 8, 10, 12, 15 | 16, 20, 24, 30, 40, 48, 60, 80, 120, 240.
Each pair is joined by an arc above the line (outer arc 1–240, innermost 15–16), drawn as it is said. A dashed vertical
"middle" divider between 15 and 16. Circles appear only when their pair is said (don't pre-place all 20; that would show
the count 20 early). Labels at ≥ 48 px: if 20 circles at 48 px don't fit in one row, use two rows instead: small factors
1…15 on the top row (y ≈ 380) and their partners directly below (y ≈ 620), with a vertical link per pair (a "pair ladder").
The ladder is the safer layout; it's what the traps reuse.

## Figure T (prime tiles)
Rounded squares (~110 px) with a big digit: blue "2", amber "3", pink "5". A number = a row of tiles.
"Options" picker: for each prime, a column of choices (e.g. 2s: 0, 1, 2, 3, 4 shown as stacks of 0–4 blue tiles), count chip under it.

## Scenes

**intro** (chapter "The question", 1 line, hold 0.3) — on screen from frame 0
- L1 big "12" in the center; six green factor dots (no digits on them: the voice doesn't read the factors) pop in one by one around it
  as "six factors" is said, chip "6 factors"; then row `12 = 2 \times 6` green. Numbers: 12, 6, 2. No other numbers (don't show 240 or the choices).

**question** (same chapter; full question card + choice chips up at scene start, i.e. by ~5 s)
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep "Exactly one", "12 times the number of its positive factors". Numbers: 12.
- L3–L4 choice chips pulse as read (A 144, B 180, C 216 on L3; D 240, E 288 on L4).

**asked** (question card shrinks to a top strip with the choices)
- L1 chip "factor = divides n, no remainder"; mini example under it: `n` with chips `1` and `n` ringed green "always". Numbers: 1.
- L2 row `n = 12 \times (\text{number of factors})` morphs to `n \div 12 = \text{number of factors}`; violet tag "target" on the
  left side `n ÷ 12`. Numbers: 12.

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-target** (chapter "Solution 1: factor pairs"): a 5-row target table, centered, columns `choice` | `÷ 12` | `needs` (violet) | `has` (empty, filled later in sol2).
- L1 table header + the five choice values 144, 180, 216, 240, 288 in the first column; "÷ 12" column header. Numbers: 12 and the choices.
- L2 rows fill: 144 → 12, 180 → 15, 216 → 18 (violet "needs"). Numbers: 12, 15, 18.
- L3 rows fill: 240 → 20, 288 → 24; then the 240 row gets a plain outline "test first" (NOT green). Numbers: 20, 24, 240.
  The table then shrinks to the top-right corner (x 1380–1860, y 60–360) and stays there through sol1-pairs and sol2.

**sol1-pairs** (Figure P pair ladder, left/center x 100–1300)
- L1 pairs appear one at a time as said: 1–240, 2–120, 3–80, 4–60. Each pair also as a row tag `1 \times 240` etc.
  (keep tags small in a column on the right of the ladder, or just the ladder; the numbers must be on screen as said).
- L2 pairs 5–48, 6–40, 8–30, 10–24.
- L3 pairs 12–20, 15–16.
- L4 grey red-crossed chips 7, 9, 11, 13, 14 slot into the gaps on the small row (between 6 and 8, 8 and 10, 10 and 12, 12 and 15), each with ✗ "remainder"; they fade after the line.
- L5 row `16 \times 16 = 256 > 240`, a stop bar after 15 on the small row. Numbers: 16, 256, 240.
- L6 the big-partner row (16 … 240) glows as a group, tag "above 15: already paired". No new numbers.
- L7 the 10 links flash in turn (no running count digits), chip `10 \text{ pairs} \times 2 = 20 \text{ factors}`; the 240 row in the
  target table gets "has 20" next to its "needs 20" and turns green. Numbers: 10, 2, 20.
- L8 the one strong motion beat: row `12 \times 20 = 240`, small tag "exactly one works", and Answer badge "D: 240" (shotcraft card for the reveal); chime at the END.

**sol2** (chapter "Solution 2: the factor recipe"; prime tiles Figure T, target table still top-right)
- L1 title chip "the factor recipe", then `240` breaks into tiles: four blue 2s, one amber 3, one pink 5 (row `240 = 2 \times 2 \times 2 \times 2 \times 3 \times 5`). Numbers: 240, 2, 3, 5 (said "four twos" → small chip "4 twos").
- L2 a picker column under the 2s: stacks with 0, 1, 2, 3, 4 blue tiles as said; chip "5 options". Numbers: 0, 1, 2, 3, 4, 5.
- L3 picker under the 3: "out / in" (0 or 1 tile) chip "2 options"; same under the 5, chip "2 options". Numbers: 2.
- L4 row `5 \times 2 \times 2 = 20` green, small tag "= pairs count". Numbers: 5, 2, 20.
- L5 recipe card (keep it on screen for the rest of the scene, top-left): "add 1 to how many times each prime appears, then multiply". Numbers: 1.
- L6–L9 one row per choice (rows stack, each with tiles + recipe + verdict), and the target table's "has" column fills for that row (red, ✗) as said:
  - L6 `144`: tiles 2,2,2,2,3,3 → `5 \times 3 = 15` ✗ "not 12". Numbers: 144, 4, 2, 5, 3, 15, 12.
  - L7 `180`: tiles 2,2,3,3,5 → `3 \times 3 \times 2 = 18` ✗ "not 15". Numbers: 180, 2, 3, 18, 15.
  - L8 `216`: tiles 2,2,2,3,3,3 → `4 \times 4 = 16` ✗ "not 18". Numbers: 216, 3, 4, 16, 18.
  - L9 `288`: tiles 2,2,2,2,2,3,3 → `6 \times 3 = 18` ✗ "not 24". Numbers: 288, 5, 2, 6, 3, 18, 24.
  If four tile rows don't fit, show each row on its own and keep only the verdict in the table.
- L10 target table full: 240 green ✓, others red ✗; "when?" chip: "big numbers, or many to test".

**traps** (chapter "Common traps"; one red card per trap, choice chip on the left)
- L1 card A (144): row `12 \times 12 = 144`, tag "used 12 as the count" ✗. Numbers: 144, 12.
- L2 card B (180): row `144 \to 15 \text{ factors}`, `12 \times 15 = 180`. Numbers: 180, 144, 15, 12.
- L3 same card: `180 \to 18 \text{ factors}`, "not 15" ✗; small tag "new number → new check". Numbers: 18, 15.
- L4 card C (216): the pair ladder from sol1 (small) with the 15–16 pair greyed / crossed "missed". Numbers: 216, 15, 16.
- L5 `9 \text{ pairs} \to 18 \text{ factors}`, `12 \times 18 = 216` ✗. Numbers: 9, 18, 12, 216.
- L6 card E (288): the ladder with the stop bar after 15 crossed out; the violet target chip "20" (from the table) marks a new stop at 20. Numbers: 288, 20.
- L7 16 and 20 join the small row in red, with links `16 \times 15`, `20 \times 12` pointing back to the old 15–16 and 12–20 pairs ("already counted"); chip `10 + 2 = 12` pairs. Numbers: 16, 20, 15, 12, 10, 2.
- L8 `12 \text{ pairs} \to 24 \text{ factors}`, `12 \times 24 = 288` ✗. Numbers: 24, 12, 288.
- L9 habit card: "count your answer's factors, then × 12" with a green check loop. Numbers: 12.

**variant** (chapter "Your turn: nine times")
- L1 card: "Exactly one positive whole number equals **9** times its number of factors. Which one?" Numbers: 9.
- L2 five choice chips appear as read: 72, 81, 108, 144, 162 (no letters needed; keep them in this order).
  (Chapter "Your turn" = variant + try2 ≈ 15 s; fine.)

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Nine times: the answer"; same table layout as sol1-target, header "÷ 9")
- L1 table: 72 → 8, 81 → 9, 108 → 12, 144 → 16, 162 → 18 (violet "needs"). Numbers: 9, 8, 12, 16, 18.
- L2 72 tiles 2,2,2,3,3 → `4 \times 3 = 12` ✗ "not 8". Numbers: 72, 3, 2, 4, 12, 8.
- L3 81 tiles 3,3,3,3 → `4 + 1 = 5` factors ✗ "not 9". Numbers: 81, 4, 3, 1, 5, 9.
- L4 162 = `81 \times 2`: 81's tiles + one blue 2 → `5 \times 2 = 10` ✗ "not 18". Numbers: 162, 81, 2, 5, 10, 18.
- L5 144 "has 15" (from sol2) ✗ "not 16"; 108 tiles 2,2,3,3,3 (no count yet). Numbers: 144, 15, 16, 108, 2, 3.
- L6 108 → `3 \times 4 = 12`, needs 12: green ✓, reveal "108" (strong beat), chime at the END. Numbers: 3, 4, 12, 108.

**recap** (chapter "Recap")
- L1 row `n \div 12 = \text{number of factors}` with violet "target" tag. Numbers: 12.
- L2 recipe card: "add 1 to how many times each prime appears, then multiply" with three blank colored prime tiles (no digits). Numbers: 1.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Count your age's factors!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"12 × Its Own Factors?"** (or "Twelve Times Its Factors?" if the × glyph looks thin).
- Figure: a big `n` in a circle with a pair ladder of blank "?" circles (5 pairs, no numbers) and a violet tag `n = 12 × (number of factors)`.
  Never 240, 20, the D badge or a choice row.

## meta.json (videos/2026-11-18-twelve-times-factors/meta.json)
- title (64 chars): `AMC 8 Practice: Counting Factors — Twelve Times Its Own Factors?`
- description:
  ```
  AMC 8 practice problem on counting the factors of a number, solved with factor pairs and the prime factorization factor-count rule. (Level 5 of 5)
  Exactly one positive whole number equals 12 times the number of its positive factors. Which one is it?
  Vantee turns the rule into a target for each choice, counts factors with factor pairs, then shows the faster "factor recipe" and explains every wrong choice.
  Then try the variant: nine times the number of factors.

  <chapter lines from tts.py>
  ```
- pinned_comment: `Exactly one positive whole number n equals 12 times the number of its positive factors. What is n: 144, 180, 216, 240 or 288? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_mixed_template:c1-395`, posts `[]`, no status.
