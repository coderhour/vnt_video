# Build brief: 2026-12-15-tesseract-bug-chase

AMC 10-style app-first explainer, question `amc_practice_amc10_counting_template:c2-041` (difficulty 5, concept probability).
Answer **28/3** = choice **B** (index 1). Variant (ordinary cube, bugs at 000 and 110) answer **9/2**.
`narration.json` (48 lines, `caption_digits` on, plus a `captions` map that writes fractions as `14/3` and strings as
`0000`) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every reworded line).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Near-twins (same topic, NOT the same problem; keep visuals different, space them when publishing):
`2026-12-01-token-ends-at-five` (expected moves, one walker on a number line), `2026-10-30-ant-on-cube` and
`2026-11-01-ant-on-prism` (one ant on a 3-D solid). Ours is TWO walkers on a 4-D cube, solved via their difference string:
don't reuse those videos' cube art or state-diagram look.

Bank prompt (verbatim on the question card): "The vertices of a \(4\)-dimensional cube are the \(16\) strings of four
digits, each \(0\) or \(1\), and two vertices are joined by an edge when their strings differ in exactly one digit. One bug
is at \(0000\) and another is at \(1100\). Each minute, each bug moves along an edge chosen at random from its vertex, each of
its \(4\) edges with equal chance, and the two bugs choose independently. What is the expected number of minutes until the
two bugs are on the same vertex?"
Choices (in order, `\dfrac`): A 14/3, B 28/3, C 56/3, D 64/3, E 70/3.

Hook pattern: **real-world setup** (one story line, then a question): "Leon set two bugs loose on a four-dimensional
cube. When do they finally meet?" No size claim, no method, rules out no choice.

## Global rules
- **The full question card AND the five `\dfrac` choice chips (with A–E letters) are on screen by question L1 (~5 s),
  i.e. by ~8 s**, even though the choices are read at L7–L8. Highlight each chip as it is read.
- **No figure is to scale**: the tesseract has no lengths, so there is no ruler to read the answer off. Still: no
  timer/clock readout, no "minutes" counter that could pass through 9 or 28/3 before the reveal.
- Never show 28/3, a ✓ on chip B, or "7/6 × 8" before **sol1-solve L6**. Never show **56/6** anywhere (56/3 is a choice).
- Never show 9/2 (or "4.5") before **variant-answer L4**. The variant / try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro … try1) show no "marks", no difference string, no 1/8, 3/4, 4/3, 7/6.
- Shown == said: the numbers listed per line are the NEW numbers for that line; every spoken result stays on screen ≥ 2 s.
- KaTeX ≥ 48 px (rows ~56 px), `\dfrac` for fractions, never `\tfrac`. One idea per row; longest row ends before x ≈ 1880.
  Never chain false equations: write each step as its own row.
- Answer reveals (sol1-solve L6, variant-answer L4): soft chime at the END of the line. Trap cards in error red `#ef4343`,
  correct answer in success `#21c45d`. Bug 1 = primary green `#0cc281`, bug 2 = secondary violet `#7b61ff` everywhere.
- "Marks" = places where the two strings differ: draw them as amber/orange highlighted digit tiles (e.g. `#f59e0b`) so
  they don't clash with the bug colours or the red traps.

## Shared visual 1: the tesseract (pre-pause + thumb)
Projection: vertex `abcd` → O + a·u1 + b·u2 + c·u3 + d·u4 with O = (440, 600), u1 = (260, 0), u2 = (0, −260),
u3 = (120, −90), u4 = (600, 140) (first digit = u1). This gives two oblique cubes (last digit 0 left, 1 right) joined by
8 diagonal edges; 32 edges, min vertex gap 150 px, min vertex-to-edge gap 56 px (checked). Scale/translate as a whole
to fit beside the question card (e.g. ×0.7 on the left half). Bug 1 at 0000 = O = (440, 600); bug 2 at 1100 = (700, 340).
Label only those two vertices with their strings (`0000`, `1100`) in ≥ 48 px chips; small dots for the other 14.
Bugs: simple round ladybird-style glyphs in their colours. Intro: both bugs hop one random edge each (seeded, a fixed
2–3-hop loop) — they must never land on the same vertex on screen.

