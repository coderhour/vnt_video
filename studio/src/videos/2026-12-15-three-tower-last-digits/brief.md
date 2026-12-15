# Build brief: 2026-12-15-three-tower-last-digits

AMC 10-style explainer (app-first), question `amc_practice_amc10_number_theory_template:c4-011` (difficulty 5).
Answer **481** = choice **C** (index 2). Variant (last three digits of 13^(4^5)) answer **361**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` override map (001 / 049 / 01 shown as digit strings).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Frame 1920×1080, y down, stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-11-18-tens-digit-3-2026` (tens digit of 3^2026, a 20-long list of two-digit
endings drawn as a clock + a squaring shortcut) and `2026-10-30-three-power-ends-01` (times 81 adds 80). Do NOT use a clock /
circular loop of 20 spots or a long horizontal list. Here the signature visuals are a vertical **squaring ladder** (Solution 1)
and an **odometer of three digit wheels** (Solution 2). Publish spacing: keep this away from those two.

**No figure** (bank has none). Number theory: the visuals are the tower, three-digit "ending" tiles, the ladder and equation rows.
No to-scale concern. Bank prompt (verbatim on the question card): "What are the last three digits of \(3^{(4^5)}\)?"
Choices in order: A 241, B 281, C 481, D 521, E 841 (lettered chips: the narration says "Choice C" etc.).

Hook pattern: **direct challenge** ("Gita dares you … Can you?"). Gita is a character only in the hook (no drawing of a
person needed; a small "Gita's dare" tag pill is enough). The hook names no method and no size, so it rules out no choice.

## TTS notes
- "Gita" = GEE-tah. If `--check` hears "Greta"/"Rita", reword minimally (keep the name) and report it.
- "three, raised to the power four to the fifth": keep the commas. "four to the fifth", "three to the twentieth" etc. are
  ordinal exponents; if one blurs, switch to "three to the power twenty" and list it.
- "zero zero one" / "zero four nine" are spoken digit by digit; captions show 001 / 049 via the `captions` map.

## Global rules
- Never show 481, a ✓ on chip C, `441² = 194,481`, or rung 10's value before sol1-square L8. sol1-square L7 must not show it
  either (it shows `441² = ?`).
- Never show 361, `481² = 231,361`, or rung 11 before variant-answer L5. variant and try2 show only the variant question.
- Pre-pause scenes (intro → try1) show no 1024 = 2^10, no "square", no 401/001, no ladder.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. In sol1-square L4–L6
  the voice says only the ENDINGS, so those rows read `721² = …841` (ellipsis), never the full product.
- Exponents in KaTeX: `3^{(4^5)}`, `3^{1024}`, `3^{20}`. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
  No `\tfrac`. No "mod" or "≡" on screen (say "ends in"). Never chain false equations: `401 × 81 = 32,481` is one row, the
  "ends in 481" is a separate highlight.
- Every spoken result stays on screen ≥ 2 s.
- Reveals (sol1-square L8, variant-answer L5): chime at the END of the line. Trap cards red `#ef4343`, correct green `#21c45d`.

## Shared visuals
- **Tower**: `3^{(4^5)}` in big KaTeX (base ~200 px, exponents proportionally), centered.
- **Ending tiles**: three square tiles `? ? ?` (~120 px, primary `#0cc281` outline) = "the last three digits". Grey "…" tiles
  to their left stand for the hidden rest of the number.
- **Ladder** (Solution 1): a vertical list, left column = power `3^{1}, 3^{2}, 3^{4}, …, 3^{1024}` (11 rungs, k = 0..10),
  right column = its ending (3, 9, 81, 561, 721, 841, 281, 961, 521, 441, 481). Each new rung slides in from below with a small
  "²" arrow from the rung above. Two columns of rungs (0–5 left, 6–10 right) so it fits above y 860. A rung counter
  "squarings: n / 10" in the corner.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tower big, center; under it the grey "…" tiles + three `?` ending tiles; a "Gita's dare" pill top-left.
On "Can you?" the `?` tiles pulse once. Numbers: 3, 4, 5 (in the tower).

