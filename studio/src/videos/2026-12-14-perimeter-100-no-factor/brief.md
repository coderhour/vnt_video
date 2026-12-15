# Build brief: 2026-12-14-perimeter-100-no-factor

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-187` (difficulty 5, number theory). Answer **10**
(choice B, index 1). Variant (perimeter 42) answer **6** (not a choice value).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twins (keep visuals different, space them apart when publishing): `2026-11-30-coprime-triples-20` (same idea: a fixed
sum and "no common factor", AMC 10, triples) and `2026-11-18-isosceles-perimeter-20` (wording only). Don't reuse their
layouts.

Bank prompt (verbatim on the question card): "How many rectangles with whole-number side lengths have perimeter \(100\) and
side lengths with no common factor greater than \(1\)? Count a rectangle and the same rectangle turned sideways as one."
Choices (in this order): A 8, B 10, C 12, D 20, E 25.

Hook pattern: **trap-first** ("Indra wrote twenty-five on her answer sheet. It's a trap."). The trap is choice E (25, the bank's
"every split, no factor check" note), which is NOT next to the answer (B). 20 was not used: it is exactly double the
answer, so "20 is a trap" would let a kid halve it. The hook makes no size claim and names no method.

## Figure (no bank SVG; schematic only, off-scale)
One plain rectangle, ~640×300 px, stroke `#333333` 6 px, light green fill `#0cc281` at 12 %. Labels: top side "a", right side
"b" (italic, purple `#7b61ff`, ≥ 64 px), and a pill "perimeter = 100" under it. **No numeric side lengths anywhere before the
pause** (so nothing can act as a ruler near 10; checked: the figure carries no numbers but 100). Don't make it a square.

## Letter note
The side is the lowercase variable *a* (always italic purple); the choices are capital A–E chips. The voice says "Choice A"
only in the traps scene. Never show a bare "A" next to the variable.

## TTS notes
- Lines with the variable "a" ("The short side a goes…", "If a is even…", "Let a be any number…", "fifty minus a") may be
  heard as "uh"/"the". If `--check` flags one, reword minimally (e.g. "the short side, a,", "the side a") and list it.
- "AND" in traps L4 is the one caps-emphasis word. Keep.

## Global rules
- The full question card AND the choice row (5 chips, A–E) must be on screen by ~8 s (from question L2 at the latest; the
  intro is one line, so the card arrives at ~5–6 s).
- Never show 10 as a count or result ("10 rectangles", "= 10", an answer box), a ✓ or green on the B chip, or the green
  survivor chips before sol1-five L4 ("Ten!"). (10 as a chip value, as `10 × 40`, or in "10 = 2 × 5" is fine.) The lead-in
  line (sol1-five L3) shows "13 − 3 =" with an empty box only.
- Never show 6 as the variant's count or result ("6 rectangles", "10 − 4 = 6"), or green survivor chips, before
  variant-answer L4. Crossed-out variant chips only from variant-answer L2. The variant card and try2 show only the variant
  question (no choices).
- Pre-pause scenes (intro, question, asked, try1) must not show 2 × 5 × 5, "suspects", any split list or crossed rows.
- Shown == said: numbers on screen per line are the numbers spoken on that line (plus what was already up).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained (write
  `25 − 12 = 13` and `13 − 3 = 10` as two rows). Use `\dfrac` if any fraction, never `\tfrac`.
- Reveals (sol1-five L4, sol2 L7, variant-answer L4): soft chime at the END of the line.
- Trap cards red `#ef4343`; correct count green `#21c45d`; crossed-out rows: red strike + fade to 35 %.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the rectangle figure, big, center. On "twenty-five" a red handwritten-style answer slip "Indra: 25" pops beside it, then
a red "trap?" stamp on "It's a trap". Numbers: 25, 100 (the pill).

