# Build brief: 2026-11-12-gcd-lcm

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-gcd-lcm"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (74 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. Spoken "GCD" / "LCM" are letter names; on screen write `GCD` / `LCM`
(KaTeX `\text{GCD}`, `\text{LCM}`), never `gcd`/`lcm` or "GCF".

## Colours (one per quantity, whole video, figure AND KaTeX)
- **first number** / left circle (12, 40, 84, 10, and `x` in Ex 3) = blue `C.blue` #3c83f6.
- **second number** / right circle (18, 36, 120, b, and `y` in Ex 3) = amber `C.amber` #f59f0a.
- **GCD** / the middle of the Venn / `g` = primary green `C.primary` #0cc281.
- **LCM** / the whole diagram outline = violet `C.violet` #7b61ff.
- Products `a × b` (216, 810) in the text colour #333 (dark-mode token). Traps red `C.error` #ef4343, correct answers success green.
- KaTeX formula: `{\color{#0cc281}\text{GCD}} \times {\color{#7b61ff}\text{LCM}} = {\color{#3c83f6}a} \times {\color{#f59f0a}b}`.

## Prime cards (used everywhere)
A **card** = one prime factor: rounded rect 84 × 100 px, radius 14, white fill, 4 px outline, the prime at 56 px bold.
Outline/tint by where it sits: left-only blue, right-only amber, middle green (tint 15 %). Exponent rows show `2^3`, but in a
Venn every copy of a prime is its OWN card (40 has three separate "2" cards). A middle card is ONE card owned by both numbers:
when cards fly in (primes L4, powers L3), one card of each number flies to the same middle slot and they merge into one green card. A divisor picks middle cards,
each at most once, so never draw duplicate middle cards.

## Figure V: the prime-card Venn (primes, formula, proof1, proof2, summary, Thumb, short) — THE key visual
Screen px. Left circle centre (560, 470), right circle centre (900, 470), r = 260 (overlap lens x 640…820).
Circle strokes 5 px in blue / amber, fills 6 % tint. Number labels above: `12` blue at (480, 175), `18` amber at (980, 175), 72 px.
Card slots (card centres): middle M1 (730, 400), M2 (730, 540) ;
left-only LS (430, 470) [two: (430, 400), (430, 540)]; right-only RS (1030, 470) [two: (1030, 400), (1030, 540)].
Right panel for rows: x 1240…1880.
12 / 18 layout: M1 = 2, M2 = 3, LS = 2, RS = 3.

### Figure H: the blink timeline (intro, says, traps L1)
Timeline 0…72 s, 20 px per second, screen x 240 → 1680. Row A (blue, label `every 12 s` at left) y = 380; row B (amber,
`every 18 s`) y = 560. Each blink = a 22 px radius glowing dot; time labels under dots (48 px).
- **intro** L1 (frame 0: both rows + both dots at t = 0 already on screen, glowing together): a playhead sweeps a little
  from 0, "?" chip above the timeline. Show ONLY the 0 dots. L2 red row `12 \times 18 = 216` with an arrow off the right edge
  "216 s →" and a ✗ "too late"; then a title card "GCD & LCM" (≥ 96 px) top left. No 36 yet.
- **says** L2 blue dots 12, 24, 36 pop on the words; amber dots 18, 36. L3 the 36 column glows violet (vertical dashed violet
  line through both rows), chip `LCM = 36` violet; faint unlabelled dots appear on to 72 (blue 48, 60, 72; amber 54, 72).
  L4 chip `GCD = greatest common divisor` green, smaller grey note "(also: greatest common factor)", then chips
  "6 divides 12 ✓", "6 divides 18 ✓" and `GCD = 6` (green). No other numbers.

### primes (factor trees → Venn)
- L1 `12` (blue) at (480, 175) and `18` (amber) at (980, 175) — the Venn labels' spots; pill "primes = building blocks".
- L2 factor tree under 12: 12 → 2, 6 (y 330); 6 → 2, 3 (y 480); the three leaves become cards. Row in right panel
  `12 = 2 \times 2 \times 3`. L3 same under 18: 18 → 2, 9; 9 → 3, 3; row `18 = 2 \times 3 \times 3`.
