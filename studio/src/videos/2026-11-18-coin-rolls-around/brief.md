# Build brief: 2026-11-18-coin-rolls-around

Question `amc_practice_amc8_geometry_template:c1-725`. Answer **1200** (choice C, correct_index 2). Variant (five coins) answer **1680**.
`narration.json` (51 lines) and `verify.py` are the contract: do not change maths or meaning; list any reworded line.
Hook pattern: surprise. Line numbers are 0-indexed within each scene (L0 = first line).

Choices (letters fixed): A 720°, B 1080°, C 1200°, D 1440°, E 1800°. The bank has no SVG figure; draw it from the coordinates below.

## Figure (maths coordinates in cm, y up; convert to screen with y flipped)
- Fixed coins (radius 1): L = (−2, 0), M = (0, 0), Rt = (2, 0). Grey-ish fill (e.g. `#d9dde3`, outline `#333` 3 px), each touching the next
  at (−1, 0) and (1, 0). Optional tiny "1 cm" radius label on M only where the script mentions it (question L0).
- Rolling coin (radius 1): primary `#0cc281` tint fill, darker outline. Its center P lies on the **center path**: the outer boundary of
  the three radius-2 circles around L, M, Rt. That path is 4 arcs (the top arc over M is split at the start point):
  in TRAVEL ORDER (clockwise), starting at (0, 2) on top of M:
  1. over M: (0, 2) → S2 = (1, √3) ≈ (1, 1.732) (angle 90° → 60° about M);
  2. around Rt: S2 → through (4, 0) → S4 = (1, −√3) — 240° (angles 120° → −120° about Rt, going clockwise);
  3. under M: S4 → S3 = (−1, −√3) — 60° (angles −60° → −120° about M);
  4. around L: S3 → through (−4, 0) → S1 = (−1, √3) — 240° (angles −60° → −180° → −300° = 60° about L, going clockwise);
  5. over M: S1 → back to (0, 2) (angle 120° → 90° about M). Steps 1 + 5 together are the 60° top arc over M.
  Start / end position: P = (0, 2) (on top of M). Direction of travel: **clockwise** (start on top, move right, around the right end, under, around the left end, back over the top).
- Switch points S1…S4: there the rolling coin touches two fixed coins; P and the two fixed centers form an **equilateral triangle, side 2**
  (e.g. L, M, S1). The center path has a corner there (an inward kink) — that's fine and true.
- **Arrow on the rolling coin** (purple `#7b61ff`, from its center to its rim): orientation φ = 2 × (angle swept so far), turning clockwise
  (the same way the coin travels). At start it points straight up. verify.py checks the doubling (turn = center path / radius).
  Never tween P in a straight line: always move P along the arcs (parameterize by sweep angle) and derive φ from it.
- Suggested scale ~120 px/cm: path spans x −4…4 (960 px) and y −2…2 (+1 coin radius). Center the row around (960, 430) on screen,
  leave the right panel free for equation rows when needed (or shrink to ~95 px/cm and shift left when a right panel is up).
- Warm-up figure (one coin): fixed coin at origin, rolling coin center on the radius-2 circle, start (0, 2), clockwise, same arrow rule.

## Global rules
- Never show 1200 (or a degree counter passing 1080/1200/1440) before `sweep` L6. No running "turned so far" readout that sweeps through choice values
  (a counter of SWEEP up to 600 is fine in `sweep`, but stop it at the per-coin values said: 240, 480, 540, 600 — 540 is not a choice, OK).