### question, 5 lines
Figure shrinks to the left (x ≈ 380, scale 0.6). Full prompt card right (x 760–1860) appears on L1 ("Hi, I'm Vantee.") with
the 5 choice chips under it at once (by ~7 s).
- L2: highlight "whole-number side lengths" and "perimeter 100".
- L3: highlight "no common factor greater than 1".
- L4: highlight the sideways sentence; the figure rotates 90° once and a "= same" tag shows.
- L5: chips pulse one by one as read: 8, 10, 12, 20, 25 (equal emphasis, no colour on 10).

### asked, 3 lines
Figure center-left, panel "What we know" on the right.
- L1: an arrow travels around the rectangle; each side lights as it's passed (a, b, a, b). Rows: `2a + 2b = 100`, then
  `a + b = 50`. Numbers: 50 (100 already up).
- L2: row "common factor: divides both a and b → only 1 allowed".
- L3: two mini-chips: `9, 14 → share nothing` (green) and `9, 12 → share 3` (red, with "3" under both). Numbers: 9, 14, 12, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card + choices still visible.

### sol1-list (chapter "Solution 1: list and cross out"), 3 lines
A 5×5 table of pair chips, row-major: `1 × 49`, `2 × 48`, … `25 × 25` (chip ~300×110, numbers 48 px; x 160–1760,
y 140–760). Short side in purple, long side in dark grey.
- L1: chips fill in top to bottom as a ticker "a = 1 … 25" runs. Numbers: 1, 25.
- L2: highlight `1 × 49`, `2 × 48`, then `25 × 25`. Numbers: 1, 49, 2, 48, 25.
- L3: a small rectangle icon past the last chip rotates 90° and fades with the tag "turned sideways = already listed"
  (no numbers on it: shown == said). Counter "25 rows". Numbers: 25.

### sol1-why, 4 lines
Table dims to 25 % in the background; centered equation panel.
- L1: `3 | a` and `3 | b` written as "3 divides a", "3 divides b" (words, purple a/b), then `→ 3 divides a + b = 50`. Numbers: 3, 50.
- L2: factor tree of 50: `50 = 2 × 5 × 5`; a red "3 ✗" stamp. Numbers: 50, 2, 5, 3.
- L3: rule card (green border): "Any common factor of a and b also divides 50."
- L4: two suspect cards "2" and "5" (magnifier icon); small grey note "10 = 2 × 5, 25 = 5 × 5" under them. Numbers: 2, 5, 10, 25.

### sol1-two, 3 lines
Table returns full.
- L1: suspect card "2" pinned top-right; row `a even → 50 − a even` (no example chip: it would add unsaid numbers).
  Numbers: 2, 50.
- L2: the even-a chips get a red strike one by one (2, 4, 6 … 24), fading to 35 %. Counter "−12". Numbers: 2, 4, 6, 24, 12.
- L3: row `25 − 12 = 13` with "odd rows" label. Numbers: 25, 12, 13.

### sol1-five, 5 lines
- L1: suspect card "5" pinned; row `a multiple of 5 → 50 − a multiple of 5`. Numbers: 5, 50.
- L2: chips `5 × 45`, `15 × 35`, `25 × 25` struck (red). Counter "−3". Numbers: 5, 15, 25, 3.
- L3: row `13 − 3 =` with an empty answer box. Numbers: 13, 3.
- L4 ("Ten!"): box fills `10` (green, `Answer` with chime at line end), the 10 surviving chips glow green, the B chip on a
  mini choice row gets ✓. This is THE reveal beat.
- L5: survivors' short sides lift out into one green row: 1, 3, 7, 9, 11, 13, 17, 19, 21, 23 (each pops as spoken).

### sol2 (chapter "Solution 2: count, then pair up"), 8 lines
New layout: a 7×7 number grid 1–49, cells 100 px square with 4 px gaps, x 596–1324, y 110–838.
- L1: grid fills in. Numbers: 1, 49.
- L2: a highlighted cell `a` links by an arc to its partner `50 − a` (use 7 ↔ 43 only from L6; here show the symbols only).
  Row `common factor of a and 50 − a = common factor of a and 50` in words. Numbers: 50.
