# Build brief: 2026-11-29-ababa-by-72

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-094` (difficulty 5). Answer **15**
(third choice, index 2; the number is 69696 = 72 × 968). Variant (AABAA divisible by 72) answer **12** (88488).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; the `captions` map overrides lines with ABABA / 69696-style numbers.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number-theory video: the visuals are a five-tile digit strip, equation rows and short
lists of three-digit endings. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "There is exactly one five-digit number of the form
\(\underline{a}\,\underline{b}\,\underline{a}\,\underline{b}\,\underline{a}\) that is divisible by \(72\). What is \(a + b\)?"
Choices (in this order): 9, 12, 15, 17, 18.
On screen write the letters as capital A and B everywhere except inside the verbatim prompt card (narration says "A", "B").

Hook pattern: **real-world setup** (a person + one line of story: "Kenji's lock code zigzags between two digits. It's a
multiple of seventy-two. Crack it!"). No size claim, no method named, rules out no choice. Kenji appears only in the
intro; the question card is the bank prompt.

## LETTER COLLISION (most important rule)
The puzzle's digits are A and B, and choices are normally lettered A–E. The narration NEVER says "choice A/B…".
- The choice row shows the five values as chips **without letters** (no A–E labels anywhere).
- The reveal (sol1-eight L6) highlights the **15** chip by value.
- In equations and tiles A and B are always the puzzle's digits: italic, A in brand secondary `#7b61ff`, B in primary
  `#0cc281` (one color per letter throughout, so "A sits in places 1, 3, 5" reads at a glance).
- **Hide the choice row** from the variant scene on (variant, try2, variant-answer, recap): the variant's answer 12 is a
  main-question choice that the traps just called wrong.

## TTS notes
- "A, B, A, B, A", "Three A's and two B's", "three A plus two B", "A sits in places…", "read B, A, A", "A is two with B
  one": if `--check` hears "a"/"as"/"be"/"bee" or drops a letter, reword minimally ("the letter A", "digit A") and list
  the change. No line starts with a bare letter (verify.py asserts it).
- Five-digit numbers are read digit by digit ("six, nine, six, nine, six"); keep every digit. Three-digit endings are read
  as "two hundred sixty-two"; if a list loses an item, split the line rather than drop it.

## Global rules
- The full question card AND the choice-chip row are on screen by ~8 s: bring them in together at question L1
  ("Hi, I'm Vantee.", ≈ 5 s); question L4 only highlights each chip as it is said.
- Pre-pause scenes (intro, question, asked, try1) show no "8 × 9", no "A is even", no 18 / 36, no candidate.
- Never show 696, 69696, 87, 968 or a ✓ on 15 before sol1-eight L3 (696) / L4 (69696) / L6 (15). The lead-in L5
  "And A plus B is…" shows `A + B = ?` only; "15" appears on L6 (own line, chime at line end).
- Never show "18 or 36" before sol1-nine L4, or the five candidate pairs before sol1-nine L5–L6.
- Never show 488, 88488, 61 or 12 in the variant scenes before variant-answer L4 (488, 61, 88488) / L6 (12). The variant
  and try2 cards show only the variant question (no choices, no hints).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No "mod", no "≡".
  Write "+", "×", "=", "÷", and words.
- Trap cards use error red `#ef4343`; passing checks success `#21c45d`. Failing three-digit endings get a red ✗ (no
  strike-through on a true statement), passing ones a green ✓.

## Shared visual: the digit strip
Five big tiles in a row, centered, ~150 px wide each: `A | B | A | B | A`, A tiles purple, B tiles green (pale fill,
colored letter). Above the tiles, small place numbers 1–5 appear only in `asked` L1. Reuse the strip (scale ~0.6, top of
stage, y ≈ 120) in every solution scene. When digits are known, tiles flip to show them (e.g. 6 9 6 9 6).
A bracket under the last three tiles labelled "last 3 digits" is the eight-test marker; a bracket over all five labelled
"digit total" is the nine-test marker. Variant strip: `A | A | B | A | A`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the digit strip styled as a lock-code keypad display (rounded dark bezel around the five tiles, tiles show
A B A B A), a small padlock icon at its left, and a "÷ 72" badge at its right. Tiles gently alternate glow A/B (zigzag).
Numbers on screen: 72 (two = "two digits": no numeral needed). "Crack it!" pill pops on the last words.

