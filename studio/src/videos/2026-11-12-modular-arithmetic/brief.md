# Build brief: 2026-11-12-modular-arithmetic

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-mod"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (68 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. A number appears on screen on (or after) the word where it is spoken, never before.

## Colours (one per quantity, whole video, figure AND KaTeX)
- modulus **m**, the clock face, every full **lap** (and the 12-sides of the rectangle) = violet `C.violet` #7b61ff.
- **remainders / spots** (b, d, 3, 5, 8, the hand's landing spot, the 5×8 corner) = green `C.primary` #0cc281.
- the **big numbers** being reduced (a, c, 15, 17, 20, 44, 2025, n) = blue `C.blue` #3c83f6.
- **exponents** and cycle lengths (n in aⁿ, 2026, 675, the "3" cycle bracket) = amber `C.amber` #f59f0a.
- Traps / ✗ = red `C.red`; correct answers = success green `C.green`.
- KaTeX for ≡: `15 \equiv 3 \pmod{12}` (always `\pmod{…}` with the m violet). Formula card:
  `{\color{#3c83f6}a} \equiv {\color{#0cc281}b},\ {\color{#3c83f6}c} \equiv {\color{#0cc281}d} \pmod{\color{#7b61ff}m}` and rows
  `a + c \equiv b + d`, `a - c \equiv b - d`, `a \times c \equiv b \times d`, `a^{\color{#f59f0a}n} \equiv b^{\color{#f59f0a}n}`.

## Figure C: the clock (intro, says, proof1, proof3, traps, tips, summary, Thumb, short) — key visual
A real clock face, NOT the units-digits video's ring of chips: white disc radius 250 px, violet 6 px rim, short tick at each
spot, labels 52 px inside the rim, one violet hand (centre → spot, rounded tip) and a centre dot. Spot k sits at screen angle
θ = −90° + 360°·k/m (clockwise from the top). Default centre (520, 450) on the left half; rows on the right (x ≥ 900).
- **The hand only moves spot to spot** (each step ~5 frames, ease-out, soft tick on every step; for long runs 2 frames/step,
  ticks muted). It leaves a trail: a thin green arc for the leftover steps, and a full violet ring drawn just outside the rim
  for each completed lap, with a violet lap counter chip `laps: 1, 2, …` under the clock.
- mod 12: labels 12, 1, …, 11 (12 at the top). From says L3 on, a small green `0` tag sits under the 12 (12 is spot zero).
- mod 7 (says L4–L5, proof3, trap 2, tips): labels 0…6, 0 at the top. The face morphs: old labels fade out, new ticks fade in.

**intro** L1 frame 0: the 12-clock, hand on 7 (blue tag `7 o'clock`). On "eight hours after" the hand steps 8 times
(7→8→…→12→1→2→3); the trail is green. On "three o'clock" the 3 pulses; row `7 + 8 = 3\ ?!` (≥ 72 px; the `?!` amber).
L2 title card `Modular Arithmetic` (96 px) + small `clock math` pill top right; clock stays.

**says** L1 hand back at 12. Rows `7 + 8 = 15`, `15 = 12 + 3`; the hand steps 15 times from 12: after 12 steps the violet lap
ring closes (chip `laps: 1`), then 3 more green steps to 3. L2 big row `15 \equiv 3 \pmod{12}` (≥ 84 px); under-labels
`congruent` below ≡ and `mod 12` below the pmod. L3 rows `15 \div 12 = 1\ \text{R}\ 3` and `3 \div 12 = 0\ \text{R}\ 3`, both green
`R 3` boxed; the `0` tag appears under the 12. L4 clock morphs to mod 7 (labels 0…6), chip `m spots: 0 … m − 1`.
L5 hand runs 44 steps (2 frames each), laps chip ticks 1…6 as each violet ring closes, then 2 green steps; rows
`44 = 6 \times 7 + 2 = 42 + 2`, `44 \equiv 2 \pmod 7`.

**formula** (clock shrinks to 260 px top left; card centre-right): L1 card line 1 `a ≡ b, c ≡ d (mod m)` (≥ 72 px).
L2 rows `a + c \equiv b + d` then, on "minus" / "times", `a - c \equiv b - d` and `a \times c \equiv b \times d`. L3 row
`a^n \equiv b^n` with a small note `= a \times a \times \cdots` (amber n). L4 four pills in turn: `whole numbers`, `same m`,
`+ − × only`, red `÷ ✗` (strike). L5 rows `17 \equiv 5`, `20 \equiv 8 \pmod{12}`, then `5 \times 8 = 40 = 36 + 4 \equiv 4`
(the 4 green, revealed on "four"). L6 row `17 \times 20 = 340 = 28 \times 12 + 4 \equiv 4` ✓ — the second green 4 lands on "Four again".

## Proof (Figure C + Figure R)
**proof1** (12-clock): L1 rows `17 = 12 + 5`, `20 = 12 + 8` (12 violet, 5 and 8 green). L2 row
`17 + 20 = (12 + 12) + (5 + 8)`; the two violet 12s flash as two lap rings drawn around the clock, and the hand, at 12, does
NOT move for them ("right back where it was"); then the 5 + 8 part highlights green. No 37, no 13, no landing spot number.
L3 pill `5 + 8 decides the spot`; then a ghost hand makes one counter-clockwise violet lap and ends where it started, pill
`− : laps backwards`.

**Figure R: the 17 × 20 rectangle** (proof2, short proof; not in the Thumb). Grid of unit squares, 22 px each: 20 columns wide
(440 px), 17 rows tall (374 px), top-left at (180, 210). 1 px light grid lines, 3 px blue outline. Labels: `20` above
(blue), `17` left (blue). Cuts: vertical after column 12 (x = 180 + 264), horizontal after row 12 (y = 210 + 264).
Pieces: top-left 12×12, top-right 12 tall × 8 wide, bottom-left 5 tall × 12 wide, bottom-right corner 5 × 8.
- L1 the rectangle draws (outline, then grid fades in); row `17 \times 20`.
- L2 two violet dashed cut lines draw; side labels split into `12 + 8` (top) and `12 + 5` (left). The four pieces separate
  by a 14 px gap (pure translation outward, ~30 frames). Labels on the pieces appear on their words in L3.
- L3 one at a time (~25 frames each), each piece tints violet with its own outline as named: `12 × 12`, `12 × 8`, `5 × 12`
  (rows × columns). No areas shown (none are spoken).
- L4 inside the 12 × 8 piece, one column of 12 squares lights violet and a mini 12-clock (120 px, beside it) runs one lap;
  then every 12-strip in the three violet pieces stripes in turn (fast), chip `whole laps`.
- L5 the three violet pieces dim to 30 %; the corner tints green, label `5 × 8 = 40`; row
  `17 \times 20 \equiv 5 \times 8 \pmod{12}` (≥ 64 px).
- L6 the numbers fade from the figure: sides read `laps + remainder` on both edges, the corner reads
  `remainder × remainder` (green). Hold 1 s.

**proof3** (mod-7 clock left, a row of chips right): L1 header `powers of 2, mod 7`. L2 hand steps to 2 (chip `2`), then
chip `2 \times 2 = 4` (hand to 4), then chip `4 \times 2 = 8 \equiv 1` (hand runs 4 more steps past 0 to 1, a violet lap closes).
L3 chip `1 \times 2 = 2`, hand back to 2; an amber curved arrow from the last chip back to the first; the strip continues
faint `2, 4, 1, 2, 4, 1, …` with an amber bracket over `2, 4, 1` (no number on it). L4 tie-back card
"Full laps of the clock never move the hand." Hold 1.5 s.

## Example 1 (bank c1-241, no choices on screen)
**ex1** L1 question card: "Remainder when" `2025^{2026}` "is divided by 7?" (blue base, amber exponent, violet 7). No steps.
**ex1-solve** (rows build under the card): L1 pill `shrink the base`; row `2025 \div 7 = 289\ \text{R}\ 2` (the `R 2` on "remainder two"). L2 rows
`2025 \equiv 2 \pmod 7`, then `2025^{2026} \equiv 2^{2026}`. L3 rows `2^3 = 8 \equiv 1`, and
`2026 = 3 \times 675 + 1` (the `+ 1` on "plus one"). L4 row `2^{2026} = (2^3)^{675} \times 2` (brace "675 copies").
L5 row `\equiv 1^{675} \times 2 = 2`; answer chip `2` on the final "two", chime at line end. Do NOT show 2 as an answer earlier.

## Example 2 (bank c1-327)
**ex2** L1–L2 question card (text + `n^2 + n + 1`, `1 \le n \le 100`). L3 choice chips A–E:
`\frac{7}{50}`, `\frac{1}{7}`, `\frac{2}{7}`, `\frac{29}{100}`, `\frac{3}{10}`. **try2**: the card + choices only, countdown 5.
No table, no remainders.
**ex2-solve** card shrinks to the top; a table below: header row `n \bmod 7`: 0…6 (green), second row
`n^2 + n + 1`, third row `\bmod 7`. Cells 96 px wide, values ≥ 48 px.
- L1 pill `only × and +`. L2 header cells 0…6 appear (each on the ear-count of "zero to six" is fine all at once).
- L3 col 0: `1`; col 1: `3`; col 2: `4 + 2 + 1 = 7` → `0` ✓ (column glows green on "Divisible").
- L4 col 3: `13` → `6`; col 4: `21` → `0` ✓. L5 col 5: `31` → `3`; col 6: `43` → `1`.
- L6 pill `n ≡ 2 or 4`; list `2, 9, 16, …, 100`, row `100 = 2 + 14 \times 7`, a brace "0 to 14 sevens" → `15` (on "Fifteen").
- L7 list `4, 11, …, 95`, row `95 = 4 + 13 \times 7` → `14`; row `15 + 14 = 29` → `\frac{29}{100}` answer: chip D green, chime at END.
- L8 chip `2/7` grey, tag `100 isn't a multiple of 7`. L9 chips greyed in turn with tags: `3/10`: `15 + 15`;
  `7/50`: `14 / 100`; `1/7`: `one remainder`.

## Example 3 (bank c1-381) — Figure T: the two-row table
**ex3** L1 question card `3^n + n^3`, `1 \le n \le 100`, "divisible by 5". L2 chips 10, 15, 20, 25, 40.
**try3**: card + choices only. No rows.
**ex3-solve** Table: 20 columns n = 1…20, column width 64 px, row-label column 170 px, x 130 → 1610; rows at y 380 / 450 / 520 / 590
(values 44 px). Row labels `n`, `3^n \bmod 5` (amber), `n^3 \bmod 5` (blue), `\text{sum}`. A small rows area at y 230–330
shows each derivation while it is spoken.
- L1 derivations `3`, `3 \times 3 = 9 \equiv 4`; cells n = 1, 2 fill. L2 `4 \times 3 = 12 \equiv 2`, `2 \times 3 = 6 \equiv 1`; cells 3, 4;
  on "A cycle of four!" the 3, 4, 2, 1 block copies across to n = 20, amber brackets over each block of 4.
- L3 derivations `1^3 = 1`, `8 \equiv 3`, `27 \equiv 2`; cells n = 1–3. L4 `64 \equiv 4`, `125 \equiv 0`; cells 4–5; on
  "A cycle of five" the block copies to n = 20, blue brackets per block of 5.
- L5 the sum row fills column by column (~4 frames each). L6 pill `1 ≤ sum ≤ 8 → sum = 5`; columns 4, 6, 7, 13 glow green,
  each as its number is said. Do NOT highlight hits before L6.
- L7 arrows from n = 1 to n = 21 (ghost columns 21–24 fade in at the right edge, same values as 1–4), pill `20 = 4 × 5`.
- L8 row `100 = 5 \times 20`, `5 \times 4 = 20`; answer chip `20` (C green), strong motion beat (table glow + confetti burst),
  chime at END of line.
- L9 chip 25 grey, tag `1 hit in 1–4 → 100 ÷ 4`. L10 chip 40 grey, tag `8 per block`; chips 10, 15 grey, tag `2 or 3 per block`.

## Traps, tips, summary
- **traps** L1 12-clock; hand to 6 (green), then a ghost hand runs a lap + 6 for 18; row `6 \equiv 18 \pmod{12}` ✓; then
  `\div 2` arrows to `3` and `9`. L2 hands on 3 and 9 (two different spots), red row `3 \not\equiv 9` ✗, pill `÷ breaks it`.
  L3 mod-7 clock; red row `2^{9} \overset{?}{\equiv} 2^{2}` with tag `9 − 7`. L4 rows `2^{9} = 512 \equiv 1`,
  `2^2 = 4` ✗ (red, `1 \ne 4`). L5 strip `2, 4, 1` with amber bracket `3`; row `9 = 3 \times 3 + 0` → remainder 0 = LAST spot `1` ✓ (green).
- **tips** L1 mod-7 clock: the 6 spot gets a second label `−1` (one step counter-clockwise from 0, arrow); row
  `6 \equiv -1 \pmod 7`. L2 row `6^{100} \equiv (-1)^{100} = 1`.
- **summary** (the screenshot frame): card with Figure C small (12-clock) + `a \equiv b \pmod m` = "same spot on an
  m-hour clock" + `+ − ×` ✓ / `÷` ✗. L2 three mini reminders: `2025^{2026}`: "shrink the base", `n^2+n+1`: "remainder table",
  `3^n + n^3`: "two cycles". L3 `<SignOff start={at(scene, 2, 0.6)} text="Keep exploring!" />`.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `7 + 8 = 3?` / `Clock Math!` (96 px; check the 560 px column), figure: the
12-clock big, hand on 3, the green trail arc 7 → 3. `a ≡ b (mod m)` may appear small. Never an example's answer (no 2, 29/100, 20).

## Meta
Written: `videos/2026-11-12-modular-arithmetic/meta.json`. Add the chapter list from `tts.py` into the description at
`<chapters>`. Poster from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-modular-arithmetic <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Suggested lines (builder may tighten for TTS, keep the meaning):
- **hook** (~3 s): "AMC ten formula! Why does seventeen times twenty act like five times eight, on a clock?" Frame 0:
  `17 \times 20 \equiv 5 \times 8 \pmod{12}` (96 px) at y ≈ 385 above Figure R (cells ≈ 34 px, 680 × 578 px, centred). No fade-in.
- **proof** (15–18 s), Figure R re-laid out big, something changes every 2–3 s: "Cut seventeen into twelve plus five, and
  twenty into twelve plus eight." (cuts + split, pieces separate, whoosh) / "Every piece with a side of twelve is full laps of
  twelve." (three pieces tint violet in turn, strips stripe) / "Full laps never move a clock hand." (mini 12-clock does a lap,
  hand returns) / "Only the five by eight corner counts: forty, which leaves four." (corner green, `40 \equiv 4`, zoom 1.4 and back).
- **use** (~8 s) = Example 1: "So two thousand twenty-five to the two thousand twenty-six, mod seven? Shrink the base to two.
  Two cubed is one, so the remainder is two!" Rows `2025 \equiv 2`, `2^3 \equiv 1`, answer chip `2` on the last "two"
  (riser 31 frames before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 10! Which formula should I do next? Tell me below!" `<CtaPill start={at(scene, 0)} />`;
  the last frame returns to frame 0's figure (the formula row + uncut rectangle, same place) for a clean loop.
Every number in the short comes from the long video (17, 20, 12, 5, 8, 40, 4, 2025, 2026, 7, 2, 3), checked in verify.py.