- L3: even cells fade; counter "odd: 25". Numbers: 1, 49, 25.
- L4: 5, 15, 25, 35, 45 struck red. Numbers: 5, 15, 25, 35, 45.
- L5: row `25 − 5 = 20`; the 20 survivors glow. Numbers: 25, 5, 20.
- L6: arc 7 ↔ 43, two small rectangles `7 × 43` and `43 × 7` side by side with "=". Then row `20 ÷ 2 =` (empty box).
  Numbers: 7, 43, 20.
- L7 ("Ten rectangles again!"): box fills 10 (green), chime at line end.
- L8: card "Pick this when: the total is big, listing is slow".

### traps (chapter "Common traps"), 6 lines
Four trap cards, red, 2×2, each appears on its line; the B chip stays green in a small choice row at top.
- L1: card E "25: every split, no factor check" (shows the full 25-chip mini table) + "Indra" name tag. Numbers: 25.
- L2: card D "20: each counted twice" with two mini rectangles, one standing, one turned sideways, both ticked. Numbers: 20.
- L3: card A: row `25 − 12 − 5 = 8` (one row, it is a true equation). Numbers: 8, 12, 5.
- L4: in card A, chips 10 and 20 flash with "×2" (struck twice). Numbers: 10, 20.
- L5: card C "12: only evens and the square crossed out". Numbers: 12.
- L6: in card C, `5 × 45` and `15 × 35` shown sneaking through (red outline, "share 5"). Numbers: 5, 45, 15, 35.

### variant (chapter "Your turn: perimeter forty-two"), 1 line
Rectangle figure again with pill "perimeter = 42", sides a, b. Card: "Whole-number sides, no common factor > 1, sideways counts
once. How many?" Numbers: 42.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the variant card visible.

### variant-answer, 5 lines
- L1: rows `a + b = 21` and `21 = 3 × 7`; suspect cards "3" and "7". Numbers: 21, 3, 7.
- L2: 10 chips `1 × 20` … `10 × 11` (2 rows of 5); strike 3, 6, 9 (red), then 7. Numbers: 1, 10, 3, 6, 9, 7.
- L3: row `10 − 4 =` empty box. Numbers: 10, 4.
- L4: box fills 6 (green, chime at end), the 6 survivors (1, 2, 4, 5, 8, 10 as short sides) glow green. "6 rectangles".
- L5: chip `2 × 19` glows with "21 is odd → 2 is not a suspect". Numbers: 2, 19, 21.

### recap (chapter "Recap"), 2 lines, hold 2.5
- L1: rule card: "a + b = total → any shared factor divides the total". The rectangle with a, b and the 50 → 2 × 5 × 5 tree beside it.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Bye for now!" />`. Sign-off line text: "Next time you draw a rectangle,
  pick your own perimeter and test its sides. Bye for now!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice", hook **"Indra Says 25?"** (96 px, "25?" in red `#ef4343`), the rectangle figure big with sides
"?" and "?" in purple and "perimeter 100" pill. No answer, no choices, no captions.

## Title + thumb-hook candidates
1. "Perimeter 100, No Common Factor? | AMC 8 Number Theory" + "Indra Says 25?"  ← picked (54 chars)
2. "Perimeter 100 Rectangles, No Common Factor | AMC 8 GCD" + "Share Nothing?"
3. "Rectangles With Perimeter 100 and Coprime Sides | AMC 8 GCD" + "Is It 25?"
4. "Sides Share No Factor, Perimeter 100 | AMC 8 Number Theory" + "Count the Fences"
5. "Perimeter 100, No Common Factor: How Many? | AMC 8 Number Theory" (64, too long) + "Twenty-Five? Nope"
Why 1 beat 2: same key words ("perimeter 100", "common factor") with the batch's usual "AMC 8 Number Theory" ending, which
parents search more than "GCD"; "rectangle" is in description line 1. The thumb hook carries the trap (matches the
trap-first intro) and shares no word with the title.
Query test: "AMC 8 perimeter 100 common factor", "rectangle sides no common factor", "AMC 8 number theory rectangle": key
words are in the title or description line 1.
