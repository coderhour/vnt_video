# Build brief: 2026-12-14-nineteen-times-digit-sum

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-010` (difficulty 5). Answer **11** (choice D,
index 3). Variant (16 × digit sum) answer **3** (144, 192, 288).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only):** `2026-11-15-first-digit-sum` (digit-sum counting) and the "two-digit number = 7 × digit sum"
example in `2026-11-19-place-value-digits`. Different problems; keep visuals different (no stars-and-bars bars, no
rods/cubes blocks from those videos). Publish-spacing note for the orchestrator.

**No figure.** The bank has no SVG. Visuals: a hotel door plate (hook/thumb), a multiples-of-19 check table, equation rows,
and a three-row case table. Nothing is a length or area, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many three-digit numbers are equal to \(19\) times the sum of their own
digits?"  Choices in order, lettered A–E: 5, 9, 10, 11, 12.

Hook pattern: **real-world setup** (one story line, then the question). Character: Paloma (only in the intro line and the
thumb's story; not in the bank prompt). It makes no size claim, names no method and rules out no choice.

## TTS notes
- "Paloma" (OT-i-lee): if `--check` mishears it, add it to `tts.py` `PRONOUNCE` (style hint), don't respell it in the text.
- Letters a, b, c are spoken as variables ("nine a equals b plus two c"). If a letter blurs ("eighty-one a" → "eighty-one"),
  reword minimally ("eighty-one times a") and list it. No line starts with a bare letter.
- Long number lists (sol1-run L2–L3, sol1-break L3) must keep every number; if one drops, split the line in two.

## Global rules
- Before sol1-break L7 never show: 11, a ✓ on the 11 chip, a running "matches" counter above 10, or any "total". The ✓
  marks in the table appear one row at a time as spoken; never show 399's ✓ before sol1-break L4.
- Pre-pause scenes (intro, question, asked, try1) show NO number that works (no 114, 133, …, 399), no "multiple of 19",
  no 27, no 6, no 9a = b + 2c. The only worked example is 100 (fails).
- Never show the variant's answer 3, or 144 / 192 / 288, before variant-answer L4. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row; never chain equations
  (`81a = 9b + 18c` and `9a = b + 2c` are two rows). Fractions (none expected): `\dfrac`, never `\tfrac`.
- Variables a, b, c: italic, brand secondary `#7b61ff` everywhere. Numbers that work: success `#21c45d` ✓. Misses: grey
  with a red `#ef4343` ✗ and the shortfall in red. Trap cards: error red `#ef4343`.
- Answer reveals (sol1-break L7, variant-answer L6): soft chime at the END of the line.

## Shared visual: the check table (Solution 1)
Columns: `19 × s` | `number` | `digit sum` | ✓/✗. 22 rows for s = 6 … 27 do not fit at once: use two columns of
11 rows (s = 6–16 left, 17–27 right), row height ~58 px, font 48 px, OR a scrolling single column. Rows appear only when
spoken (see per-line lists). A small bracket labelled "10 in a row" can appear on sol1-run L4 next to rows s = 6–15.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a hotel door (simple flat illustration, Vantee colours), a brass room plate reading `? ? ?`. Beside it a speech
bubble or chip: `room = 19 × (sum of its digits)`. Small name tag "Paloma" with a suitcase icon. Numbers: 19.
No choices yet.

### question, 3 lines
Door shrinks to the top-left (scale ~0.5). Full prompt card appears on L1 ("Hi, I'm Vantee."), so the full question is on
screen by ~5 s.
- L2: highlight "three-digit numbers" and "19 times the sum of their own digits".
- L3: choice row A 5 · B 9 · C 10 · D 11 · E 12, each chip sliding in as spoken. All on screen by ~8 s.

### asked, 3 lines
Right panel "What we know".
- L1: row `digits → add → × 19 → same number?` as a little flow of boxes.
- L2: worked try: `1 + 0 + 0 = 1`, `19 × 1 = 19`, `19 ≠ 100` with a red ✗. Numbers: 100, 1, 19.
- L3: three digit slots `[ ][ ][ ]`; the first slot gets "not 0" in red, the other two "0 OK" in green. Numbers: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-range (chapter "Solution 1: check the multiples of 19"), 4 lines
- L1: `number = 19 × (digit sum)`, then the words "a multiple of 19". Numbers: 19.
- L2: `digit sum ≤ 9 + 9 + 9 = 27`. Numbers: 9, 27.
- L3: `19 × 5 = 95` with a red "too small" tag (2 digits), then `digit sum ≥ 6`. Numbers: 19, 5, 95, 6.
- L4: a range bar `19 × 6  …  19 × 27`; the empty check table frame appears. Numbers: 19, 6, 27.

### sol1-run, 4 lines
- L1: row s = 6: `19 × 6 | 114 | 1 + 1 + 4 = 6 | ✓`. Numbers: 19, 6, 114, 1, 4.
- L2: rows s = 7–10: 133 (7) ✓, 152 (8) ✓, 171 (9) ✓, 190 (10) ✓, one per number as spoken. Numbers: 133, 152, 171, 190.
- L3: rows s = 11–15: 209 (11), 228 (12), 247 (13), 266 (14), 285 (15), each ✓. Numbers: 209, 228, 247, 266, 285.
- L4: bracket on rows 6–15: "10 in a row". Numbers: 10, 19, 6, 15.

### sol1-break, 7 lines
- L1: row s = 16: `304 | 3 + 0 + 4 = 7 | ✗` with "needs 16" in red. Numbers: 19, 16, 304, 7.
- L2: a red "run broken" wavy line under row 16, and a "Keep going!" pill. No numbers.
- L3: rows s = 17–20: 323 (8), 342 (9), 361 (10), 380 (11), each ✗ with "−9" in red. Numbers: 323, 342, 361, 380, 9.
  (The digit-sum column may show 8, 9, 10, 11 small and grey; the voice says "nine short", so make "−9" the loud label.)
