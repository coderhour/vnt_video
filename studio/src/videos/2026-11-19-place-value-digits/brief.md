# Build brief: 2026-11-19-place-value-digits

AMC 8 Core Formulas series (read `.claude/skills/math-formula/SKILL.md` AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). App-first: `meta.json` has `"mp4": "pending"`. Model videos: `2026-11-12-divisibility-rules` (digit tiles,
place-value blocks), `2026-11-12-number-bases`. No `question_id`: `"contest": "AMC 8"`, `"formula": "amc8-place-value"`.
Badge (Explainer `badge` prop): `AMC 8 Core Formula`.

`narration.json` (69 lines, `caption_digits: true` + `captions` overrides for every line with letters) and `verify.py`
are the contract: do not change maths or meaning; reword only for TTS and list every reworded line. The challenge scenes
(`last-answer`, `challenge`) are NOT written yet: `challenges.py` inserts them before `summary` later, so leave the
Composition's scene map open for them (same pattern as the model videos). Line numbers below are 1-based within each scene.

Expected length ≈ 8 min before the challenge scenes (998 words at the series' ≈ 0.5 s/word). If `tts.py` prints more than
8:30, tell the author; don't cut lines yourself.

## TTS risks (watch `--check`)
- Single letters: "a" can be heard as the article, "c" as "see", "M" as "em". If a line mismatches, the sanctioned reword is
  "digit a" / "digit c" / "block M" (first mention in that line only). "a b" / "a b c" (traps L1, summary L1) are the
  letters read one by one; if they merge, use "a, b" / "a, b, c".
- Plural number words: "two nines gained, eight nines lost: six nines lost" (proof L5). If misheard, "two groups of nine
  gained, eight lost: six groups lost".
- "ten M" (ex3-solve L3–L4) must not become "tenem"; reword "ten times M" if needed.

## Colours (one meaning each, whole video, figure AND KaTeX)
- digit **a** = violet `C.violet` #7b61ff; digit **b** = amber `C.amber` #f59f0a; digit **c** = blue `C.blue` #3c83f6;
  block **M** = pink `#e0458f` (define locally as `PINK`). These follow the LETTER everywhere: in 82 the 8 is the a-digit
  (violet) and the 2 is the b-digit (amber), and they keep those colours after the flip (the colour travels with the digit).
- Digit tiles (every written number with a role: 82, 345, 52, the ex2/ex3 numbers): 100×124 px rounded tiles, 80 px Nunito
  bold digits, 14 px gap, 3 px outline in the digit's colour, pale fill. Neutral tiles (digits with no letter) = slate outline.
  Blank-digit tiles show `?` in the letter's colour.
- Gained cubes = the digit's colour, lighter, with a 2 px primary-green outline and a `+9` label in primary green.
  Lost cubes = ghosted (25 % opacity) slate, `−9` label in `C.muted`. Never red for the proof: red `C.red` is for traps
  and wrong choices only. Answers success green `C.green`.

## Layout (all stage content above y ≈ 860)
Two-panel scenes: **figure panel** x 80–1000, **rows panel** x 1060–1860 (KaTeX ≥ 56 px, one idea per row, ≤ 5 rows
visible; fade older rows). Question cards: y 120–330, full width, 52 px text; choices row at y 360 (`Choices`, ≥ 48 px).
Longest KaTeX row must end before x ≈ 1880. Write the overline numbers as `\overline{ab}` in KaTeX.

## Blocks (says, proof, Thumb, short) — build exactly
Flat 2D front view. **Cube = 28 px** square (1.5 px darker grid line). **Rod** = 1 × 10 cubes standing (28 × 280).
Flat (says only) = 10 × 10 at cube 22 px (220 × 220).
All moves are pure translations or a rod growing/shrinking from its BOTTOM cube (the bottom cube never moves); ~25 frames
per piece, 8–10 frame stagger between copies.

## Scenes

**intro** (frame 0, no fade-in): tiles `8` (violet) `2` (amber) at the centre top (x 846–1074, y 150). L1 on "Flip"
(≈ t 0.05): copies of the two tiles drop 190 px into a second row and swap places on arcs (each tile its own path, 30
frames): second row reads `2 8`. On "the gap": a `−` left of the second row and a bar under it; under the bar a big pulsing
violet `?` tile. NEVER show 54 here.

**hello**: L1 title "Place Value" (≥ 96 px) + subtitle "and digit equations" (56 px) over the hook rows (faded to 30 %).
L2 a small chip row: `\overline{ab}`, `\overline{abc}`, `9`, `99` drifting in (decoration only, no numbers beyond those).

**says**:
- L1 tiles `3 4 5` (neutral) at x 120, y 110 (small, 64 px tiles). Blocks drop in, hundreds → tens → ones, bottoms on
  y 470: flats at x 120, 360, 600; rods (22 × 220) at x 860, 896, 932, 968; cubes (22 px) at x 1010, 1040, 1070, 1100,
  1130. Labels at y 520 (48 px): `3 hundreds`, `4 tens`, `5 ones`; each tile glows as its group is named.
- L2 blocks fade to 20 %; big formula card centre (≥ 80 px): letter tiles `a` `b` (violet, amber) above
  `\overline{ab} = 10{\color{violet}a} + {\color{amber}b}`; a small place header over the tiles `tens | ones`.
- L3 second row: tiles `a b c` and `\overline{abc} = 100a + 10b + c` (a violet, b amber, c blue), header
  `hundreds | tens | ones`.
- L4 two chips under the card: `each digit: 0 – 9`, `first digit ≠ 0` (the a tile gets a small `≥ 1` tag).
- L5 the flip formula, framed (≥ 80 px): `\overline{ab} - \overline{ba} = 9(a - b)`.
- L6 check rows: `52 - 25 = 27`, then `5 - 2 = 3`, `9 \times 3 = 27` ✓ (green tick at line end).

**proof** (figure panel; tiles `8 2` small at x 120, y 110):
- L1 8 violet rods at x = 120 + 44·i (i = 0…7), bottoms on y 470 (tops 190); 2 amber cubes at x 500 and 544, bottoms on
  y 470. Labels at y 520: `8 tens` (violet), `2 ones` (amber).
- L2 the small tiles swap to `2 8` (same arc move as the intro). Labels become `2 → tens`, `8 → ones`. Nothing else moves yet.
- L3 the two amber cubes GROW upward into amber rods, one after the other (25 frames each): the 9 new cubes per rod in
  light amber with green outline; `+9` (green, 48 px) above each. Rows panel: `+\,9 + 9 = 2 \times 9`.
- L4 the eight violet rods SHRINK down to one cube each (top 9 cubes ghost out, staggered 8 frames); `−9` (muted)
  above each. Rows: `-\,8 \times 9`. Then tidy (pure slides, 20 frames): the 2 amber rods slide to x 120, 164; the 8
  violet cubes slide into a row at x 240 + 40·i, bottoms on y 470. Labels: `2 tens`, `8 ones` — the picture now reads 28.
- L5 rows: `8 \times 9 - 2 \times 9 = 6 \times 9 = 54`; then the hook's bar row returns small at the top of the rows
  panel: `82 - 28 = 54` ✓ (the intro's `?` is answered; soft chime at the END of the line).
- L6 `6 = {\color{violet}8} - {\color{amber}2}` with a bracket label `difference of the digits`.
- L7 clear the rows; algebra, one row at a time (all four on screen; the middle row is the step the voice skips):
  `(10a + b) - (10b + a)`, `= 10a + b - 10b - a`, `= 9a - 9b`, `= 9(a - b)` (framed).
- L8 a single rod and a single cube side by side, big (cube 40 px), `10 - 1 = 9`; card "Not magic: a rod and a cube
  differ by 9" (≥ 72 px). Hold 1 s.

**ex1** (card): L1–L2 question text as read (no choices). Two blank tiles `?` (violet a) `?` (amber b) at x 120, y 400.
**ex1-solve** (rows panel, one row per line; blank tiles stay on the left):
- L1 `\overline{ab} = 10a + b`, `\text{digit sum} = a + b`
- L2 `10a + b = 7(a + b) = 7a + 7b`
- L3 `3a + b = 7b` (the `7a` leaving both sides: fade it out of each side, not a jump)
- L4 `3a = 6b \Rightarrow a = 2b`
- L5 `9(a - b) = 36 \Rightarrow a - b = 4`
- L6 `a - b = 2b - b = b`, `b = 4,\ a = 8`; the tiles fill `8 4`; answer chip `84` (green, chime at line end). No 84 before L6.
- L7 `8 + 4 = 12`, `7 \times 12 = 84` ✓. L8 `84 - 48 = 36` ✓.

**ex2** (card): L1 question text + tiles `? ? 2` (a violet ?, b amber ?, c blue 2) and, under them on "reverses", the
reversed tiles `2 ? ?` (tiles fly into reverse order). L2 rest of the text + `\overline{abc} - \overline{cba} = 594`.
L3 choices row `(A) 4 (B) 6 (C) 7 (D) 8 (E) 9`, each choice appearing as it is read. Keep it all on screen through **try2**
(`<Countdown seconds={5}>`, question and choices visible).
**ex2-solve** (rows panel; tiles + choices stay at the left/top):
- L1 `\overline{abc} = 100a + 10b + c`, `\overline{cba} = 100c + 10b + a`
- L2 the subtraction row `100a + 10b + c - 100c - 10b - a` with BOTH `10b` terms struck (`\cancel`, each one); the amber
  `?` tile glows in both rows: "stays put".
- L3 `100a - a = 99a`, `c - 100c = -99c`
- L4 `99a - 99c = 99(a - c) = 594`
- L5 `594 \div 99 = 6 \Rightarrow a - c = 6`
- L6 `a = 2 + 6 = 8`; choice D turns green, the violet `?` tile becomes `8` (chime at line end). Not before L6.
- L7 tiles `8 1 2` and `2 1 8`: `812 - 218 = 594` ✓
- L8 choice B red with note `6 = the gap, not the digit`; choice A red with `6 - 2 = 4`.
- L9 choice C red `99 \times 5 = 495`, choice E red `99 \times 7 = 693` (both ✗).

**ex3** (card): L1 text + tiles `4 7 2` (neutral): the `4` tile hops over the others to the end while `7 2` slide left one
slot (30 frames) → `7 2 4`. L2 the question text. L3 choices `(A) 5 (B) 6 (C) 7 (D) 8 (E) 9`, each as read. All visible
through **try3** (`<Countdown seconds={5}>`). Use 472 only (it isn't an answer).
**ex3-solve** (letter tiles at the left, x 120–460, y 420):
- L1 tiles `a` (violet) `? ?` — the last two tiles merge into ONE pink block labelled `M` (a pink bracket closes under
  them, then the two tiles become one 214 px wide pink tile `M`).
- L2 row `\overline{a\,M} = 100a + M` (a violet, M pink); small labels under the tiles: `× 100` under a, `× 1` under M.
- L3 the a tile hops to the end, the M tile slides left one slot (same move as the 472 card); labels become `× 10` under
  M, `× 1` under a. Row `\text{new} = 10M + a`.
- L4 `10M + a = 100a + M + 135`
- L5 `9M = 99a + 135`
- L6 `M = 11a + 15` (framed)
- L7 chip `M \le 99`; row `a = 7:\ 11 \cdot 7 + 15 = 92` ✓
- L8 row `a = 8:\ 11 \cdot 8 + 15 = 103` ✗ (red); then `a = 1, 2, \dots, 7`
- L9 answer chip `7 numbers`, choice C green, strong motion beat (Confetti), chime at line end. Not before L9.
- L10 tiles `1 2 6` → (same hop) `2 6 1`; row `261 - 126 = 135` ✓
- L11 choices D and E red: `a = 8, 9\ \Rightarrow M > 99`.
- L12 choice B red: tiles `5 7 0` → `7 0 5` and `705 - 570 = 135` ✓ ("the zero is fine").
- L13 choice A red. Hold 1.5 s.

**traps** (one card per trap, title in red, 56 px):
- L1 tiles `3 6`; `36 \ne 3 \times 6 = 18` (18 struck red); note `\overline{ab} \ne a \times b`.
- L2 tiles `4 0` flip to `0 4`; the `0` tile red; `04 = 4`: `one digit`.
- L3 chip `both two-digit → 40 is out`.
- L4 `\overline{abc} - \overline{cba} = 99(a - c)` (green) beside `9(a - c)` struck red; the middle tile b glows `cancels`.
- L5 `594 \div 9 = 66` red, chip `not a digit`.

**tips**: L1 `\overline{ab} + \overline{ba} = 11(a + b)` (framed). L2 `36 + 63 = 99 = 11 \times 9` ✓.
L3 `n - (\text{digit sum}) = \text{multiple of } 9`, then `84 - 12 = 72` with a violet chip `÷ 9 ✓`.

**summary** (screenshot frame, keep it clean): formula card left (≥ 64 px rows):
`\overline{ab} = 10a + b`, `\overline{abc} = 100a + 10b + c`, `\overline{ab} - \overline{ba} = 9(a - b)`,
`\overline{abc} - \overline{cba} = 99(a - c)`, and the memory hook "A rod and a cube differ by 9" with the rod+cube icon.
L3 the three examples as one-line reminders on the right: `7 × digit sum → 84`, `Lena's flip → 8`,
`first digit to the end → 7 numbers`. L4 `<SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />`.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook `Flip It.` / `What's the Gap?` (96 px), figure: tiles `8 2` → `2 8` above the 82
blocks with the two amber cubes growing (`+9`, green) and the violet rods shrinking (`−9`). No 54, no answers (84, 8, 7).

## Meta
Written: `videos/2026-11-19-place-value-digits/meta.json` (no chapter lines yet, no pinned_comment). After `tts.py`, add
the chapter list after the third description paragraph (blank line before and after), as in the model videos.

## Short (later, after `challenges.py`)
Chip "AMC 8 · Core Formula". hook: "AMC eight formula! Flip eighty-two into twenty-eight. Why is the gap nine times six?"
(frame 0 = tiles `8 2` / `2 8` + the 82 blocks); proof: the proof scene's grow/shrink moves re-laid out big; use: Example 1's
answer `84` from `9(a − b) = 36` and `a = 2b`; reveal: written by `challenges.py` (Example 3 as the question).
