# Build brief: 2026-12-14-six-in-front

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-731` (difficulty 5). Answer **11** (choice C,
index 2). Variant (digit 4 in front of a two-digit N, 400 + N a multiple of N) answer **7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals = digit tiles, a "two piles" split, a factor-pair list, a 4×3 divisor grid,
trap cards. Nothing is drawn to scale (no lengths or areas), so the off-scale rule has nothing to check.

**Near-twin: keep visuals different** from `2026-11-18-reversed-product` (palindrome products; it uses digit-column
multiplication) and `2026-11-30-write-it-three-times` (same place-value-split idea: write n three times, divisible by n²).
Don't reuse their layouts: here the signature visual is the **two piles** (600 | N) and the **factor-pair ladder**.

Bank prompt (verbatim on the question card): "Writing the digit \(6\) in front of a two-digit number \(N\) makes a
three-digit number. For how many two-digit numbers \(N\) is that three-digit number a multiple of \(N\)?"
Choices (A–E, in this order): 9, 10, 11, 12, 13.

Hook pattern: **surprise claim**: "Farah writes a six before twenty-five. Six twenty-five is exactly twenty-five times
twenty-five!" One true example; no count, no method named, no choice ruled out.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L2–L4; card fades in at question L1).
- Never show 11, a ✓ on the C chip, "11 numbers", or a final count before sol1-pairs L9 ("eleven!"). Circles in
  sol1-pairs L7 appear one by one but **no running counter**.
- Before the pause (intro, question, asked, try1): never show "600", "divides 600", divisor lists, or "two piles".
  Only 6, 25, 625, 25 × 25, N, 10, 99 and the choices.
- Never show the variant's answer 7, its divisor list or "400" before variant-answer. variant/try2 show only the
  variant question (tiles `4 | N`), no choices.
- Shown == said: numbers on screen per line = numbers spoken on that line (plus what was already there).
- Never write chained equations (`600 = 24 × 25 = …`); one equation per row. Use `÷` and `×`; `\dfrac` if any
  fraction (never `\tfrac`). Math ≥ 48 px, KaTeX rows ≥ 56 px.
- Variable N: italic, secondary `#7b61ff` everywhere. The front digit tile (6 / 4) in primary `#0cc281`.
- Answer reveals (sol1-pairs L9, variant-answer L5): chime at the END of the lead-in line / on the answer line, the one
  strong motion beat. Trap cards error red `#ef4343`; correct count success `#21c45d`.
- TTS: "Six twenty-five" (intro) must be read as the number 625; if `--check` hears "six, twenty-five" as two numbers
  that's fine, the caption shows 625. Never start a line with bare "N" (none do).

## Shared visual: digit tiles
Big tiles: `[6] [N N]` → the 6 tile in green, a wide purple N tile (two-digit slot). Example form `[6][2][5]`.
Reuse small (scale 0.55, top-left, y ≈ 110) through solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: tiles `[2][5]` center; on "writes a six before" a green `[6]` tile slides in from the left → `625`.
On "exactly twenty-five times twenty-five": row `625 = 25 × 25` below it, gentle pop. Numbers: 6, 25, 625.

### question, 4 lines
L1 "Hi, I'm Vantee.": tiles move up (y ≈ 180, scale 0.7), prompt card fades in under them.
L2: highlight "the digit 6 in front of a two-digit number N"; tiles morph to `[6][N]`.
L3: highlight "multiple of N" and "how many".
L4: A–E chips slide in as each is said: 9, 10, 11, 12, 13 (by ~8 s from the start).

### asked, 2 lines
Right panel "What we know".
L1: row "multiple of N → N goes in evenly, nothing left over".
L2: row "25 works ✓ (625 = 25 × 25)" and a range bar "N: 10 … 99". Numbers: 25, 10, 99.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + choice row visible.

### sol1-split (chapter "Solution 1: split off the hundreds"), 6 lines
L1: `[6][2][5]` splits: row `625 = 600 + 25`; the 6 tile turns into a "600" block. Numbers 6, 600, 25.
L2: two pile boxes side by side: left "600" (green), right "N" (purple), a `+` between.
L3: right pile gets a ✓ and `N ÷ N = 1`.
L4: left pile gets a "?" and the caption row "N goes into 600?" with the whole sum bracketed underneath.
L5: piles with numbers: `600 ÷ 25 = 24` under the left, `25 ÷ 25 = 1` under the right, then `24 + 1 = 25`.
    (Two rows, no chain.) Numbers: 25, 600, 24.
L6: piles swap to 600 | 11: `611 ÷ 11` → remainder **6** (red), then `600 ÷ 11` → remainder **6** (red). Same red 6
    glows in both. Numbers: 11, 611, 6, 600.