- L4 tree branches fade, Figure V circles draw; one "2" from each number flies to M1 and the two merge into one green card;
  one "3" from each flies to M2 and merges. ~35 frames per flight, one at a time.
- L5 12's spare 2 → LS (blue), 18's spare 3 → RS (amber).
- L6 middle cards glow green, row `\text{GCD} = 2 \times 3 = 6` (green); then the whole diagram gets a violet outline,
  row `\text{LCM} = 36` (violet; the four cards light in turn, no extra product row).

### formula
Venn shrinks (scale 0.65, centre ≈ (430, 560)). Big card centred at (1150, 280), ≥ 96 px, built term by term on L1:
`GCD × LCM = a × b` (colours above), small labels under a, b: "the two numbers".
L2 rows `6 \times 36 = 216` and `12 \times 18 = 216` ✓. L3 pill "two positive whole numbers" + red chip "not three!".

### powers (40 and 36, Figure V coordinates, labels `40` blue, `36` amber)
- L1 right panel row `40 = 8 \times 5 = 2^3 \times 5`; four cards in a line under it (2, 2, 2, 5) at y 300.
  L2 row `36 = 4 \times 9 = 2^2 \times 3^2`; cards (2, 2, 3, 3) at y 420.
- L3 cards fly into the Venn (one at a time, pairs merging): middle M1, M2 get 2, 2 (green); left-only 2, 5 (blue, at
  (430, 400), (430, 540)); right-only 3, 3 (amber, at (1030, 400), (1030, 540)). Tags by the circles: "three 2s" / "two 2s".
- L4 exponent table in the right panel (48 px), columns `prime | 40 | 36 | GCD | LCM`, rows `2 | 3 | 2 | 2 | 3`,
  `3 | 0 | 2 | 0 | 2`, `5 | 1 | 0 | 0 | 1`; the GCD column fills (green, "smaller"), row `\text{GCD} = 2^2 = 4`; middle cards glow.
- L5 LCM column fills (violet, "bigger"), whole diagram violet, row `\text{LCM} = 2^3 \times 3^2 \times 5 = 360`. Hold 0.5 s.

## proof1 (Figure V, 12 / 18, full size)
- L1 the left-only and right-only cards dim, tagged "only 12 has it" / "only 18 has it"; the middle cards glow green; pill
  "divides both → shared cards only".
- L2 the two middle cards slide together into a mini product `2 × 3 = 6` (green) under the lens, then slide back.
- L3 the left circle pulses blue; a blue tray in the right panel fills with copies of 2, 2, 3 ("multiple of 12 needs");
  then an amber tray 2, 3, 3 ("multiple of 18 needs").
- L4 the whole diagram's violet outline draws; the four Venn cards light in turn; row `\text{LCM} = 36` (violet). Hold 0.5 s.

## proof2: the regroup — build exactly
Venn stays left at full size. Right panel, top to bottom: row "12" (blue box) y 250, row "18" (amber box) y 370,
pile 1 (violet box, label `LCM`) y 560, pile 2 (green box, label `GCD`) y 700. Card slots 96 px apart from x 1400.
Every move is a PURE TRANSLATION in three legs (lift 40 px, slide, drop), ~35 frames, one card at a time, the moving card
keeps its own outline colour and a soft shadow while it moves.
- L1 copies fly out of the Venn (Venn cards stay, faded 40 %): left circle's cards — LS "2", M1 "2", M2 "3" → row 12;
  right circle's cards — M1 "2", M2 "3", RS "3" → row 18. Label `12 × 18` above the rows.
- L2 the four middle-origin cards in the rows (green outline) pulse; badge `×2` on M1 and M2 in the Venn.
- L3 into pile 1, in order: row-12 "2" (blue) → slot 1, row-12 "2" (green) → slot 2, row-12 "3" (green) → slot 3,
  row-18 "3" (amber) → slot 4. Pile 1 label becomes `2 × 2 × 3 × 3 = 36` (violet).