- L4: row s = 21: `399 | 3 + 9 + 9 = 21 | ✓` with a green pulse. Numbers: 19, 21, 399, 3, 9.
- L5: rows s = 22–27 fade in quickly as grey ✗ rows (418, 437, 456, 475, 494, 513), the last one (513) labelled. Numbers: 513.
- L6: ✓ marks glow one by one (no counter number shown). No new numbers.
- L7: "11" big in success green; the D chip (11) gets ✓. Chime at end. Numbers: 11, D.

### sol2 (chapter "Solution 2: place value"), 11 lines
Left: three digit tiles `a b c` (purple) with place labels "hundreds / tens / ones". Right: equation rows.
- L1: tiles appear. Letters a, b, c.
- L2: rows `number = 100a + 10b + c` and `digit sum = a + b + c`. Numbers: 100, 10.
- L3: `100a + 10b + c = 19a + 19b + 19c`. Numbers: 100, 10, 19.
- L4: terms travel: `81a = 9b + 18c` (19a slides left and 100a becomes 81a; 10b and c slide right making 9b, 18c). Numbers: 81, 9, 18.
- L5: `9a = b + 2c` (÷ 9 shown as a small side note). Numbers: 9, 2. Box this row; it stays for the scene.
- L6: `b + 2c ≤ 9 + 18 = 27` → `a ≤ 3`. Numbers: 9, 18, 27, then "a = 1, 2, 3".
- L7: case table row 1: `a = 1: b + 2c = 9`, then the 5 pairs as numbers in green: 190, 171, 152, 133, 114 (c = 0…4)
  and the tag "5". Numbers spoken: 1, 2, 9, 0, 4, 5 (the five numbers are shown as listed results, the same ones already
  ticked in Solution 1).
- L8: row 2: `a = 2: b + 2c = 18`, side note `b ≤ 9 → c ≥ 5`, then 285, 266, 247, 228, 209 (c = 5…9), tag "5".
  Numbers spoken: 2, 18, 9, 5.
- L9: row 3: `a = 3: b + 2c = 27`, only `b = c = 9` → 399, tag "1". Numbers: 3, 2, 27, 399.
- L10: `5 + 5 + 1 = 11` in green; then a bracket over rows a = 1 and a = 2 labelled "the run of 10". Numbers: 5, 1, 11, 10.
- L11: small "When?" card: "long list → one equation, sorted by the first digit". No numbers.

### traps (chapter "Common traps"), 4 lines
Four red trap cards, one per line, each with its choice chip:
- L1: C · 10: case table with row a = 3 crossed off / 399 missing. Numbers: 10, 2, 399.
- L2: A · 5: only row a = 1 kept. Numbers: 5, 1.
- L3: B · 9: the list with 190 and 209 struck out (the two with a zero digit). Numbers: 9, 190, 209.
- L4: E · 12: row `a = 0: b + 2c = 0 → 000` added, then a red ✗ "not three digits". Numbers: 12, 0.

### variant (chapter "Your turn: sixteen times"), 1 line
Card: "How many three-digit numbers are equal to 16 times the sum of their digits?" No choices. Numbers: 16.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card visible.

### variant-answer (chapter "Sixteen times: the answer"), 6 lines
- L1: `100a + 10b + c = 16a + 16b + 16c`. Numbers: 100, 10, 16.
- L2: `84a = 6b + 15c`, then (new row) `28a = 2b + 5c` with "÷ 3". Numbers: 84, 6, 15, 3, 28, 2, 5.
- L3: `2b + 5c ≤ 18 + 45 = 63` → `a = 1 or 2`. Numbers: 18, 45, 63, 1, 2.
- L4: `a = 1: 2b + 5c = 28`, "c even" tag, results 192 (c = 2) and 144 (c = 4). Numbers: 1, 192, 144.
- L5: `a = 2: 2b + 5c = 56`, only c = 8 → 288. Show 56 only as part of the row (not spoken; fine as working) — or omit the
  "= 56" and show `a = 2 → c = 8 → 288`. Numbers: 2, 8, 288.
- L6: "3" big in green, chime at the end.

### recap (chapter "Recap"), 2 lines
- L1: three-step card: "1 Place value → 2 Pull like terms together → 3 Count by the first digit", with `9a = b + 2c`
  small under it.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Next time you check into a hotel, test your room number. Happy counting!" />`

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"How Many Work?"**. Figure: the hotel door with the `? ? ?` brass plate and
`= 19 × (? + ? + ?)` beside it, big. No answer, no choices, no number that works.

## Title + thumb pairs (picked: 3)
1. "Number = 19 × Its Digit Sum: How Many? | AMC 8 Number Theory" + "Which Rooms Fit?"
2. "19 Times Its Digit Sum: Which Rooms Fit? | AMC 8 Number Theory" (62 chars, too long) + "Spot Them All?"
3. **"Hotel Room = 19 × Its Digit Sum? | AMC 8 Number Theory"** (54) + **"How Many Work?"**
4. "3-Digit Numbers = 19 × Digit Sum? | AMC 8 Place Value" + "Paloma's Room?"
5. "Equal to 19 × Its Digit Sum: How Many? | AMC 8 Number Theory" + "Room Number?"
Pick 3 over 1: the hook is the video's own story (concrete, matches the intro), shorter, and still has "digit sum" + "AMC 8
Number Theory" for search; the thumb shares no word with it.