### sol1-pairs, 9 lines
A factor-pair ladder, two columns `a × b`, 12 rows, left column small numbers, built row by row as spoken (rows
appear 3 per line on L2–L5). Keep it compact (row height ~52 px, two blocks of 6 rows side by side if needed).
L1: header "two-digit divisors of 600" and the empty ladder header `a × b = 600`.
L2: `1 × 600`, `2 × 300`, `3 × 200`. L3: `4 × 150`, `5 × 120`, `6 × 100`. L4: `8 × 75`, `10 × 60`, `12 × 50`.
L5: `15 × 40`, `20 × 30`, `24 × 25`.
L6: ghost chips "7", "11" pop in red with "remainder" then fade; a dashed line under `24 × 25` labelled "pairs flip".
L7: circle (green ring) each two-digit number as it is spoken, in this order: 75, 10, 60, 12, 50, 15, 40, 20, 30, 24, 25.
    No counter. 100 stays uncircled (three digits).
L8: (lead-in "Count the circles…") the circles pulse once. Nothing new.
L9: big "11" in success green; C chip ✓. Chime.

### sol2 (chapter "Solution 2: build from primes"), 8 lines
L1: "600" block. L2: factor row `600 = 2 × 2 × 2 × 3 × 5 × 5` (2s purple, 3 orange-ish, 5s green; not a chain).
L3: three bins: "twos: 0–3", "three: maybe", "fives: 0–2" (spoken: twos / three / fives; show no extra numbers
    beyond 2, 3, 5).
L4: grid with headers across 1, 2, 4, 8 and down 1, 5, 25; cells empty.
L5: fill the 12 cells (1 2 4 8 / 5 10 20 40 / 25 50 100 200), ring 10, 20, 40, 25, 50 as spoken, then "5" tally.
L6: a second grid ("× 3") slides in, cells 3 6 12 24 / 15 30 60 120 / 75 150 300 600; ring 15, 75, 30, 12, 60, 24.
L7: `5 + 6 = 11` (green). L8: card "Pick it when: lots of factors, pair hunting is slow".

### traps (chapter "Common traps"), 6 lines
Four red trap cards, one per wrong choice, each with its chip.
L1–L2 (B: 10): mini-ladder showing only pairs where both are two-digit (10×60 … 24×25); then `8 × 75` row drops in with
   75 flashing ("partner just 8"). Numbers: 10, 75, 8, 600.
L3–L4 (A: 9): the 11-number strip with both ends 10 and 75 greyed; then rows `610 = 61 × 10` and `675 = 9 × 75` turn
   them green again.
L5 (D: 12): a "100" chip tries to join the strip, stamped "3 digits" in red. Numbers: 12, 100, 600, 3.
L6 (E: 13): "100" and "8" chips both rejected ("8: one digit"). Numbers: 13, 100, 8.

### variant (chapter "Your turn: a four in front"), 2 lines
Tiles `[4][N]` (green 4). Card: "Write the digit 4 in front of a two-digit number N. For how many two-digit N is the
new number a multiple of N?" No choices.

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "A four in front: the answer"), 5 lines
L1: `400 + N` → two piles 400 | N, ✓ on N. Numbers 4, 400.
L2: pairs ladder `5 × 80`, `8 × 50`, `10 × 40`, `16 × 25`, `20 × 20`.
L3: 80 gets a ring with a highlight; `20 × 20` shows one ring on the first 20 only ("counts once").
L4: ring as spoken: 80, 50, 10, 40, 16, 25, 20.
L5: big "7" in green. Chime.

### recap (chapter "Recap"), 3 lines
L1: one rule card: "N divides 600 + N exactly when N divides 600" (both piles icon).
L2: second row: "count divisors in range · check both ends" (10 and 75 tiles at the ends of a strip).
L3: `<SignOff start={at(scene, 2, 0.1)} text="Pick a digit, go hunting for divisors!" />` — sign-off line spoken:
    "Pick any digit, stick it in front, and go hunting for divisors!"

## Title / thumbnail (5 pairs)
1. "Put a 6 in Front: Still a Multiple? | AMC 8 Number Theory" + thumb "Which N Survive?" ← **picked**
2. "6 Before a Two-Digit N: Multiple of N? | AMC 8 Number Theory" + "625 = 25 × 25!"
3. "625 = 25 × 25. Which Others Work? | AMC 8 Number Theory" + "Add a 6?"
4. "Write 6 Before N: Does N Still Divide It? | AMC 8 Divisors" + "How Many Work?"
5. "6 in Front of N: Still a Multiple of N?" (61 chars, too long)
Picked 1 over 2: shorter (57), the hook reads alone in ~35 chars, and "Which N Survive?" shares no word with it.
Thumb (SKILL §7): chip "AMC 8 Practice", hook "Which N Survive?" (96 px), figure = big tiles `[6][N]` with a
`÷ N ?` chip; no 600, no answer, no choices.