### question, 3 lines
L1 ("Hi, I'm Vantee."): tower shrinks/moves top; the full question card + the **choice row (A–E)** appear at the START of
L1, so both are on screen by ~6–8 s. L2: highlight "last three digits" and the tower on the card. L3: each chip pulses as its
value is said (241, 281, 481, 521, 841).

### asked, 2 lines
L1: the tower's top `4^5` glows, an arrow "top first" points down to it; row `4^5 = 1024`. Numbers: 4, 5, 1024.
L2: tower morphs to `3^{1024}`; the grey "…" tiles stretch into a long strip running off-screen left (no digit count on
screen), the three `?` tiles stay. Numbers: 3, 1024, 3 (digits).

### try1 (pause, hold 5)
PauseCard with the question card + choice row still visible. `<Countdown seconds={5}>`.

### sol1-keep (chapter "Solution 1: square ten times"), 3 lines
L1: ending tiles in focus; the rest dims. Numbers: 3.
L2: word-only card "whole thousands × any whole number = whole thousands" next to the ending tiles; the grey "…" tiles get a
"thousands" label and an arrow showing they never reach the three ending tiles. No example numbers (none are spoken). Numbers: 3.
L3: row `1024 = 2 × 2 × … × 2` with a "10 twos" brace, then `= 2^{10}`. Numbers: 1024, 10, 2.

### sol1-square, 8 lines (the ladder)
L1: a word pill "square → exponent doubles" (no example numbers), then the ladder frame with rung 0 `3^{1}` → 3 and
empty rungs, counter 0/10. Numbers: 3, 10.
L2: rungs 1–3: `3^{2}`: 3² = 9, `3^{4}`: 9² = 81, `3^{8}`: 81² = 6,561 (the 6 greyed, 561 in the ending tile). Counter 3/10.
Numbers: 3, 9, 81, 6561.
L3: rung 4 `3^{16}`: `561² = 314,721` → ending 721. Counter 4/10. Numbers: 561, 314721.
L4: rung 5 `3^{32}`: `721² = …841`. Counter 5/10. Numbers: 721, 841, 5.
L5: rungs 6, 7: `3^{64}`: `841² = …281`, `3^{128}`: `281² = …961`. "Halfway" tag at the column break. Numbers: 281, 961.
L6: rungs 8, 9: `3^{256}`: …521, `3^{512}`: …441. Counter 9/10. Numbers: 521, 441, 9.
L7: rung 10 `3^{1024}` with `441² = ?`; the three ending tiles shake. Counter 10/10. Numbers: 10, 441, 3.
L8: `441² = 194,481` (194 greyed), 481 drops into the ending tiles, chip C turns green with ✓ — the strong motion beat.
Chime at line end. Numbers: 481.

### sol1-check, 2 lines
L1: in the ladder, the last two digits of each ending from rung 2 on get colored by value (81 green, 61, 21, 41 in three
other tints): 81 → 61 → 21 → 41 → 81. Numbers: 2, 81, 61, 21, 41.
L2: a bracket "loop of 4" over rungs 2–6 and 6–10; labels "rung 2", "+4", "+4" → "rung 10: 81" ✓ ("It fits!").
Numbers: 4, 81, 2, 8, 2.

### sol2-find (chapter "Solution 2: find a power ending in 001"), 5 lines
Signature visual: an **odometer** of three digit wheels showing the current ending.
L1: odometer shows `0 0 1` as the target (dashed outline). Numbers: 3, 001.
L2: row `…ABC × …001` → ends in `ABC` (letters in purple = "any ending"; no sample numbers). Numbers: 001, 3.
L3: rows `3^{5} = 243`, `243² = 59,049 = 3^{10}`. Numbers: 3, 5, 243, 59049, 10.
L4: odometer rolls to `0 4 9`; row `49² = 2,401`. Numbers: 049, 49, 2401.
L5: odometer `4 0 1`; row `3^{20}` ends in `401 = 1 + 400`. Numbers: 3, 20, 401, 1, 400.