### question, 4 lines
Strip slides up to y ≈ 180 (scale 0.7); the full prompt card + the five value chips (no letters) appear under it on L1.
- L2: highlight "five-digit number of the form ABABA" in the prompt.
- L3: highlight "exactly one", "divisible by 72" and "a + b". Numbers: 72.
- L4: chips pulse one by one as said: 9, 12, 15, 17, 18.

### asked, 2 lines
Strip big, center.
- L1: place numbers 1–5 above the tiles; A tiles (1, 3, 5) glow, then B tiles (2, 4). Numbers: 1, 3, 5, 2, 4.
- L2: the first tile shows "0" in red with "4-digit?" note (the strip collapses to 4 tiles for a moment), then back;
  row "A ≠ 0". Numbers: 0, 5 ("five digits" label "5 digits").

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + value chips still visible, calm.

### sol1-split (chapter "Solution 1: nine test, then eight"), 4 lines
Strip at top. Center rows:
- L1: `72 = 8 × 9` (72 splits into two boxes, 8 and 9). Numbers: 72, 8, 9.
- L2: row "8 and 9 share no factor" → `÷ 8 ✓ and ÷ 9 ✓ → ÷ 72 ✓`. Numbers: 8, 9, 72.
- L3: a grey side card: `72 = 6 × 12`, then `12 ÷ 6 ✓`, `12 ÷ 12 ✓`, `12 ÷ 72 ✗` (red ✗ on the last). Numbers: 6, 12, 72.
- L4: the last tile (A, place 5) glows; row "multiple of 72 → even → A is even" and chips `A = 2, 4, 6, 8`.
  Numbers: 72, 2, 4, 6, 8.

### sol1-nine, 6 lines
Nine-test bracket over the strip.
- L1: row `digit total = A + B + A + B + A = 3A + 2B` (the three A's slide together, then the two B's). Numbers: 9, 5, 3, 2.
- L2: under `3A` an "even" tag (A even), under `2B` an "always even" tag, then `3A + 2B = even`. Numbers: 3, 2.
- L3: row `even + multiple of 9 → multiple of 18`; row `max: 3 × 8 + 2 × 9 = 24 + 18 = 42`. Numbers: 9, 18, 24, 42
  (the 3, 8, 2, 9 in the max row are the shown factors of 24 and 18; keep them, they are the "at most" story).
- L4: a number line 0–42 with dots at 18 and 36 (green); 9, 27 not marked. Numbers: 18, 36.
- L5: column "3A + 2B = 18": rows `A = 2, B = 6`, `A = 4, B = 3`, `A = 6, B = 0`, one per spoken pair. Numbers: 18, 2, 6, 4, 3, 0.
- L6: column "3A + 2B = 36": rows `A = 6, B = 9`, `A = 8, B = 6`. Then the five pairs collapse into five candidate
  number chips: 26262, 43434, 60606, 69696, 86868 (neutral color) with a "5 candidates" badge. Numbers: 36, 6, 9, 8, 5.
  (The candidate chips are the spelled-out pairs; 69696 must look exactly like the other four — no highlight.)

### sol1-eight, 7 lines
Eight-test bracket under the last three tiles.
- L1: row `1000 ÷ 8 ✓` (no `8 × 125`: 125 is not said) and the bracket "last 3 digits". Numbers: 8, 1000, 3.
- L2: under each candidate chip, its last three digits: 262, 434, 606, 868, each `÷ 8` with a red ✗ as said. (696's
  ending stays greyed, unrevealed.) Numbers: 262, 434, 606, 868.
- L3: 696 un-greys: `696 = 8 × 87` green ✓. Numbers: 696, 8, 87.
- L4: the strip tiles flip to 6 9 6 9 6, the other four candidate chips fade; rows `A = 6`, `B = 9`. Numbers: 69696, 6, 9.
- L5: row `A + B = ?`. No numbers.
- L6: `6 + 9 = 15`, the 15 chip turns green with ✓ (strong motion beat, chime at line end). Numbers: 15.
- L7: row `72 × 968 = 69,696`. Numbers: 72, 968, 69696.

### sol2 (chapter "Solution 2: eight test first"), 5 lines
- L1: strip with the eight-test bracket; row "ending ABA, A even". No numbers.
- L2: a 2-column list of endings, grouped by A (2 / 4 / 6 / 8), each appearing as said: 232, 272, 424, 464. Numbers: 8 + those.
- L3: 616, 656, 696, 808, 848, 888. (10 rows total.)
- L4: the other nine digit totals are not spoken, so don't show them: a fast sweep gives each row a grey ✗, except 696,
  which shows `3A + 2B = 36`, `÷ 9 ✓` in green. Then the full number 69696. Numbers: 10 ("all ten"), 69696, 36, 9.
