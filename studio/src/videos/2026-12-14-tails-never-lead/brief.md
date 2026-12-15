# Build brief: 2026-12-14-tails-never-lead

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-920` (difficulty 5). Answer **5/16** (choice B,
index 1). Variant (6 flips, heads STRICTLY ahead after every flip) answer **5/32**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (same topic, NOT the same problem): `2026-11-15-marbles-red-ahead` (3R/3B, grid walk under a diagonal),
`2026-10-30-x-o-strings` (X never behind, grid walk), `2026-12-01-heads-two-ahead` (sort by first moment).** Route overlap: heads-two-ahead's Solution 1
"sort by the first moment" is the same idea as our Solution 2: use the bad-table + coin-strip layout described below, not
that video's layout. Keep visuals different: NO square lattice / staircase-under-diagonal picture anywhere. This video's picture is the **lead ladder**
(flip number across, lead up), a mountain chart with a floor.

Bank prompt (verbatim on the question card): "Lia flips a fair coin \(6\) times. What is the probability that at no moment
has she flipped more tails than heads so far?"
Choices (in this order, lettered A–E): \(\dfrac{1}{4}\), \(\dfrac{5}{16}\), \(\dfrac{11}{32}\), \(\dfrac{3}{8}\), \(\dfrac{1}{2}\).

Hook pattern: **surprise claim** ("Lia flips three tails in a row, yet tails never gets ahead. How?"). True (H H H T T T),
makes no size claim, rules out no choice, names no method. The bank names Lia, so the assigned name (Kester) is not used.

No figure in the bank. Nothing is drawn to a scale that could act as a ruler for a probability, so no off-scale concern;
just keep the ladder's row spacing uniform.

## Global rules
- Never show 5/16, 20 (as a good-order total), a ✓ on choice B, or the flip-6 column values (5, 9, 5, 1) before
  sol1-ladder L6 (5, 9) / L7 (5, 1). "20 good orders" first appears in sol1-answer L1; **5/16 first appears in sol1-answer L3** (strong beat,
  chime at line end, B chip turns green).
- Pre-pause scenes (intro, question, asked, try1) show no counts, no ladder numbers, no 64, no 44.
- Never show the variant's answer 5/32, "10 orders" or "new floor" before variant-answer. The variant and try2 cards show
  only the variant question (no choices). In sol1, show NO row/column totals except the flip-6 sum (so "10" for flip 5 is
  never on screen before variant-answer L3).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, fractions with `\dfrac` (never `\tfrac`). One equation per row: never chain
  (`32 + 8 + 4 = 44` and `64 − 44 = 20` are two rows).
- Colors: heads = primary green `#0cc281` (H coins, up arrows), tails = secondary violet `#7b61ff` (T coins, down arrows).
  Traps use error red `#ef4343`; the correct answer success `#21c45d`. The floor line is dark `#333333`, thick (6 px), with a
  pale red band below it (y 815–855) labelled "tails ahead".
- Choice chips: A–E letters are fine here (no letter collision: coins are H/T).

## Shared visuals
**Coin row:** six round coins (Ø 110 px, gap 24 px), H coins green with white "H", T coins violet with white "T". Under each
coin a small score chip "H–T" (e.g. "3–1") and optionally a lead chip.

**Lead ladder (sol1, variant-answer):** columns = flips 0…6 at x = 360 + 200·n (n = 0…6). Rows = lead L = 0…6 at
y = 800 − 95·L. Column headers "flip 1" … "flip 6" at y = 150 (start column labelled "start"); row labels "lead 0" … "lead 6"
at x ≈ 250. Only spots with L ≡ n (mod 2) and L ≤ n exist; draw them as white circles Ø 72 px that fill with their count
(56 px, dark text) when spoken. Heads edges go up-right (green arrows), tails edges go down-right (violet arrows). The
floor line runs along lead 0 from x = 330 to 1600; the red band "tails ahead" sits just below (y 815–855). Keep all of it
above y ≈ 860 (shrink to scale 0.9 if captions overlap).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the coin row H H H T T T, big, center (y ≈ 420), all six coins already shown. Under the coins the score chips step
in one per coin during the line: 1–0, 2–0, 3–0, 3–1, 3–2, 3–3. On "three tails in a row" bracket the three T coins
(violet bracket). On "tails never gets ahead" a small "never behind" green tag. "How?" pill fades in at the end.
Numbers: 3 (the score chips are small labels on the coins, not new spoken numbers; keep them ≤ 40 px).

