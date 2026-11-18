# Build brief: 2026-11-12-divisibility-3-9-11

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-pythagorean-theorem`, `2026-11-11-mean-sum`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-divisibility-11"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (61 lines, ≈ 1,170 words, est. 7.5–8 min) and `verify.py` are the contract: do not change maths or meaning
(reword only for TTS, and list it). `caption_digits` is on and `captions` overrides the arithmetic lines: keep them in sync if
you reword a line. Line numbers below are 1-based within each scene. Screen px on the 1920×1080 frame (y down); stage above
y ≈ 860 (captions). Figure on the left half, equation rows on a right panel (x ≥ 1000), one row per spoken step.

**Scope:** the AMC 8 sibling video proved these rules with place-value blocks. This one uses `≡` (mod). No place-value
blocks / rods / flats here, and none of the sibling's numbers (342, 315, 742, 935, 47□2, 3A7B). Write `\pmod{9}` in KaTeX,
"mod nine" in speech.

## Colours (one per quantity, whole video, figure AND KaTeX; same system as the AMC 10 modular video)
- **modulus / divisor** (9, 3, 11, 1001, and the divisors 7, 11, 13 when tested) = violet `C.violet` #7b61ff.
- **the number being tested** (452 452, 891, 4738, 371 294, 92 631, the four-digit numbers in Ex 2, the palindrome abccba) = blue `C.blue` #3c83f6.
- **the stand-in**: digit sums, alternating sums, block differences, remainders (18, 0, 22, 4, 8, −77, 21, 11, c − a) = primary green `C.primary` #0cc281.
- **place signs**: a "+" place (≡ +1) = primary green chip; a "−" place (≡ −1) = amber `C.amber` #f59f0a chip. Digits sitting in a
  "−" place get an amber underline wherever the alternating sum is shown.
- Traps / ✗ = red `C.red`; correct answers = success green `C.green`.
- KaTeX: `{\color{#3c83f6}N} \equiv {\color{#0cc281}\text{digit sum}} \pmod{\color{#7b61ff}9}`,
  `{\color{#3c83f6}N} \equiv {\color{#0cc281}\text{alternating sum}} \pmod{\color{#7b61ff}11}`, `10 \equiv 1 \pmod 9`, `10 \equiv -1 \pmod{11}`,
  `1000 \equiv -1 \pmod{1001}`, `1001 = 7 \times 11 \times 13`.

## Shared figures
**Figure P: the place chart** (proof1, proof2, short) — the key visual. Four cells, 150 × 170 px, 20 px gap, digits 110 px
(blue), centres x = 300, 470, 640, 810, y = 380. Place labels above each cell (40 px, muted): `1000`, `100`, `10`, `1`.
A tag row under the cells at y ≈ 520 (chips 56 px tall). Rows on the right panel.

**Figure B: the bars** (proof1 L2, proof2 L1, short). A row of unit cells, 50 px, at y ≈ 200, left x = 220.
- `10 = 9 + 1`: ten cells, the first nine violet-tinted inside a violet bracket `9`, the tenth green, label `+1`.
- `10 = 11 − 1`: eleven slots in a violet bracket `11`; ten cells filled, the eleventh a dashed empty amber slot, label `−1`.

## intro (Figure H: the big number)
- L1 frame 0: `452452` (blue, 140 px, centred at y ≈ 360; draw as `452 452` with a thin gap) and under it the question
  `\div 13\ ?` (violet 13, 96 px). During L1 a ghost long-division bracket starts scribbling under it
  (grey, a few digits of quotient appear and smear) — no correct quotient digits.
- L2 the scribble fades; the title card `Divisibility by 3, 9, 11` (96 px) slides in top left; small pill `+ a trick for 7, 11, 13`.
  Do NOT show `1001` before proof3 L1, or `452 × 1001` or a ✓ on the hook before proof3 L3.

## says (formula card)
- L1 card line 1 (≥ 72 px): `N ≡ digit sum (mod 9)` built term by term; small violet `and mod 3` under the 9. A mini demo
  is NOT needed here (the check is L5).
- L2 card line 2: `N ≡ alternating sum (mod 11)`; under it a sign strip `… − + − +` with an arrow `start here` pointing at
  the rightmost `+` (green), amber `−`.
- L3 three small chips under line 2: `11 | sum ⇒ 11 | N`, `0 ✓`, `−11 ✓`.
- L4 both lines glow; the word `same remainder` pill bridges them; small chip `negative? add 11s`. Conditions pill:
  `whole numbers · any number of digits`.
- L5 check card: `891` (blue). Row `8 + 9 + 1 = 18` (green 18) → violet `9 ✓`. Row `1 - 9 + 8 = 0` (the 9 amber-underlined)
  → violet `11 ✓`. Reveal each ✓ on "divides it" / "does too".
- L6 rows `891 = 9 \times 99` and `= 11 \times 81`.

## proof1 (mod 9) — step by step
- L1 definition row `a \equiv b \pmod 9`: "same remainder ÷ 9" (green). Second row: swap rule pill
  `in + and ×, swap a number for one ≡ to it` (keep it on screen, top right, for proof1–proof3).
- L2 Figure B `10 = 9 + 1` draws cell by cell; row `10 \equiv 1 \pmod 9` on "congruent to one". Then row `100 = 99 + 1`
  → `100 \equiv 1` on "one too".
- L3 Figure P appears EMPTY (no digits yet) with only the place labels. Under each place, one at a time right to left, a
  green chip `≡ 1`; show the chain `1000 = 10 \times 100 \equiv 1 \times 1 = 1` as the third chip lands.
- L4 digits 4, 7, 3, 8 drop into the cells. Rows `4738 = 4 \cdot 1000 + 7 \cdot 100 + 3 \cdot 10 + 8`, then each place
  value is swapped for its green `1` (each `1000/100/10` crossfades to `1`, one per ~15 frames), giving
  `\equiv 4 + 7 + 3 + 8`; `= 22` appears on "twenty-two".
- L5 rows `22 = 2 \times 9 + 4` → `4738 \equiv 4 \pmod 9` (green 4 on "leaves four"); then small row `10 = 3 \times 3 + 1`
  and the violet 9 in the card gets a second violet tag `3`.

## proof2 (mod 11)
- L1 Figure B `10 = 11 − 1` (empty amber slot pulses). Row `10 \equiv -1 \pmod{11}` on "minus one".
- L2 rows `100 = 99 + 1 \equiv +1`, `1000 = 10 \times 100 \equiv -1 \times 1 = -1`. In Figure P (4738 still in place) the tags
  flip, right to left: ones `+1` green, tens `−1` amber, hundreds `+1` green, thousands `−1` amber (each flip on its word).
- L3 row `4738 \equiv 8 - 3 + 7 - 4` (read from the ones digit: the right panel row is written in that order), the 3 and 4
  amber-underlined.
- L4 `= 8` (green) on "That's eight"; then row `4738 = 11 \times 430 + 8` ✓ on "plus eight". Hold 0.5 s.

## proof3 (1001)
- L1 rows `7 \times 11 = 77`, then `77 \times 13 = 1001` (violet 1001 on its word). Three violet chips `7`, `11`, `13` hang
  under the 1001 like a factor tree.
- L2 Figure H returns (blue `452 452`). A gap opens between the blocks; row `452452 = 452 \times 1000 + 452` (on "plus
  four hundred fifty-two").
- L3 row `= 452 \times 1001` (on "times one thousand one"). On "thirteen divides it" the `÷ 13 ?` from the intro turns into a
  green ✓ — the hook's payoff, strong motion beat + chime; the 7 and 11 chips ✓ on "Seven and eleven too".
- L4 row `1000 = 1001 - 1 \equiv -1 \pmod{1001}`. A three-cell version of the sign strip: blocks `+` (right) and `−` (left).
- L5 `371 294` (blue) split into two block cards, left `371` (amber, "−") and right `294` (green, "+"). Row
  `294 - 371 = -77` (green −77 on "minus seventy-seven").
- L6 rows `77 = 7 \times 11` and `77 = 13 \times 5 + 12` (13 ✗). Chips `7 ✓`, `11 ✓`, `13 ✗` light on their words.
- L7 tie-back card: Figure B's two bars side by side, `9 + 1` and `11 − 1`, caption "ten sits one away from both". Hold 1 s.

## Example 1 (ex1, ex1-solve; own; no choices) — also the short's `use`
- ex1 L1 `92631` (blue, 120 px) as five digit cells (110 px wide, same style as Figure P, centred), three violet chips
  `3 ?`, `9 ?`, `11 ?` to the right.
- ex1-solve L1 row `9 + 2 + 6 + 3 + 1 = 21`; green `21` on "twenty-one".
- L2 `21 = 3 \times 7` → chip `3 ✓`; `21 = 9 \times 2 + 3` → chip `9 ✗` (grey, not red: it's a fact, not a mistake).
- L3 sign chips under the digit cells, from the right: 1 `+`, 3 `−`, 6 `+`, 2 `−`, 9 `+`. Row `1 - 3 + 6 - 2 + 9 = 11`;
  green 11 on "is eleven!".
- L4 chip `11 ✓` on "divides it" (chime), then row `92631 = 33 \times 2807`. Do NOT show 2807 or 33 before L4.

## Example 2 (ex2, try2, ex2-solve; bank c1-246; answer 8 = D) — pinned comment
- ex2 L1 four empty slots (150 px, Figure P style, places `1000 100 10 1`), four digit tiles `1 2 3 4` below them.
  L2 choice chips 2, 4, 6, 8, 12 (A–E). **try2** pause card: the question + choices ONLY (no signs, no pairs).
- ex2-solve L1 sign chips appear under the slots right to left: `+` (ones), `−` (tens), `+` (hundreds), `−` (thousands).
- L2 row `1 + 2 + 3 + 4 = 10`; chip `any two: 3 … 7` (`1 + 2 = 3`, `3 + 4 = 7` small under it).
- L3 row `\text{alt. sum} = (\text{+ pair}) - (\text{− pair})`, then `3 - 7 = -4` … `7 - 3 = 4`; a short number line −4…4
  with the multiples-of-11 search: only 0 lights (green) on "zero!".
- L4 row `10 = 5 + 5`; two pair cards `{1, 4}` and `{2, 3}` on "one and four, or two and three".
- L5 a 2 × 2 × 2 tree, one level per "two ways": (which pair gets +) → (order of the + pair) → (order of the − pair).
- L6 `2 \times 2 \times 2 = 8` — answer reveal on "eight numbers!", chip 8 green, chime at the END of the line. Then the 8
  numbers in a 4 × 2 grid: 1243, 1342, 2134, 2431, 3124, 3421, 4213, 4312; `1243 = 11 \times 113` ✓. Do NOT show 8 earlier.
- L7 chip 4 grey + tag `1 × 2 × 2` "never swapped"; chip 2 grey + tag `2 × 1 × 1`.
- L8 chip 6 grey + tag `choose 2 of 4, sums unchecked`; chip 12 grey + tag `24 ÷ 2`.

## Example 3 (ex3, try3, ex3-solve; bank c4-032; answer 140 = D)
- ex3 L1 `235532` in six cells with mirror arcs pairing cells 1–6, 2–5, 3–4. L2 choices 90, 126, 128, 140, 150 (A–E).
  **try3** pause card: question + choices ONLY (no letters a b c, no 1001, no 99).
- ex3-solve L1 violet chip `7 → 1001`; the cells morph to letters `a b c c b a` (blue), `a ≠ 0` tag on the first.
- L2 split into two block cards: left `abc` (amber "−"), right `cba` (green "+"); row `N \equiv cba - abc \pmod{1001}`, `\pmod 7`.
- L3 rows `(100c + 10b + a) - (100a + 10b + c)`, the two `10b` struck out on "the b's cancel", then `= 99c - 99a`, then
  `= 99(c - a)` (green c − a).
- L4 row `7 \nmid 99 \Rightarrow 7 \mid (c - a)`.
- L5 a number line −9 … 8 (ticks only), dots at −7, 0, 7 light on their words.
- L6 Figure G: a 9 × 10 grid, rows a = 1..9 (top to bottom), columns c = 0..9 (left to right), cells 44 px, left half. On
  "nine ways" the diagonal c = a lights (9 cells, green). On "one or two" cells (a, c) = (1, 8), (2, 9) light (blue). On
  "seven, eight or nine" cells (7, 0), (8, 1), (9, 2) light (blue).
- L7 counter `9 + 2 + 3 = 14` → chip `b: 0–9 → × 10` → `14 \times 10 = 140` — answer reveal on "one hundred forty!", strong
  motion beat (grid pulses, chip 140 pops green), chime at the END of the line. Do NOT show 140 or 14 earlier.
- L8 chip 90 grey + tag `c = a only`; chip 126 grey + tag `14 × 9 (b ≠ 0?)`.
- L9 chip 128 grey + tag `900 ÷ 7 ≈ 128`; chip 150 grey + tag `15 pairs?` (red ✗ on 15 vs 14).
- L10 bonus pill: `abccba`, signs from the right `+ − + − + −`, mirrored digits cancel (a − a, b − b, c − c) → `0` → `11 ✓`. Hold 2 s.

## Traps
- L1 red card: `1899`, row `1 + 8 + 9 + 9 = 27` (27 violet with a "?").
- L2 row `1899 = 27 \times 70 + 9` ✗ (red); then `10 - 1 = 9`, pill `digit sum: only 3 and 9`.
- L3 `2026` in four cells with sign chips from the right (`+ − + −`), arrow `start here` on the 6.
- L4 row `6 - 2 + 0 - 2 = 2` (green 2), then `2026 = 11 \times 184 + 2` ✓.
- L5 red row `2 - 0 + 2 - 6 = -2`, then `-2 + 11 = 9 \ne 2` ✗, then pill `yes / no: either end · remainder: start at the ones`.

## Summary (the screenshot frame — keep it clean)
Card: Figure B's two bars small, then `10 \equiv 1 \pmod 9 \Rightarrow N \equiv \text{digit sum}` (L1),
`10 \equiv -1 \pmod{11} \Rightarrow N \equiv \text{alt. sum}` and `1001 = 7 \times 11 \times 13` (L2). L3 three mini reminders:
"92 631: three tests", "1, 2, 3, 4: equal pairs", "abccba: 99(c − a)". Last line =
`<SignOff start={at(scene, 2, 0.6)} text="Happy digit hunting!" />` (`at` is 0-based: line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `3, 9, 11:` / `Why They Work` (96 px; check the 560 px column). Figure:
Figure B's two bars big (`9 + 1`, `11 − 1`) with `10 ≡ −1 (mod 11)` small under them. Never an example's answer
(no 8, 140, 33 × 2807).

## Meta
Written: `videos/2026-11-12-divisibility-3-9-11/meta.json`. Add the chapter list from `tts.py` into the description at
`<chapters>`. Poster from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-divisibility-3-9-11 <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Suggested lines (builder may tighten for TTS, keep the meaning):
- **hook** (~3 s): "AMC ten formula! Why do the digit tests for nine and eleven work?" Frame 0: card
  `N ≡ digit sum (mod 9)` / `N ≡ alt. sum (mod 11)` (84 px) at y ≈ 385, Figure P (4738) under it, centred. No fade-in.
- **proof** (15–18 s), something changes every 2–3 s: "Ten is nine plus one, so every place counts as one, mod nine."
  (Figure B 9 + 1, green `≡ 1` chips land under each place, whoosh) / "Four plus seven plus three plus eight is twenty-two,
  and both leave four." (rows) / "Ten is eleven minus one, so the places flip: plus, minus, plus, minus." (tags flip to
  amber −1, one per beat, click SFX) / "Eight minus three plus seven minus four is eight. Eleven sees the same remainder!"
  (zoom 1.3 on `= 8`).
- **use** (~8 s) = Example 1: "Ninety-two thousand six hundred thirty-one: digit sum twenty-one, so three, not nine.
  Alternating sum: eleven!" Answer chip `11 ✓` on the word "eleven" (riser 31 frames before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`. Last frame = frame 0 (card + Figure P with 4738, same place) for a clean loop.
Every number in the short comes from the long video (10, 9, 11, 4738, 22, 4, 8, 92 631, 21), checked in verify.py.
Never show Example 2's or 3's answer (8, 140) in the short.