### sol2-laps, 8 lines
L1: row `…01 × 400 = …400`, then "× 401 → ending + 400". Numbers: 01, 400, 401, 400.
L2: row `3^{100} = 3^{20} × 3^{20} × 3^{20} × 3^{20} × 3^{20}` (may wrap onto two rows); a counter "start: 1" and five
"+400" chips lighting one by one. Numbers: 3, 100, 5, 20, 1, 400, 5.
L3: `1 + 400 × 5 = 2,001` → odometer shows `0 0 1` (green). Numbers: 2001, 001.
L4: row `3^{1000} = (3^{100})^{10}` → ends in 001. Numbers: 3, 1000, 10, 100, 001.
L5: row `1024 = 1000 + 24`; `3^{1024} = 3^{1000} × 3^{24}`, the `3^{1000}` factor fades ("ends in 001, changes nothing").
Numbers: 1024, 1000, 24, 3.
L6: row `3^{24} = 3^{20} × 3^{4} = …401 × 81`. Numbers: 3, 24, 20, 4, 81.
L7: row `401 × 81 = 32,481`; 481 highlighted; small ✓ "same answer". Numbers: 401, 81, 32481.
L8: "When to use it" pill: "Find a power ending in 001 → skip whole laps". Numbers: 001.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed. Reuse a mini ladder.
- L1–L2 (E, 841): mini ladder stopped at rung 5 `3^{32}` → 841, label "5 squarings"; L2 row `4^5 = 2^{10}` → "10 squarings".
  Numbers L1: 841, 5. L2: 4, 5, 2, 10.
- L3 (B, 281): rung 6 `3^{64}` → 281, label "6 squarings". Numbers: 281, 3, 64, 6.
- L4 (D, 521): row `4^4 = 256`, rung `3^{256}` → 521. Numbers: 521, 4, 256.
- L5 (A, 241): ladder endings column with "241?" not found (search sweep), then 241's "41" vs required "81" in red.
  Numbers: 241, 41. (Optionally also grey out D and E chips' last two digits 21 / 41 — no new spoken numbers.)

### variant (chapter "Your turn: thirteen in the tower"), 1 line
Tower `13^{(4^5)}` big with three `?` ending tiles. Numbers: 13, 4, 5. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Thirteen in the tower: the answer"), 5 lines
L1: a second ladder (purple) beside a ghost of the 3-ladder: `13² = 169`, `169² = 28,561`. Numbers: 13, 169, 28561.
L2: 561 on the purple ladder links with an arrow to rung 3 (`3^{8}` → 561) on the green ladder. Numbers: 561, 3.
L3: the purple ladder slides so each rung sits one rung ahead of the green one; purple rung 10 lines up with green rung 11
(empty), right after 481. Numbers: 13, 3, 10, 481.
L4: row `481² = ?`. Numbers: 481, 3.
L5: `481² = 231,361` (231 greyed), `361` in green tiles, ✓; chime at line end. Numbers: 361.

### recap (chapter "Recap"), 2 lines
L1: card with three icons: "Keep 3 digits" · "Square to jump" · "Skip whole laps (…001)". Numbers: 3, 001.
L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep your towers tidy, and happy squaring!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Can You Crack It?"** (no word shared with the title). Figure: the tower `3^{(4^5)}`
huge, with a grey "…" strip and three glowing `? ? ?` ending tiles. Never 481, no choice row, no 1024 / 2^10, no 001.

## Title + thumb options (picked #1)
1. "Last 3 Digits of 3^(4^5)? | AMC 10 Number Theory" / "Can You Crack It?"  ← picked: the search words ("last 3 digits",
   the expression) lead, 48 chars; beat #2 because "How Does It End?" is vaguer for search.
2. "3 to the Power 4^5: How Does It End? | AMC 10 Number Theory" / "Too Big to Write!"
3. "A 489-Digit Monster: Find Its Ending | AMC 10 Number Theory" / "Last 3 Digits?"
4. "Gita's Dare: The Ending of 3^(4^5) | AMC 10 Number Theory" / "Crack This Tower?"
5. "How Does 3^1024 End? | AMC 10 Number Theory" / "A Monster Power"
Query test: "last three digits of 3^1024 / power tower", "AMC 10 number theory last digits" → "Last 3 Digits", "3^(4^5)",
"AMC 10 Number Theory" in the title; "last three digits", "huge power", "power tower", "modular arithmetic" in description lines 1–3.

## meta.json
Written at `videos/2026-12-15-three-tower-last-digits/meta.json` (builder adds chapters + "Sound effects: Freesound (CC0).").
