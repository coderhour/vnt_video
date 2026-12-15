# Build brief: 2026-12-15-pair-product-clues

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c6-120` (difficulty 5). Answer **18** (fifth
choice, index 4). Variant (ab + cd = 27, ac + bd = 18, ad + bc = 22) answer **14**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on; every line with a variable has a caption override in lowercase maths.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame
(y down). Stage above y ≈ 860.

Near-twin by wording: `2026-12-01-pentagon-parallel-diagonals` (different problem: geometry). No real twin found
(checked AMC 10 algebra titles, the Factoring Identities / Simon's Trick formula videos). Related topic only:
`2026-11-12-simons-factoring-trick` (factoring into a product) — keep visuals different from its rectangle (ours is
a 2×2 area model with four product cells, not an xy + ax + by rectangle).

Bank prompt (verbatim on the question card): "Positive integers \(a\), \(b\), \(c\) and \(d\) satisfy
\[ab+cd=38,\qquad ac+bd=34,\qquad ad+bc=43.\] What is \(a+b+c+d\)?"
Choices (in this order): 9, 12, 15, 17, 18.

Hook pattern: **guess-first** (asks for a NUMBER guess: "Guess their total now!"). Character: Inez (story only; the
bank prompt names no one). No size claim, no method named, no choice ruled out.

## LETTER COLLISION (most important rule)
The unknowns are a, b, c, d and choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Choice row = five value chips **without letters** (no A–E labels anywhere). The reveal highlights the **18** chip by value.
- Variables on screen: lowercase italic KaTeX (`a`, `b`, `c`, `d`), always in brand purple `#7b61ff`.
- Spoken text uses capitals ("A times B") only so TTS reads the letter name; captions show lowercase maths (overrides).
  If `--check` hears "a" as "uh"/"eh" or "B" as "be", reword minimally ("the letter A") and list it.

## Global rules
- Pre-pause (intro, question, asked, try1): never show 77, 81, 72, 18, any factor pair, any pair sum, any area
  model. Only the four "?" tiles, the three clues, the question and the choice chips.
- Never show 18 as a result (green chip, "= 18", "total = 18") before sol1-factor L4 ("Eighteen!"). L3 shows `7 + 11 =`
  with an empty slot; 18 fills in on L4.
- Never show the values 2, 5, 7, 4 as a, b, c, d before sol2 L3/L4. The sol1 area model must use generic unequal
  pieces (proportions below), NOT 2:5 by 7:4, and carry no numbers on its sides.