- L4 row-18 "2" (green) → pile 2 slot 1, row-18 "3" (green) → pile 2 slot 2. Pile 2 label `2 × 3 = 6` (green).
- L5 the empty rows fade; row `12 \times 18 = 36 \times 6` big (formula colours) at y ≈ 250, where the rows were
  (never below y 860: captions). L6 card "Same cards, counted two ways." Hold 1.5 s.

## Figure E1: the floor (ex1, ex1-solve, short `use`)
Rectangle 120 × 84 cm at 5 px/cm: 600 × 420 px, top-left (200, 250). Labels `120 cm` amber below, `84 cm` blue left (48 px).
- ex1 L1 rectangle draws. L2 one dashed square with "?" in the top-left corner, pill "largest equal squares".
- ex1-solve L1 a wrong-size dashed tile strip along the 84 edge leaves a red gap at the end (no number labels), red ✗;
  chip `side divides 84 and 120`. L2 → `GCD` (green). L3 rows `84 = 2^2 \times 3 \times 7`,
  `120 = 2^3 \times 3 \times 5`; then a small Venn (scale 0.45, right panel): middle 2, 2, 3; left 7; right 2, 5.
  L4 row `\text{GCD} = 2^2 \times 3 = 12`; one 60 px tile drops into the corner, label `12`.
- L5 tiles slide along the 84 edge with a counter to 7 (row `84 \div 12 = 7`), then along the 120 edge to 10
  (`120 \div 12 = 10`); the grid fills, row `7 \times 10 = 70` — answer reveal, chip 70 green, chime at END of line.
- L6 grey chip `12` tagged "tile size, not the count".
Leaks: no 12 before L4, no 7 / 10 / 70 before L5 (and in that order). No answer choices in Ex 1.

## Figure E2: the mystery number (ex2, try2, ex2-solve)
Question card (top, 56 px): "b is a positive whole number. GCD(10, b) + LCM(10, b) = 35. What is b?" (10 blue, b amber).
- ex2 L3 choice chips (A–E): 5, 15, 25, 30, 35.
- ex2-solve L1 row `g = \text{GCD}` (green), pill "g divides 10", chips `1  2  5  10` (green).
- L2 row `\text{LCM} = 35 - g`, pill "LCM is a multiple of 10".
- L3 a table fills row by row (48 px): `g | LCM = 35 − g`: `1 | 34`, `2 | 33`, `5 | 30`, `10 | 25`.
- L4 a "multiple of 10?" column: ✗ ✗ ✓ ✗; the 5 / 30 row turns green, chips `GCD = 5`, `LCM = 30`.
- L5 rows `10 \times b = 5 \times 30 = 150` (10 blue, b amber, 5 green, 30 violet), then `b = 15` — answer reveal, chip 15
  green, chime at END of line.
- L6 mini Venn of 10 and 15 showing ONLY the shared 5 card in the middle (sides empty); chips `LCM = 30`, `5 + 30 = 35` ✓.
- L7 chips 5 ("GCD"), 30 ("LCM"), 35 ("the sum") grey with tags. L8 chip 25 grey: `\text{LCM}(10, 25) = 50`,
  `5 + 50 = 55 \ne 35` ✗.
Leaks: no 15 before L5 (the table never has a b column).

## Figure E3: the challenge (ex3, try3, ex3-solve1, ex3-solve2)
Question card: "Two positive whole numbers add to 99. Their LCM is 10 × their GCD. What is their product?"
- ex3 L3 choices 490, 810, 891, 900, 990.
- ex3-solve1: Figure V with LETTER cards, not primes: middle card `g` (green), left `x` (blue), right `y` (amber).
  L1 labels. L2 under the circles `g x` (left) and `g y` (right); pill "x, y share no prime". L3 whole diagram violet,
  rows `\text{LCM} = g x y = 10 g`, `x y = 10`. L4 chips `1 × 10`, `2 × 5`.
  L5 rows `g x + g y = g(x + y) = 99`, `2 + 5 = 7`, `99 \div 7` ✗ (not whole). L6 rows `1 + 10 = 11`, `9 \times 11 = 99` ✓;
  the letter cards stay, value labels appear UNDER the regions: `g = 9`, `x = 1`, `y = 10`, and the numbers `9` / `90` under
  the circles. L7 row `\text{GCD} \times \text{LCM} = 9 \times 90 = 810` — answer reveal, STRONG motion beat (chip 810 pops,
  Venn glows), chime at END of line.