- Never show 1680 or 840 before `variant-answer`. Never show 1440 in the variant scenes before variant-answer (it isn't the answer; just avoid stray numbers).
- Stage above y ≈ 860; maths ≥ 48 px; `\dfrac` for fractions; degree sign `^\circ`.
- Traps: red `#ef4343` border + ✗ on trap cards; the correct answer chip success `#21c45d`.

## intro (1 line) — figure on screen from frame 0
- L0: one fixed coin + rolling coin on top with the purple arrow up. During the line, roll it once all the way around (clockwise, along
  the radius-2 circle) so the arrow visibly spins twice; a small counter "turns: 1 … 2" ticking at sweep 180° and 360°.
  Big text: "same size → spins TWICE". (720 is NOT shown here; it's said in warmup L3.)

## question (4 lines) — poster fallback ~1 s into L2 (full prompt + figure + choices)
- L0: the three-coin row appears (Figure), "radius 1 cm" label; prompt card text (plain bank prompt). Mark "held still".
- L1: rolling coin appears at (0, 2); dashed faint center path drawn once around (no arrow spin, no numbers). Mark "without slipping".
- L2: Mark "how many degrees … turn?"; Choices row A–E: 720°, 1080°, 1200°, 1440°, 1800°.
- L3: name line; keep the question on screen.

## asked (2 lines)
- L0: chips "all 4 coins: radius 1" and "no slipping".
- L1: goal chip "total turn = ? °" and a "back to start" marker on (0, 2).

## try1 (pause, hold 5): PauseCard (`seconds={5}`), prompt + figure + choices visible.

## warmup — Solution 1: sweep and double (6 lines)
- L0: one fixed coin; rolling coin on top, purple arrow.
- L1: arrow up at start; roll the coin half way (sweep 0 → 180°, clockwise via the right side) to the bottom (0, −2).
- L2: on arrival the arrow points straight up again; a faint ghost of the start coin with its arrow; label "1 full turn" and "½ trip".
  (Check: φ = 360° at sweep 180°.)
- L3: continue the second half back to the top; label "2 turns = 720°".
- L4: two chips side by side: "rolling along the edge → +1° per 1°" and "carried around → +1° per 1°".
- L5: rule card (strong motion beat): **turn = 2 × sweep** (same-size coins). Keep a compact copy top-right for `row`/`sweep`.

## row (4 lines) — three-coin Figure
- L0: rolling coin touching Rt (say at angle 30° about Rt); draw the segment Rt→P with label `1 + 1 = 2`.
- L1: draw the radius-2 dashed arcs (full faint circles first, then keep only the outer-boundary arcs in primary color).
- L2: highlight S1 with the equilateral triangle L-M-S1 (purple outline), side labels "2" on all three sides; dot the other switch points S2, S3, S4.
- L3: rolling coin sitting at S1 touching L and M; small tag "switch: no turning".

## sweep (7 lines) — equation rows on a right panel (shrink figure if needed)
- L0: at L, show triangles L-M-S1 and L-M-S3 with the 60° angle marked at L in each (above and below the row line).
- L1: shade the 240° arc of the path around L; row `360^\circ - 120^\circ = 240^\circ`.
- L2: shade the arc around Rt; row `240^\circ` for the right coin (with triangles Rt-M-S2 / Rt-M-S4 faint).
- L3: at M: the two triangles L-M-S1 and Rt-M-S2 with 60° marked at M each; the gap between them marked; row `180^\circ - 120^\circ = 60^\circ`.
- L4: the 60° arc under M (S3 → S4) shaded; label `60^\circ`.
- L5: row `240^\circ + 240^\circ + 60^\circ + 60^\circ = 600^\circ` (sweep).
- L6: row `2 \times 600^\circ = 1200^\circ`; answer chip "C 1200°" (success color, chime at line END). During this line, run the rolling coin once around the
  full path with the arrow (φ = 2 × sweep) — strong motion beat. A ghost "turns: 3⅓" is OK only at the end.

## center — Solution 2: follow the center (9 lines)
- L0: highlight the center point P with a trailing trace.
- L1: inset: coin rolling on a flat road; a ruler under the center: one turn ↔ `2\pi` cm (radius 1 → circumference `2\pi \times 1`).
- L2: switch to the one-coin warm-up figure.
- L3: rows: radius 2 → `2\pi \times 2 = 4\pi`; `4\pi \div 2\pi = 2` turns; check mark "matches 720°".
- L4: back to the row figure; path arcs highlighted, label "600° of radius-2 arcs".
- L5: rows `\dfrac{600}{360} = \dfrac{5}{3}`, `\dfrac{5}{3} \times 4\pi = \dfrac{20\pi}{3}`.
- L6: row `\dfrac{20\pi}{3} \div 2\pi = \dfrac{10}{3}` turns `= 3\tfrac{1}{3}` (use `3\dfrac{1}{3}` at ≥ 48 px).
- L7: row `\dfrac{10}{3} \times 360^\circ = 1200^\circ` + "same answer" check.
- L8: small sketch: a coin rolling around a box (rectangle) with straight path parts and rounded corners. No numbers.

## traps (8 lines) — one red-bordered card per wrong choice, each with a mini figure
- L0: A 720°: the row drawn as one big blob → "like one coin: 2 × 360°". Numbers: 720, 2.
- L1: B 1080°: the row path with the 60° arc under M missing (dashed red gap).
- L2: B rows: `240^\circ + 240^\circ + 60^\circ = 540^\circ`, `2 \times 540^\circ = 1080^\circ`.
- L3: D 1440°: the middle arcs labelled 120° in red (the true value is 60°; just the red card, no strike-through).
- L4: D rows: `240^\circ + 240^\circ + 120^\circ + 120^\circ = 720^\circ`, `2 \times 720^\circ = 1440^\circ`.
- L5: E 1800°: the two chips from warmup L4 with values: "rolling: 600°", "carried around: 600°".
- L6: a third red chip "carried around: 600°" (the duplicate, red ✗); row `600^\circ + 600^\circ + 600^\circ = 1800^\circ`.
- L7: habit card: "1. find the center's sweep  2. same-size coins: turn = 2 × sweep".

## variant — Your turn: five coins (1 line)
- L0: five coins in a row, centers (−4, 0), (−2, 0), (0, 0), (2, 0), (4, 0); rolling coin on top of the middle one; "? °".
## try2 (pause, hold 5): PauseCard (`seconds={5}`) with the five-coin figure.

## variant-answer (4 lines)
- L0: end-coin arcs shaded, labels 240° each; row `240^\circ + 240^\circ = 480^\circ`.
- L1: the three middle coins: 60° above and 60° below each (six small arcs); row `6 \times 60^\circ = 360^\circ`.
- L2: row `480^\circ + 360^\circ = 840^\circ` (sweep).
- L3: row `2 \times 840^\circ = 1680^\circ`; answer chip (chime at line end).

## recap (3 lines)
- L0: rule card "turn = 2 × sweep" (around coins of the SAME size), with the small three-coin figure.
- L1: three steps: "sweep at each coin → add → double".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep rolling!" />`.

## Numbers that must be on screen per line (shown == said)
- intro L0: 1 turn / 2 turns marker (said "twice").
- question L0: 1 cm, three coins. L2: the five choices.
- asked L0: 4 coins. 
- warmup L2: 1 full turn, ½. L3: 2 turns, 720°. L4: +1°, +1°. L5: 2 × sweep.
- row L0: 1 + 1 = 2. L1: radius 2. L2: side 2 (×3).
- sweep L0: 60° (×2). L1: 360° − 120° = 240°. L2: 240°. L3: 60°, 60°, 180° − 120° = 60°. L4: 60°. L5: 240 + 240 + 60 + 60 = 600°. L6: 2 × 600° = 1200°, C.
- center L1: 2π. L3: 2, 4π, 2 turns. L4: 600°, radius 2. L5: 600/360, 5/3, 4π, 20π/3. L6: 2π, 10/3, 3⅓. L7: 10/3, 360°, 1200°.
- traps L0: 720, 2 turns. L1: 1080, 60°. L2: 240, 240, 60, 540, 1080. L3: 1440, 120°. L4: 120 (top + below), 720, 1440. L5: 1800, 600, 600. L6: 1800.
- variant L0: five coins. variant-answer L0: 240 ×2, 480. L1: 3 coins, 60, 60, 6 × 60 = 360. L2: 480 + 360 = 840. L3: 1680.
- recap L0: "twice" (2 ×).

## Spoken-form notes
- "pi" lines: if --check hears "pie", that normalizes fine; if not, keep "pi" and list it.
- No strike-throughs anywhere. Trap cards get a red border + ✗; their rows stay true as "what you'd get".
- `caption_digits: true` is set (captions show digits) plus three `captions` overrides; keep them if you reword those lines.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px): **"How many turns?"**. Figure big: the three-coin row, the
rolling coin on top with the purple arrow, a dashed primary-color center path around the row with a curved arrowhead, and a "?" next
to the rolling coin. Never 1200 / 3⅓ / 600°, no choice row, no captions.

## meta.json (step 7)
- title: `AMC 8 Practice: Coin Rolling Around Three Coins — How Many Degrees?`
- description line 1: `AMC 8 practice problem on a coin rolling around a row of coins, solved by tracking the path of its center. (Level 5 of 5)`
- then: `Three coins sit in a row, and a fourth coin of the same size rolls all the way around them. How many degrees does it turn? Vantee starts with a surprise about rolling around just one coin, then finds the angle the center sweeps at each coin, and checks it a second way by measuring how far the center travels. You'll see the traps behind every wrong choice, and get a five-coin row to try yourself.`
  + blank line + chapter lines from tts.py + `\n\nSound effects: Freesound (CC0).`
- pinned_comment: `Three coins of radius 1 cm sit in a row, touching. A fourth coin of the same size rolls all the way around the outside without slipping. Through how many degrees does it turn? Comment your answer before you watch the solution!`
- created 2026-11-18, question_id `amc_practice_amc8_geometry_template:c1-725`, posts [].