- Never show the variant's 49, 40, 7 × 7 or 14 before variant-answer. variant and try2 show only the new clues.
- Shown == said: each line's new numbers are exactly the ones spoken. Every spoken result stays on screen ≥ 2 s.
- Full question card (clues + question) AND the choice-chip row on screen by ~8 s: they appear at question L1 ("Hi,
  I'm Vantee.") silently; L3–L5 then highlight what is read. Intro is one line (≤ 14 words).
- Math ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880, one idea per row, `\dfrac` never `\tfrac`.
  Never chain equations into a false statement; `18 + 22 = 40` and `40 = 4 × 10` are separate rows.
- Products written `ab`, `cd` (juxtaposed) in clues; products of sums as `(a + b)(c + d)`.
- Answer reveals (sol1-factor L4, variant-answer L4): chime at the END of the line, green `#21c45d` badge.
- Trap cards use error red `#ef4343`. Strike only false trap rows, never a true equation.

## Shared visuals
- **Clue cards:** three stacked rows, labelled "Clue 1 / Clue 2 / Clue 3":
  `ab + cd = 38`, `ac + bd = 34`, `ad + bc = 43`. Reused small (scale ~0.6, top-left, x 60–700, y 90–330) in every
  solution scene so the kid always sees them; the clues used on a line glow.
- **Number tiles:** four rounded tiles `a  b  c  d`, each with a "?" under the letter (pulse gently pre-pause).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the four "?" tiles big, center (y ≈ 300), with three blank-ish clue cards fanned under them (show the clue
equations already: numbers 38, 34, 43 are fine, they're in the question). A "Guess the total!" pill pops on "Guess
their total now!". A small name tag "Inez" by the tiles. No numbers other than 38, 34, 43.

### question, 5 lines
- L1: tiles slide up/shrink; the full prompt card (verbatim) + the choice chips (9, 12, 15, 17, 18, no letters) appear.
- L2: highlight "Positive integers a, b, c and d".
- L3: highlight clue 1, then clue 2. L4: highlight clue 3, then "What is a + b + c + d?".
- L5: chips pulse one by one as each value is said.

### asked, 2 lines
Right panel "What we know".
- L1: "4 unknowns · 3 clues" with a small "too few?" tag. Numbers: 4, 3.
- L2: the four tiles with a bracket under all four: "we need only a + b + c + d". No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips visible.

### sol1-pair (chapter "Solution 1: add clues in pairs"), 4 lines
- L1: clue 2 and clue 3 glow, slide together; row `34 + 43 = 77`. Numbers: 2, 3, 34, 43, 77.
- L2: row `ac + ad + bc + bd = 77` (terms reordered from the two clues; animate each term flying from its clue).
- L3: **area model** (center-right, x ≈ 900–1560, y ≈ 260–760): a rectangle split by one horizontal and one vertical
  line. Left edge labelled `a` (top part, height 190) and `b` (bottom part, height 270) with a brace "a + b";
  top edge labelled `c` (left part, width 400) and `d` (right part, width 260) with a brace "c + d". Cells fill in
  one at a time: `ac`, `ad`, `bc`, `bd` (each matching term in the L2 row lights up as its cell fills). No numbers.
- L4: whole rectangle outlined green; row `(a + b)(c + d) = 77` (strong motion beat: the four terms collapse into the
  product). Numbers: 77.

### sol1-more, 4 lines
Keep `(a + b)(c + d) = 77` as row 1 of a stack of three product rows (left-center, x ≈ 120–900).
- L1: clues 1 and 3 glow; `38 + 43 = 81`. Numbers: 1, 3, 38, 43, 81.
- L2: row 2 `(a + c)(b + d) = 81`.
- L3: clues 1 and 2 glow; `38 + 34 = 72`, then row 3 `(a + d)(b + c) = 72`. Numbers: 1, 2, 38, 34, 72.
- L4: under each row, the two factors get a bracket "factor + factor = a + b + c + d" (same purple label under all three).
  A "same total!" pill. No new numbers.

### sol1-factor, 6 lines
- L1: a "77" factor tree: `7 × 11` and `1 × 77`. Numbers: 77, 7, 11, 1.
- L2: note "each factor ≥ 2" (a + b with a, b ≥ 1); strike the `1 × 77` row in red. Numbers: 2, 1, 77.
- L3: row `7 + 11 =` with an empty answer slot. Numbers: 7, 11.
- L4: slot fills **18**; the 18 chip in the choice row turns green with ✓ (chime at line end).
- L5: rows `81 = 9 × 9` → `9 + 9 = 18` ✓ and `72 = 6 × 12` → `6 + 12 = 18` ✓ (two separate rows each). Numbers: 81, 9,
  72, 6, 12, 18.
- L6: list `81: 1 × 81, 3 × 27, 9 × 9` → totals chips `82, 30, 18`; the 18 chip links to the earlier `7 + 11 = 18`.
  Numbers: 81, 18, 30, 82, 77 (the 1 × 81 / 3 × 27 factors may appear as small grey chips). 78 is NOT shown.

### sol2 (chapter "Solution 2: find the four numbers"), 5 lines
Rows on the right, tiles `a b c d` at top (still "?").
- L1: three rows `a + b = 7`, `a + c = 9`, `a + d = 6` (each picked from a product: tag "from 77", "from 81", "from 72").
  Numbers: 7, 9, 6.
- L2: `7 + 9 + 6 = 22`; beneath, a tally "a a a b c d" (the letter a three times, others once). Numbers: 7, 9, 6, 22.
- L3: regroup the tally as "(a + b + c + d) + a + a" → `18 + 2a = 22`; then `22 − 18 = 4`, `a = 2` (separate rows).
  Numbers: 18, 22, 4, 2.
- L4: tiles fill: a = 2, b = 5, c = 7, d = 4; row `2 + 5 + 7 + 4 = 18`; each clue card gets a green ✓ (no extra
  numbers). Numbers: 5, 7, 4, 18 (2 already shown).
- L5: "When to use it" pill: "you need the numbers · double-check the total". No numbers.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice headed by its value; the voiced card full opacity, the others dimmed.
- L1 (9): `81 = 9 × 9` with one 9 circled red: "one factor = a + c only". Numbers: 9, 81.
- L2 (12): `72 = 6 × 12`, the 12 circled red. Numbers: 12, 72, 6.
- L3: under both cards: "each factor = 2 numbers (like a + c), not all 4". Numbers: 2, 4.
- L4 (17): `72 = 8 × 9` → `8 + 9 = 17` (separate rows; red tag "closest pair"). Numbers: 17, 72, 8, 9.
- L5: `77 → 7 + 11 = 18` beside it; a red tag "total = 17?" gets struck (never strike the true row `8 + 9 = 17`). Numbers: 77, 18, 17.
- L6 (15): two rows: `(a + c) + (a + d)` and `9 + 6 = 15`. Numbers: 15, 9, 6.
- L7: tally "a a c d": a twice (red), b missing (red gap). Red tag "not a + b + c + d". No new numbers.

### variant (chapter "Your turn: three new clues"), 3 lines
New clue cards (fresh colour accent): `ab + cd = 27`, `ac + bd = 18`, `ad + bc = 22`, then "a + b + c + d = ?".
Numbers: 27, 18, 22. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant clues. Countdown 5.

### variant-answer (chapter "New clues: the answer"), 5 lines
- L1: clues 1 and 3 glow; `27 + 22 = 49`, then `(a + c)(b + d) = 49`. Numbers: 1, 3, 27, 22, 49.
- L2: `49 = 7 × 7` and `1 × 49` (struck: "each factor ≥ 2"). Numbers: 49, 7, 1, 2.
- L3: `7 + 7 =` with empty slot. L4: slot fills **14**, green badge, chime at line end.
- L5: `18 + 22 = 40`, then `40 = 4 × 10`, then `4 + 10 = 14` ✓ (three rows). Numbers: 2, 3, 18, 22, 40, 4, 10, 14.

### recap (chapter "Recap"), 3 lines
- L1: card "Add the clues in pairs: sums of products → products of sums" with a mini area model (no numbers).
- L2: card "The two factors share one total → factor pairs pin it down". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy pairing!" />` (line: "Next time clues look tangled, try
  pairing them up. Happy pairing!").

## Title + thumb options (pick: 1)
1. `ab + cd = 38: Find a + b + c + d | AMC 10 Algebra` (49) · thumb **"Too Few Clues?"**
2. `Only 3 Clues for 4 Numbers? | AMC 10 Algebra` · thumb "Find the Total"
3. `4 Hidden Numbers, 3 Clues | AMC 10 Algebra` · thumb "Sum = ?"
4. `ac + bd = 34, ad + bc = 43: Total? | AMC 10 Algebra` · thumb "Guess the Sum"
5. `Guess the Total: ab + cd = 38 | AMC 10 Algebra` · thumb "3 Clues. 4 Numbers."
Why 1 beat 2: the equation is exactly what a kid or parent types into search ("ab+cd ac+bd ad+bc a+b+c+d"), and
"Too Few Clues?" adds the puzzle tension without repeating any title word.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Too Few Clues?"**. Figure: the four "?" tiles `a b c d` (purple) over the
three clue rows `ab + cd = 38`, `ac + bd = 34`, `ad + bc = 43`. Never 18, no area model, no 77/81/72, no choice row.

## meta.json
Written by the solver at `videos/2026-12-15-pair-product-clues/meta.json`; the builder adds chapter lines to the
description (before "Sound effects" if added).