- ex3-solve2: L1 row `\text{product} = g \times 10g = 10g^2`, tag "ends in 0"; choice chips again, 891 struck red ("ends in 1").
  L2 rows `900 \div 10 = 90`, `990 \div 10 = 99`, tag "not squares"; both chips struck. L3 rows `490 \div 10 = 49 = 7^2`,
  `g = 7`, `99 \div 7` ✗; chip 490 struck. L4 rows `810 \div 10 = 81 = 9^2`, `g = 9` ✓; chip 810 green.
Leaks: no 9 / 90 before solve1 L6, no 810 (except as a choice chip) before solve1 L7.

## Traps, summary
- **traps** L1 Figure H small with red row `12 \times 18 = 216` ✗; beside it proof2's two card rows (12 = [2][2][3],
  18 = [2][3][3]) with the shared cards outlined green twice. L2 pill "LCM = product only if no shared prime".
  L3 Venn of 40 / 36 small, red row `\text{GCD} \ne 2^3`, `8` doesn't divide `36` ✗; pill "GCD: smaller powers · LCM: bigger powers".
  L4 chips `2, 3, 4`, rows `\text{GCD} = 1`, `\text{LCM} = 12`, `1 \times 12 = 12`. L5 red row `2 \times 3 \times 4 = 24 \ne 12` ✗,
  pill "two numbers only".
- **summary** (the screenshot frame): card with Figure V (12 / 18, middle green, violet outline) small + `GCD × LCM = a × b` big
  + "GCD: shared primes, smaller powers" + "LCM: every prime, bigger powers". L3 three mini reminders "Tiles: GCD",
  "Mystery number: test g", "Sum 99: g(x + y)". Last line =
  `<SignOff start={at(scene, 3, 0.6)} text="Keep breaking numbers into primes!" />` (`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why is` / `GCD × LCM` / `= a × b?` (96 px, GCD green, LCM violet, a blue,
b amber; check the 560 px column), figure: Figure V with cards 2 | 2, 3 | 3 and labels 12, 18 (no 6 or 36 shown).
Never an example's answer (no 70, 15, 810).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Suggested lines (check against `math-short` rules; short style "warm and upbeat, … brisk", `caption_digits: true`):
- **hook**: "AMC eight formula! Why does the GCD times the LCM equal the two numbers multiplied?" Frame 0 = Figure V
  (12 / 18, cards in place) centred big (cards ≈ 120 px) + formula card `GCD × LCM = a × b` at y ≈ 385. No fade-in.
- **proof**: "Twelve is two, two, three. Eighteen is two, three, three." / "The shared two and three go in the middle. That's
  the GCD, six." / "The whole diagram is the LCM, thirty-six." / "Twelve times eighteen uses the middle cards twice. Sort them:
  one whole diagram, plus the spare middle." / "So twelve times eighteen is thirty-six times six!" — visuals: proof2's regroup
  re-laid out vertically (rows, then pile 1 / pile 2), one card flight every ~1 s (`SFX.click` on every 2nd).
- **use**: "A floor is eighty-four by one hundred twenty. Biggest square tiles? The GCD: twelve." / "Seven by ten: seventy
  tiles!" — Figure E1; answer chip 70 on "seventy" (riser 31 frames before, chime at line end).
- **reveal**: "Save this for the AMC 8! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  the last frame returns to frame 0's Venn + formula card, same place (clean loop).
Every number in the short comes from the long video (12, 18, 6, 36, 84, 120, 12, 7, 10, 70), checked in verify.py.

## TTS watch list (likeliest `--check` mismatches: reword, don't retry)
"two, two, three" / "two, three, three" (card lists), "two twos", "three twos", "ten g", "g times x plus y", "nine times eleven",
"x and y share" (line-initial letter), "LCM fifty with ten". Keep "GCD" / "LCM" as letter names.

Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-gcd-lcm <sec>` (step 7).