## Shared visual 2: the difference strip
Two 4-tile rows (bug 1's string green, bug 2's violet), stacked, and below them a "marks" row: an amber tile under each
place where they differ. A counter pill "marks: 2" (only from sol1-marks L2 on). Reuse at y ≈ 140 in solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: tesseract big, center, both bugs on it (0000 and 1100 labelled). Name tag "Leon" small near the top-left (a
pill), no person drawing needed. On "When do they finally meet?" a "?" pops between the bugs. Numbers: none beyond the strings.

### question, 8 lines
On L1 ("Hi, I'm Vantee.") the tesseract shrinks left (≈ x 80–900) and the full prompt card + the choice-chip row appear on
the right (all up by ~5 s). Card header "AMC 10-style".
- L2: highlight "16 strings of four digits, each 0 or 1". Numbers: 4, 16, 0, 1.
- L3: highlight "differ in exactly one digit"; on the tesseract flash the edge 0000–1000 with the two strings `0000`,
  `1000` and the changed digit circled. Numbers: 1 (the strings).
- L4: highlight "0000" and "1100"; pulse the two bugs. Numbers: 0000, 1100.
- L5: highlight "each of its 4 edges with equal chance … independently"; the 4 edges at 0000 glow green, the 4 at 1100
  glow violet. Numbers: 4.
- L6: highlight the question sentence. L7: chips A, B, C pulse as read. L8: chips D, E.