- L5: "When to use it" pill: "the 8 test leaves fewer options". Then a small scoreboard: "9 first: 5", "8 first: 10".
  Numbers: 8, 10, 5.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its value (no letters). Voiced card full opacity, others dimmed.
- L1–L3 (9): L1 row `A + B` vs `A + B + A + B + A` (the short one red, label "only 2 digits"). Numbers: 9, 5.
  L2: strip 2 7 2 7 2, `272 ÷ 8 ✓`, `2 + 7 = 9`. Numbers: 27272, 8, 2, 7, 9.
  L3: `2 + 7 + 2 + 7 + 2 = 20`, "20 is not a multiple of 9" red. Numbers: 5, 20, 9.
- L4 (12): strip 8 4 8 4 8, `848 ÷ 8 ✓` green, then `8 + 4 + 8 + 4 + 8 = 32` red ("÷ 9 ✗"). Numbers: 12, 8, 84848, 32.
  (Don't show 848 = 8 × 106: 106 is not said.)
- L5 (18): strip 9 9 9 9 9, `÷ 9 ✓` green, last tile red with "odd". Numbers: 18, 8, 99999, 9.
- L6 (17): `8 + 9 = 17`; two mini strips: 8 9 8 9 8 with `898 ÷ 8 ✗`, and 9 8 9 8 9 with last tile red "odd".
  Numbers: 17, 8, 9, 89898, 98989.
(All trap claims are checked in verify.py: with "A + B" in place of the digit total, 27272 is the only number that passes.)

### variant (chapter "Your turn: AABAA"), 2 lines
Choice row gone. Variant strip `A | A | B | A | A` big, center, with "÷ 72" badge. L1: tiles glow in order; L2: "A + B = ?".
Numbers: 5, 72.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "AABAA: the answer"), 6 lines
- L1: last tile glows → "A even"; row `digit total = 4A + B`. Numbers: 4.
- L2: four rows, one per spoken pair: `A = 2, B = 1`, `A = 4, B = 2`, `A = 6, B = 3`, `A = 8, B = 4` (their totals 9/18/27/36 are
  not spoken: don't show them). Numbers: 9, 2, 1, 4, 6, 3, 8.
- L3: eight-test bracket over the last three tiles (B A A); endings 122, 244, 366, 488 appear as said. Numbers: those.
- L4: 122, 244, 366 get red ✗; `488 = 8 × 61` green ✓; strip flips to 8 8 4 8 8. Numbers: 488, 8, 61, 88488.
- L5: `A + B = ?`.
- L6: `8 + 4 = 12` with a green "12" badge (chime at line end). Numbers: 12.

### recap (chapter "Recap"), 3 lines
- L1: card "A zigzag number hides its secrets in two places: the digit total and the ending." Show the strip with both
  brackets (total over all five, ending under the last three). No numbers.
- L2: card `72 = 8 × 9`: "9 → digit total", "8 → last 3 digits". Numbers: 72, 8, 9, 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun cracking!" />`. Sign-off line as spoken:
  "Dream up a zigzag code of your own, then test it with eight and nine. Have fun cracking!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which Two Digits?"**. Figure: the lock-code digit strip `A B A B A` big (purple A
tiles, green B tiles, "?" shimmer) with the padlock icon and a "÷ 72" badge. Never 15 or 69696, no choice row, no "8 × 9".

## Title + thumb options (picked: 1)
1. `ABABA Divides by 72: What's A + B? | AMC 8 Divisibility` (55) / thumb "Which Two Digits?"
2. `Kenji's Zigzag Code Is a Multiple of 72 | AMC 8 Divisibility` (59) / "Crack It?"
3. `Only One ABABA Works for 72. Which? | AMC 8 Divisibility` (55) / "Two Digits, Taking Turns"
4. `A Zigzag Number Divisible by 72 | AMC 8 Number Theory` (52) / "Find A + B?"
5. `Two Digits Take Turns. Divisible by 72? | AMC 8 Number Theory` (60) / "One Number Only"
Why 1 beat 2: it carries the exact form a searcher types ("ababa divisible by 72") and the question itself; the
name in 2 is invisible to search and "Crack It?" is close to a thumb hook already used this batch.
Query test: "ababa divisible by 72" (title), "AMC 8 divisibility by 72" (title), "divisibility rules 8 and 9" (description line 3).
