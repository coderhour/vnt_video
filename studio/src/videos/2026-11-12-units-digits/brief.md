# Build brief: 2026-11-12-units-digits

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-pythagorean-theorem`, `2026-11-11-mean-sum`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-units-digits"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (85 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. Screen coordinates are px on the 1920×1080 frame (y down); keep the
stage above y ≈ 860 (captions).

**Scope:** no `≡`, no "mod" anywhere on screen. Say/show "remainder" and "÷ 4 leaves r" (e.g. `2026 \div 4 = 506 \text{ R } 2`).

## Colours (one per quantity, whole video, figure AND KaTeX)
- **base** (7, 2, 17, the digit in the table's left column) = violet `C.violet` #7b61ff.
- **exponent** (2026, 7⁷, 5, 8, 10 as exponents) = amber `C.amber` #f59f0a.
- **remainder** r and the "÷ 4" / "÷ 7" divisor = blue `C.blue` #3c83f6.
- **units digit** and every cycle spot digit = primary green `C.primary` #0cc281 (the units digit of a number shown in
  full gets a green box/underline: 34**3**, 240**1**).
- "the rest" (tens and up, the 340 part, multiples of 4 in ex3) = muted grey `C.muted` #8a91a0.
- Traps red `C.error` #ef4343; correct answers success green.
- KaTeX power: `{\color{#7b61ff}7}^{\color{#f59f0a}2026}`. Division row: `{\color{#f59f0a}2026} \div {\color{#3c83f6}4} = 506 \text{ R } {\color{#3c83f6}2}` when the quotient is spoken,
  else `{\color{#f59f0a}5} \div {\color{#3c83f6}4} \to \text{R } {\color{#3c83f6}1}` (never show an unspoken quotient).

## Figure D: the day wheel (intro, says L1–L3)
Centre (1340, 440), radius 270. Seven day chips (pill 150×70, 48 px text) at angles starting at the top and going
clockwise: Mon (top), Tue, Wed, Thu, Fri, Sat, Sun. Monday chip violet-outlined with tag "today". Curved clockwise arrows
between neighbouring chips (thin, muted). A **pointer** = a thick green ring around one chip. It SNAPS chip to chip
(~6 frames per hop with a small pop), never sweeps (a sweep passes through non-states).
- **intro L1** (frame 0: wheel already on screen, pointer on Mon): big row left `\text{Monday} + 100 \text{ days} = \;?`
  (≥ 72 px, "100" amber). **L2** title card "Units Digits & Cycles" (≥ 96 px) top-left (no numbers: none are spoken).
- **says L1** the arrows glow in turn round the wheel once (one lap = "7 days"), chip `7 days` in the middle of the wheel.
  **L2** row `100 \div 7 = 14 \text{ R } 2` (blue 7 and 2). **L3** a lap counter `×14` in the middle, the pointer does one
  quick full lap back to Mon (a lap = snapping all 7 chips fast, 2 frames each; or just a lap arrow pulse — no slow sweep),
  then hops Tue → Wed (2 hops, a tick SFX per hop), Wed chip turns green with "Wednesday!".

## Figure P: the powers table (says L4–L8, formula, Thumb strip)
Left column at x ≈ 200–760, rows 90 px apart starting y = 200: `7^1 = 7`, `7^2 = 49`, `7^3 = 343`, `7^4 = 2401`,
`7^5 = 16807` (64 px; base violet, exponent amber, last digit of each result boxed green).
- **says L4** wheel shrinks to the top-right corner (≈ 0.4 scale), pill "shows up again and again on the AMC 8".
  **L5** rows 1–4 appear one per number as spoken. **L6** the four green boxes pulse in turn and copy out to a
  **cycle ring** (Figure C below) with digits 7, 9, 3, 1 in spots 1–4. **L7** row 5 `7^5 = 16807` appears; its green 7
  flies to spot 1 and the ring flashes (chip "again!"). **L8** the ring's arrows glow 1→2→3→4→1, and the small day wheel
  in the corner glows at the same time (`like the days of the week`).

## Figure C: the cycle ring — THE key visual (formula, proof1, ex1, ex2, ex3, traps, summary, Thumb, short)
Centre (1380, 430), radius 210. Four spots, circles Ø 150, white fill, green 4 px outline, digit 80 px green:
spot 1 at top (1380, 220), spot 2 right (1590, 430), spot 3 bottom (1380, 640), spot 4 left (1170, 430).
Small labels outside each spot (40 px, muted): `1st`, `2nd`, `3rd`, `4th`. Curved clockwise arrows between spots.
A blue remainder tag sits under each spot label only when the formula is shown: spot 1 `R 1`, spot 2 `R 2`, spot 3 `R 3`,
spot 4 `R 0` (the `R 0` tag is red-outlined: the surprising one). Pointer = thick green halo; it SNAPS spot to spot.
For a 2- or 1-long cycle in the table, don't use the ring (see Figure T).

- **formula L1** big formula card on the left (≥ 72 px):
  `\text{units digit of } {\color{#7b61ff}a}^{{\color{#f59f0a}n} + 4} = \text{units digit of } {\color{#7b61ff}a}^{\color{#f59f0a}n}`
  (check it fits x ≤ 1060; 2 rows if needed: "units digit of a^(n+4)" / "= units digit of a^n"). Next to the ring, a small
  "+4" arc arrow from spot 1 all the way round back to spot 1.
  **L2** chip "every whole number base" (violet). **L3** row `{\color{#f59f0a}n} \div {\color{#3c83f6}4} \to \text{remainder } {\color{#3c83f6}r} \to \text{spot}`.
  **L4** tags `R 1`, `R 2`, `R 3` appear under spots 1–3 as said. **L5** tag `R 0` under spot 4, red outline pulses,
  small red strike on a ghost arrow pointing at spot 1 ("not 1st").
  **L6** row `5 \div 4 \to \text{R } 1` (amber 5, blue 1); pointer snaps to spot 1; `7^5 = 16807` from Figure P
  reappears with its green 7 ✓.
  **L7** pill "n = 1, 2, 3, …" and a small inset: two's cycle `2, 4, 8, 6` (mini ring or row) beside `2^0 = 1` with a red ✗
  ("1 isn't in the cycle"). Don't show any other power of 2 here.

## Figure M: the multiplication split (proof1 L1–L6)
Left panel x ≈ 140–1000, rows 100 px apart from y = 180, 72 px KaTeX. The ring stays on the right (dimmed, digits shown).
- **L1** row `343 \times 7` (343 with green-boxed 3, violet 7 as the base). **L2** 343 splits: `= (340 + 3) \times 7`:
  "340" grey, "3" green; the two parts slide apart visibly.
- **L3** row `340 \times 7 = 2380`, the 0 of 2380 boxed grey with tag "ends in 0".
- **L4** row `3 \times 7 = 21`, the 1 boxed green.
- **L5** row `2380 + 21 = 2401`: the green 1 of 21 travels down into the units place of 2401 (strong-ish beat, arrow
  from the 3 → 21 → 2401's 1); tag "the 1 came from the 3".
- **L6** card: `\text{next units digit} = \text{units digit of } (\text{units digit} \times 7)` or in words "only the units
  digit decides the next one" (≥ 56 px), the grey parts fade further.
- **L7–L9** the chain on the ring (ring brightens to full, left panel clears): one hop per product, each hop shows its row
  under the ring's left side: L7 `7 \times 7 = 49` → pointer spot 1→2 (9). L8 `9 \times 7 = 63` → spot 2→3 (3).
  L9 `3 \times 7 = 21` → spot 3→4 (1), then `1 \times 7 = 7` → spot 4→1, ring flashes "back to the start!".
  Note the rows use only the units digit × 7 (49, 63, 21, 7): that's the point.
- **L10** the arrows loop round twice quickly (pointer snaps 1→2→3→4→1→2→3→4→1, 4 frames each), card "a cycle".

## Figure T: the full table (proof2)
Ten rows, two columns of five, left column x ≈ 160–900 (digits 0–4), right column x ≈ 1000–1740 (digits 5–9), rows 120 px
apart from y = 190. Each row: violet base digit chip (Ø 80, 56 px), an arrow, then its cycle as green chips (Ø 70, 48 px)
with a small loop-back arrow from the last chip to the first:
0: 0 · 1: 1 · 2: 2 4 8 6 · 3: 3 9 7 1 · 4: 4 6 · 5: 5 · 6: 6 · 7: 7 9 3 1 · 8: 8 4 2 6 · 9: 9 1.
- **L1** the ten base chips appear. **L2** rows 2 and 3 fill chip by chip as spoken. **L3** row 8.
  **L4** rows 4 and 9 (two chips), then rows 0, 1, 5, 6 (one chip each) together. Row 7 fills silently with L1's ring
  digits (it's the cycle we found; pulse it once on L4's end).
- **L5** a length tag at each row's end: `4`, `2` or `1` (blue). Then rows 4 and 9 extend to four chips by repeating
  (`4 6 4 6`, `9 1 9 1`, the copies paler) and the 1-long rows to `0 0 0 0` etc., so every row is 4 wide. **L6** a column
  frame around the 4th chip of every row, chip "÷ 4 works for every base". **L7** tie-back card: "Only the units digit
  matters when you multiply." Hold 1.5 s.

## Example 1: 2^2026 (ex1, ex1-solve) — no choices
- **ex1 L1** big `{\color{#7b61ff}2}^{\color{#f59f0a}2026}` (≥ 120 px) with "units digit = ?" under it.
- **ex1-solve L1** chip "big power → find the cycle"; rows left: `2, 4, 8, 16, 32` (the units digits boxed green) as spoken.
  **L2** a new ring (Figure C geometry) fills: 2, 4, 8, 6 into spots 1–4; 32's green 2 flies onto spot 1; tag `cycle of 4`.
  **L3** pill `÷ 4`. **L4** row `2026 \div 4 = 506 \text{ R } 2` (amber 2026, blue 4 and 2).
  **L5** pointer snaps from spot 1 to spot 2 (one hop), spot 2 pops big, answer chip `4` — answer reveal, chime at END of line.
- Leak rule: the pointer must not rest on spot 2 before L5 (keep it hidden until L5; it appears on spot 1 at L5 start and hops).

## Example 2: the giant sum (ex2, try2, ex2-solve)
Question row (top, 64 px): `7 + 7^2 + 7^3 + \cdots + 7^{2026}`, "units digit = ?".
- **ex2 L1** terms `7`, `7^2`, `7^3`, `\cdots` appear as said. **L2** `+ 7^{2026}` (amber 2026). **L3** choice chips
  0, 3, 6, 7, 9 (A–E) bottom row. **try2** pause card with the question still visible, `<Countdown seconds={5}>`.
- **ex2-solve L1** chip "tens and up never change the units digit" (grey "tens and up", green "units digit").
  **L2** under the question, a strip of term cards (each 110 px wide): `7^1 … 7^8` then `⋯` then `7^{2025}`, `7^{2026}`;
  each card shows its units digit in green below it: 7, 9, 3, 1, 7, 9, 3, 1, ⋯, ?, ? (the last two stay `?` until L6).
  **L3** cards 1–4 get a violet group box, row `7 + 9 + 3 + 1 = 20` with the 0 boxed green; chip "ends in 0!".
  **L4** cards 5–8 get their box and a `0` tag; the `⋯` gets a stack of boxes.
  **L5** row `2026 \div 4 = 506 \text{ R } 2`. **L6** label `506 \text{ groups} \to 0`; the last two cards' `?` become 7 and 9
  (spots 1 and 2: tiny ring icon with the pointer on spots 1, 2 — this ring shows only 7, 9, 3, 1, which are allowed).
  **L7** row `7 + 9 = 16`, the 6 boxed green, chip 6 green — answer reveal, chime at END of line. Do NOT show 16 or 6
  earlier, and don't let any running sum appear.
- **L8** chip 0 grey + tag "dropped the leftovers". **L9** chip 7 grey + tag "first leftover only"; chip 9 grey + tag
  "last term only". **L10** red row `7 \times 9 = 63` ✗ (tag "multiplied"), chip 3 grey.

## Example 3: the tower of sevens (ex3, try3, ex3-solve)
Question (top centre, ≥ 110 px): `{\color{#7b61ff}7}^{\left({\color{#f59f0a}7^7}\right)}` with "units digit = ?".
- **ex3 L1** the tower builds: 7, then the exponent 7⁷ (amber) rises above it. **L2** amber bracket under the exponent
  "itself a giant number" — NEVER show 823543 before ex3-solve L8 (its last digit is the answer). **L3** chips 1, 3, 5, 7, 9.
  **try3** pause card.
- **ex3-solve L1** the 7-ring (Figure C, digits 7, 9, 3, 1, `R` tags shown, NO pointer) on the right; row
  `{\color{#f59f0a}7^7} \div {\color{#3c83f6}4} \to \text{remainder?}`.
- **L2** pill "remainder cycle". A second, smaller **blue** ring (2 spots, centre (560, 520), radius 130, spot Ø 110, digits
  blue 72 px; spot 1 top, spot 2 bottom) appears empty, labelled "powers of 7 ÷ 4".
- **L3** rows on the left (56 px): `7 \div 4 \to \text{R } 3`, `49 \div 4 \to \text{R } 1`, `343 \div 4 \to \text{R } 3` (remainders
  blue, one per spoken number); the blue ring fills 3 (spot 1), 1 (spot 2). **L4** row `2401 \div 4 \to \text{R } 1`, blue ring flashes (repeat).
- **L5** row `49 = 48 + 1` ("48" grey, tag "multiple of 4"), then row `(48 + 1) \times 7` with `48 \times 7` grey, tag
  "still a multiple of 4" (don't show 336 or 343 here: not spoken). **L6** row `1 \times 7 = 7 \to \text{R } 3` (blue 3), then the
  blue ring's arrows glow 3 → 1 → 3 → 1; tags under the ring "odd power → 3", "even power → 1".
- **L7** the exponent 7⁷'s top 7 glows "odd"; blue chip `R 3` under the exponent.
- **L8** the `R 3` chip flies to the 7-ring; the pointer appears on spot 1 and snaps 1 → 2 → 3 (3 hops, ~6 frames each),
  spot 3 pops big, answer chip `3` green — answer reveal, strong motion beat (shotcraft reveal card on the tower: the
  "?" turns into a green 3), chime at END of line.
  Leak rule: no pointer on the 7-ring before this line.
- **L9** row `7^7 = 823543`. **L10** row `823543 \div 4 \to \text{R } 3` ✓ (blue 3).
- **L11** chip 1 grey + tag `R 0 → 4th spot`. **L12** chip 7 grey + `R 1`, chip 9 grey + `R 2`. **L13** chip 5 grey + tag
  "never in 7, 9, 3, 1" (the 7-ring flashes its four digits).
(ex3-solve has 13 lines: L1 … L13 in the order of `narration.json`.)

## Traps (traps)
Use the 7-ring (small, right) for all three; red cards on the left.
- **L1** row `7^8`: `8 \div 4 \to \text{R } 0` (blue 0). **L2** red ghost pointer on spot 1 ✗, then the real pointer snaps
  to spot 4 ✓, row `7^8 \to 1` and `7^4 \to 1` beside it.
- **L3** row `7^{10}`: red `10 \div 7` struck, green `10 \div 4`. **L4** `10 \div 4 \to \text{R } 2` → pointer to spot 2: 9 ✓;
  red card `10 \div 7 \to \text{R } 3` → ghost on spot 3 ✗ "wrong spot!".
- **L5** row `17^{10}`: the "1" of 17 greys out, the "7" stays violet; tag "only the base's units digit". **L6** rows
  `17^2 = 289` and `7^2 = 49`, both 9s boxed green, tag "use 7's cycle".

## Pro tips (tips)
- **L1** a huge amber exponent `2026` with its last two digits `26` boxed. **L2** tag "100 is a multiple of 4", arrow
  `2026 → 26` "same remainder" (don't show 2000 or 4 × 25: not spoken). **L3** row `26 \div 4 = 6 \text{ R } 2` (small ✓).
- **L4** card "units digit = remainder when you divide by 10" (green), and next to it the blue ring from Ex 3 (3, 1)
  small with tag "remainders by 4 cycle too".

## Summary (summary) — the screenshot frame
Card: left the formula card (`units digit of a^(n+4) = units digit of a^n`) + pill "n ÷ 4 → remainder picks the spot" +
red-outlined pill "R 0 = last spot"; right the 7-ring with R tags (no pointer). L3 three mini reminders appear:
"2^2026: cycle of 4", "Giant sum: groups of 4 end in 0", "Tower: remainder cycle". Last line =
`<SignOff start={at(scene, 3, 0.6)} text="See you at the next formula!" />` (`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why` / `7, 9, 3, 1?` (96 px, digits green; check the 560 px column),
figure: the 7-ring 7 → 9 → 3 → 1 with glowing arrows, big, no pointer, no R tags. No example answers (4, 6, 3) as results.

## Meta
Written: `videos/2026-11-12-units-digits/meta.json` (add the chapter list from `tts.py` into the description after line 3).
Poster from `Thumb`. Chapter guard: if "The formula" (intro only) comes out < 10 s in `tts.py`, move
`"chapter": "What it says"` from `says` to `formula` (a chapter tag move is allowed; it changes no narration). Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-units-digits <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Write the short's narration yourself from these beats (numbers only from the long video, all in verify.py):
- **hook** (~3 s) L1 "AMC eight formula! Seven, nine, three, one... why do units digits of powers repeat?" Frame 0: the
  7-ring big (centre (540, 820), radius 260, spots Ø 180) with 7, 9, 3, 1 already in it, above it the rows
  `7, 49, 343, 2401` (green boxes). No fade-in.
- **proof** (15–18 s) Figure M re-laid out big: `343 × 7 = (340 + 3) × 7`, `340 × 7 = 2380` (grey, "ends in 0"),
  `3 × 7 = 21`, `2401` with the green 1 flying from 21 (whoosh); then the chain hops on the ring
  `7×7=49 → 9`, `9×7=63 → 3`, `3×7=21 → 1`, `1×7=7 → back!` (SFX click per hop); card "only the units digit matters".
- **use** (~8 s) Example 1: `2^{2026}`, ring 2, 4, 8, 6, row `2026 ÷ 4 = 506 R 2`, pointer hops to spot 2, answer chip `4`
  pops on the word "four" (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's ring + rows, same place (clean loop).