### asked, 1 line
Small "Asked:" pill: "expected number = the average wait over many, many runs". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` over the card + chips, calm.

### sol1-marks (chapter "Solution 1: follow the difference"), 5 lines
- L1: the two bugs' strings lift off the tesseract into the difference strip (green row `0000`, violet row `1100`). No new numbers.
- L2: amber marks appear under places 1 and 2; pill "marks: 2". Numbers: 0000, 1100, 2.
- L3: tag "meet ⇔ marks: 0". Numbers: 0.
- L4: a 4×4 grid of picks on the right: rows = bug 1's place (1–4, green), columns = bug 2's place (1–4, violet), header
  `4 × 4 = 16 pairs` (its "where from"). Numbers: 16.
- L5: the 4 diagonal cells (same place) tint grey, tag "no change"; then an off-diagonal example on the strip: flipping
  places 1 and 3 toggles two marks. Tag "count stays even". No new numbers.

### sol1-moves, 5 lines (colour the 16-cell grid as it is counted; the strip shows 2 marks in places 1, 2)
- L1: cells (1,2) and (2,1) turn green. L2: tag "2/16 = 1/8 → meet". Numbers: 2, 16, 1/8.
- L3: cells (3,4) and (4,3) turn blue, tag "1/8 → 4 marks" (the grey diagonal cells (3,3), (4,4) stay grey: same place
  = no change). Numbers: 2, 1/8, 4.
- L4: all other 12 cells (grey diagonal + mixed) outline amber, tag "12/16 = 3/4 → stay at 2". Numbers: 2, 3/4.
- L5: strip switches to `0000` / `1111` (4 marks); grid recolours: 12 off-diagonal cells "→ 2 marks, 3/4", 4 diagonal "stay, 1/4".
  Then a small state diagram to keep: two circles "2" and "4" with arrows 2→0 (1/8), 2→4 (1/8), 2↺ (3/4), 4→2 (3/4), 4↺ (1/4).
  Numbers: 4, 2, 3/4, 1/4. (Different look from the token-ends-at-five number line: use circles, not a line.)

### sol1-solve, 6 lines (state diagram small at top-left; equation rows on the right; E₂, E₄ written "E_2", "E_4")
- L1: row `E_2 = 1 + \dfrac34 E_2 + \dfrac18 E_4` builds term by term; the "1" glows with tag "the minute that passed". Numbers: 1.
- L2: second row `E_4 = 1 + \dfrac14 E_4 + \dfrac34 E_2`; each chance term links to its arrow in the diagram. Numbers: chances already said.
- L3: under row 2: `\dfrac34 E_4 = 1 + \dfrac34 E_2`, then (own row) `E_4 = E_2 + \dfrac43`. Numbers: 4/3.
- L4: substitute: `\dfrac14 E_2 = 1 + \dfrac18\left(E_2 + \dfrac43\right)`, then (own row) `\dfrac18 E_2 = \dfrac76`. Numbers: 1/8, 7/6.
- L5: lead-in only — the row `E_2 = \dfrac76 × 8` may appear but NOT its result. No 28/3 yet.
- L6: `= \dfrac{28}{3}` lands, chip B turns green with ✓ (strong motion beat, chime at line end). Numbers: 28/3.

### sol2 (chapter "Solution 2: count the waits"), 6 lines
A timeline strip ("tries") left to right.
- L1: at "2 marks": pill "change: 1/8 + 1/8 = 1/4 per minute". Numbers: 1/4.
- L2: row "chance 1/4 each minute → 4 minutes on average" (a 4-minute block on the timeline). Numbers: 1/4, 4.
- L3: a coin icon: heads "meet", tails "→ 4 marks"; rows "on average: 2 tries", "1 detour". Numbers: 4, 2, 1.
- L4: two 4-minute blocks = "8 minutes", plus a small detour block "back from 4 marks: chance 3/4 → 4/3 minutes". Numbers: 8, 4, 4/3.
- L5: row `8 + \dfrac43 = \dfrac{28}{3}` (green). Numbers: 8, 4/3, 28/3.
- L6: pill "When to use it: the chase keeps coming back to one state". No numbers.

### traps (chapter "Common traps"), 6 lines — one red card per wrong choice, voiced card bright, others dimmed
- L1 (C, 56/3): card "only one bug moves" with the violet bug frozen. Numbers: 56/3.
- L2: show one minute of the two-bug chase on the strip as two single flips in a row (flip by bug 1, then flip by bug 2)
  — "= one bug taking 2 steps". Numbers: 2.
- L3: row `2 × \dfrac{28}{3} = \dfrac{56}{3}` ("one bug alone: twice as long"). Numbers: 2, 28/3 (56/3 already up).
- L4 (A, 14/3): card "meet chance 1/4?". Numbers: 14/3, 1/4.
- L5: row `\dfrac24 × \dfrac24 = \dfrac14`, then the grid's 2×2 marked block: the 2 grey diagonal cells (both bugs on
  the SAME marked place) get a red "no change!" tag. Numbers: 2/4, 1/4.
- L6 (D, E): chips 64/3 and 70/3 placed on a number line to the right of 56/3 ("one-bug wait"), tag "too long". Numbers: none new
  (the chips are already on screen).

### variant (chapter "Your turn: an ordinary cube"), 2 lines
Ordinary cube (oblique, NOT the tesseract art), bugs at `000` (green) and `110` (violet). L1: labels. L2: the 3 edges at
each bug glow; "Expected wait?". Numbers: 000, 110, 3. No choices, no hints.

### try2 (pause, hold 5) — PauseCard over the variant card, `<Countdown seconds={5}>`.

### variant-answer, 4 lines
- L1: 3×3 grid "3 × 3 = 9 pairs"; cells (1,2), (2,1) green. Numbers: 9.
- L2: strip `000`/`110` with 1 unmarked place; tag "marks can't climb to 4". Numbers: 4.
- L3: row "chance 2/9 each minute → average wait" (no result). Numbers: 2/9.
- L4: `\dfrac92` minutes, green badge, chime at line end. Numbers: 9/2.

### recap (chapter "Recap", hold 2), 2 lines
- L1: card "Two random walkers? Follow their difference. One equation per state." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy bug hunting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Hyperspace Tag?"**. Figure: the tesseract (same projection), big, the green
bug at 0000 and the violet bug at 1100 with their string chips. Never 28/3, no choice row, no marks.

## Title / thumb-hook pairs (picked #1)
1. "Bugs on a 4D Cube: When Do They Meet? | AMC 10 Probability" (58) / "Hyperspace Tag?"  ← picked
2. "Two Bugs, One Tesseract: Meeting Time? | AMC 10 Probability" (60) / "Who Catches Whom?"
3. "Random Bugs on a Tesseract: Average Wait? | AMC 10 Probability" (63, too long) / "Chase in 4D"
4. "Chase on a 4D Cube: Expected Minutes? | AMC 10 Probability" (59) / "Bugs in Hyperspace"
5. "0000 vs 1100: When Do the Bugs Meet? | AMC 10 Probability" (57) / "Tag in 4D?"
#1 beat #4: "4D cube" + "meet" are the words a parent/kid would search, and the question reads plainly in ~37 chars.
Query test: "AMC 10 random walk expected value", "4D cube bugs meet", "hypercube random walk" → title has 4D Cube / Meet /
Probability, description lines 1–3 have "random walk", "expected value", "4-dimensional cube (tesseract)".