### question, 4 lines
Coin row shrinks to the top (y ≈ 150, scale 0.5). **Full question card AND the choice row appear together on L1** ("Hi,
I'm Vantee.") so both are on screen by ~6–8 s.
- L2: highlight "fair coin 6 times". Numbers: 6.
- L3: highlight "at no moment" and "more tails than heads so far".
- L4: the five choice chips pulse in turn as each is said: 1/4, 5/16, 11/32, 3/8, 1/2.

### asked, 2 lines
Right panel "What we track".
- L1: a big scoreboard "Heads | Tails" with a counter, demo: coins H, T flip in under it and the score ticks 1–0, 1–1.
  Numbers: none said (show only the ticking board, tiny).
- L2: row "tie ✓ OK" (green) and row "tails ahead ✗ never" (red), with a mini example H T T where the third coin glows red
  and the board shows 1–2. No numbers said.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row visible, calm.

### sol1-setup (chapter "Solution 1: the lead ladder"), 4 lines
- L1: row `2^6 = 64` with a small "orders, all equally likely". Numbers: 2, 6, 64.
- L2: a chip `lead = heads − tails`; then a mini coin H with "+1" (green) and T with "−1" (violet). Numbers: 1.
- L3: draw the empty ladder (headers, row labels, empty spot circles), the floor line drawn last with the red band.
  Numbers: 0.
- L4: highlight one spot (e.g. flip 3, lead 1) and draw its two incoming arrows: from just below (green, heads) and just
  above (violet, tails), with labels "from below" / "from above". No numbers.

### sol1-ladder, 7 lines (fill the ladder, one spot as it's said)
- L1: from "start" (lead 0, flip 0) a violet tails arrow tries to go down, hits the floor and bounces off red (✗); the green
  arrow goes up to (1, lead 1) → fills **1**. Then flip 2: (2, lead 0) = **1**, (2, lead 2) = **1**. Numbers: 1, 0, 2, 1.
- L2: from (2, lead 0) a violet arrow pokes into the red band and turns red ✗; only its green arrow continues. Numbers: 3, 0.
- L3: (3, lead 1): show `1 + 1` beside it → **2**; (3, lead 3) = **1**. Numbers: 1, 1, 2, 3, 1.
- L4: (4, lead 0) = **2** (only from above); (4, lead 2): `2 + 1` → **3**; (4, lead 4) = **1**. Numbers: 4, 0, 2, 2, 1, 3, 4, 1.
- L5: (5, lead 1): `2 + 3` → **5**; (5, lead 3): `3 + 1` → **4**; (5, lead 5) = **1**. Numbers: 5, 1, 2, 3, 5, 3, 1, 4, 5, 1.
  (Flash a red ✗ on the tails arrow from (4, lead 0) too.)
- L6: (6, lead 0) = **5**; (6, lead 2): `5 + 4` → **9**. Numbers: 6, 0, 5, 2, 4, 9.
- L7: (6, lead 4): `4 + 1` → **5**; (6, lead 6) = **1**. Numbers: 4, 1, 5, 6.
Each `a + b` sum floats beside the spot for ~1 s then fades, leaving the count.

### sol1-answer, 3 lines
- L1: box the flip-6 column; row `5 + 9 + 5 + 1 = 20` and tag "good orders". Numbers: 5, 9, 1, 20.
- L2: row `\dfrac{20}{64} =` with an empty slot (the answer is not on screen yet). Numbers: 20, 64.
- L3: slot fills `\dfrac{5}{16}`; choice B chip turns green with ✓ (strong motion beat, chime at line end). Numbers: 5, 16.

### sol2 (chapter "Solution 2: count the bad orders"), 9 lines
Left: a "first time tails pulls ahead" table with three rows, "flip 1", "flip 3", "flip 5". Right: coin strips for each case
(slots for 6 coins; fixed coins drawn, free slots as grey "?" coins).
- L1: header "bad = tails pulls ahead (first time right after a tie)". No numbers.
- L2: three row labels appear: 1, 3, 5, and a note "ties only after an even number of flips". Numbers: 1, 3, 5.
- L3: row flip 1: strip `T ? ? ? ? ?`; `2^5 = 32`. Numbers: 1, 5, 2, 32.
- L4: row flip 3: strip `H T T ? ? ?`; `2 × 2 × 2 = 8`. Numbers: 3, 2, 8.
- L5: row flip 5: two strips `H T H T` and `H H T T` (first four coins). Numbers: 5.
- L6: both strips get a T in slot 5 and a "?" in slot 6; `2 × 2 = 4`. Numbers: 2, 4.
- L7: row `32 + 8 + 4 = 44` (red, "bad"). Numbers: 32, 8, 4, 44.
- L8: row `64 − 44 = 20` (green) with a ✓ "same answer" tag. Numbers: 64, 44, 20.
- L9: "When to use it" pill: "the bad orders break early, and the rest is free". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its choice chip; voiced card full opacity, the others dimmed.
- L1 (1/2): card "only checked flip 1": a green H coin with tag "first flip OK", then the strip `H T T` with the third
  coin glowing red ("tails sneaks ahead"). Show only the chip `\dfrac{1}{2}`; no 32/64 row (it isn't said). Numbers: 1, 2.
- L2 (3/8): the bad table from sol2 with the "flip 5" row greyed and crossed with a dashed red line ("missed"). Numbers: 3/8, 5.
- L3: rows `32 + 8 = 40` and `\dfrac{24}{64} = \dfrac{3}{8}` (red; strike the 3/8 trap row: it is the trap result).
  Numbers: 40, 24, 64, 3, 8.
- L4 (11/32): the flip-5 strips with slot 6 "?" crossed out (forgotten). Numbers: 11/32, 6.
- L5: rows `2 bad, not 4` and `\dfrac{22}{64} = \dfrac{11}{32}` (red). Numbers: 2, 4, 22, 64, 11, 32.
- L6 (1/4): card "must end 3 heads, 3 tails". Numbers: 1/4, 3, 3.
- L7: row "5 safe of 20 tied" → `\dfrac{5}{20} = \dfrac{1}{4}` (red), then a green example coin row H H H H H T (no score
  chip; label only) with tag "ends ahead: also good". Numbers: 5, 20, 1, 4.

### variant (chapter "Your turn: heads strictly ahead"), 2 lines
Variant card: "Lia flips a fair coin 6 times. After EVERY flip, heads must be strictly ahead (ties don't count). Probability?"
- L1: highlight "strictly ahead after every flip". Numbers: 6.
- L2: highlight "ties don't count". No choices, no hints, no ladder.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Heads strictly ahead: the answer"), 4 lines
- L1: the ladder returns (empty counts); flip 1 forced to (1, lead 1) green; the floor line slides up from lead 0 to lead 1,
  tag "new floor". Numbers: 1.
- L2: a bracket over the next five flips; the flip-5 column of the original ladder (5, 4, 1) is shown as a ghost card
  "same count as the flip 5 column". Numbers: 5 (the "five flips" / "flip five").
- L3: row `5 + 4 + 1 = 10`, then `\dfrac{10}{64} =` with an empty slot. Numbers: 5, 4, 1, 10, 64.
- L4: slot fills `\dfrac{5}{32}` with a green badge (chime at line end). Numbers: 5, 32.

### recap (chapter "Recap"), 3 lines
- L1: card "Track one running number, step by step. Keep only the paths that never drop below the floor." with a tiny
  ladder icon. No numbers.
- L2: card "Add the last column ÷ all the orders". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Flip a coin ten times tonight, and watch your lead climb and dip. Happy flipping!" />`.

## TTS notes
- "Lead" must be the noun /liːd/ ("leed"), not the metal. If `--check` or a listen hears "led", reword minimally to
  "lead score" / "head start" only in that line and list the change.
- Coin lists ("heads, tails, heads, tails") must keep every word.

## Titles (5 title + thumb-hook pairs)
1. `6 Coin Flips: Tails Never Ahead? | AMC 8 Probability` — thumb **"Can Heads Hold On?"** ← picked
2. `Flip 6 Times, Heads Never Behind | AMC 8 Probability` — thumb "Stay in Front?"
3. `Tails Never Leads in 6 Flips? | AMC 8 Probability` — thumb "3 Tails, Still Safe?"
4. `Lia's 6 Flips: Tails Can't Pull Ahead | AMC 8 Probability` — thumb "Never Behind?"
5. `Heads vs Tails, 6 Flips, No Lead Lost | AMC 8 Probability` — thumb "Ahead the Whole Way?"
Pick 1 over 2: "coin flips" is what parents type ("AMC 8 coin flip probability"), and "Tails Never Ahead?" states the rule as a
question in 4 words; the thumb hook shares no word with it.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Can Heads Hold On?"**. Figure: the coin row H H H T T T big, with a thin mountain line
of the lead above the coins (up, up, up, down, down, down) touching the floor line at the end. Never 5/16, no 20, no 64, no
choice row, no ladder counts.
