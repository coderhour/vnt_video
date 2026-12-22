# Brief: 2026-12-22-squares-over-threes

Question `amc_practice_amc10_algebra_template:c2-023` (AMC 10, level 4): S = Σ n²/3ⁿ = 1/3 + 4/9 + 9/27 + … ;
choices (A) 3/4 (B) 1 (C) 3/2 (D) 2 (E) 3. Answer **C, 3/2** (bank correct_index 2, verified in `verify.py`).
Hook: trap-first (as assigned). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"` on the last recap line).
59 narration lines. App-first (`"mp4": "pending"`).

Names on screen (keep fixed colours all video): **G** = 1/3 + 1/9 + 1/27 + … (warm-up, grey/teal `#0cc281`),
**T** = Σ n/3ⁿ = 1/3 + 2/9 + 3/27 + … (purple `#7b61ff`), **S** = Σ n²/3ⁿ (the question, dark `#333`).
Write fractions with `\dfrac` (≥ 48 px). Write "(2/3)S" as `\dfrac{2}{3}S`.

## Global rules
- Never show **3/2** as a value of S (or a running total reaching 1.5) before s1-finish line 2 ("…so S is three over two").
  The choice row may show it as choice C only.
- Never show T = 3/4 before s1-t line 2. The hook's "3/4" is shown only as the struck-out trap chip (A) and in the choice row.
- The running-total bar/readout (s1-check) only appears AFTER the reveal; it must never be shown passing a choice value as an answer earlier.
- Never use the coincidence 2T = S (true only for ratio 1/3); don't put "2T = 3/2 = S" in one row.
- Every line's fractions must be on screen while spoken (captions map in narration.json already gives digit forms).

## Scenes
**intro** (L0–1): from frame 0 big centred `S = 1/3 + 4/9 + 9/27 + 16/81 + ⋯ = ?` Line 0: red chip "3/4?" pops beside it with a red strike-through at "It's wrong".
Line 1: a ghost second row fades in under it, `1/3 + 2/9 + 3/27 + 4/81 + ⋯` (T, purple) with a small "= 3/4" in purple; the tops 1,2,3,4 vs 1,4,9,16
pulse to show "almost the same". (This is T's value said in the hook, allowed; it is not the answer.)

**question** (L0–4): question card: "What is the value of the infinite sum" + `\sum_{n=1}^\infty n²/3ⁿ = 1/3 + 4/9 + 9/27 + ⋯`, full by ~8 s
(L1). L2: highlight the three terms in turn. L3: highlight the general term n²/3ⁿ. L4: choice row (A) 3/4 (B) 1 (C) 3/2 (D) 2 (E) 3 (neutral colours).

**asked** (L0–1): term strip of 4 fractions 1/3, 4/9, 9/27, 16/81. L0: tops glow green with small labels 1², 2², 3², 4².
L1: bottoms glow purple with labels 3¹, 3², 3³, 3⁴; small note "bottoms grow ×3 each step".

**try1** (pause, hold 5): question still visible, `<Countdown seconds={5}>`.

**s1-warm** (chapter "Shift and subtract"; L0–3): two aligned rows in a column layout (each fraction in a fixed column slot, x-slots ~ 420, 640, 860, 1080, 1300 for terms 1–5 + "⋯"):
- row 1 `G   = 1/3 + 1/9 + 1/27 + 1/81 + ⋯` (L0, then the "G =" label at L1)
- L1: row 2 `G/3 =       1/9 + 1/27 + 1/81 + ⋯` slides in from the left by ONE column slot (animate the slide right; equal bottoms end up stacked).
- L2: draw a subtraction bar; matching columns cancel (strike both, fade), result row `G − G/3 = 1/3`.
- L3: row `(2/3)G = 1/3 ⇒ G = 1/2` with a green box on G = 1/2. Keep the G = 1/2 chip in a top-right "facts" panel for the rest of sol 1.

**s1-shift** (L0–4): same slot layout.
- L0: `S = 1/3 + 4/9 + 9/27 + 16/81 + ⋯`; then `S/3 = 1/9 + 4/27 + 9/81 + ⋯` appears.
- L1: S/3 row slides right one slot; 4/9 over 1/9 and 9/27 over 4/27 highlighted as pairs (colour pairs).
- L2: subtract bar; under columns 2 and 3 show `4−1 = 3`, `9−4 = 5` as the tops of the result.
- L3: column 4 `16−9 = 7`; tops 1, 3, 5, 7 turn orange with label "odd numbers!".
- L4: result row `(2/3)S = 1/3 + 3/9 + 5/27 + 7/81 + ⋯`.

**s1-split** (L0–3): right panel equation rows.
- L0: `n² − (n−1)² = 2n − 1` small, with "n² → n" note.
- L1: `(2n−1)/3ⁿ = 2n/3ⁿ − 1/3ⁿ`.
- L2: `(2/3)S = 2T − G` (T purple, G teal).
- L3: `T = 1/3 + 2/9 + 3/27 + ⋯` (purple). The (2/3)S = 2T − G row stays on screen into s1-finish.

**s1-t** (L0–3): repeat of the slot layout for T: rows `T = 1/3 + 2/9 + 3/27 + 4/81 + ⋯` and `T/3 = 1/9 + 2/27 + 3/81 + ⋯` slid one slot.
- L1: column differences `2−1 = 1`, `3−2 = 1`, `4−3 = 1`; result row `1/3 + 1/9 + 1/27 + ⋯` and it gets labelled "= G".
- L2: `(2/3)T = G = 1/2 ⇒ T = 3/4`. L3: a purple sticky note "T = 3/4 (not S!)" parked in the facts panel; it becomes the A-trap reminder later.

**s1-finish** (L0–2): `(2/3)S = 2·(3/4) − 1/2` (L0) → `= 3/2 − 1/2 = 1` (L1) → `S = 3/2` in the `Answer` component, choice C chip glows green,
chime at the END of L2 (hold 1.5). This is the first time S = 3/2 appears.

**s1-check** (L0–1): a bar chart of running totals after n = 1…8: 1/3, 7/9, 10/9, 1.31, 1.41, 1.46, 1.48, 1.49 (verify.py prints them;
show decimals on screen, the voice says only "ten ninths" and "one and a half"). Dashed lines at y = 1 and y = 1.5 (labelled 1 and 3/2).
L0: bar 3 highlighted with "10/9 > 1". L1: bars 4–8 grow in one by one, creeping up to the dashed 1.5 line, never touching it.

**s2-rule** (chapter "A staircase picture"; L0–2): L1: `1/9 + 1/27 + 1/81 + ⋯ = (1/3)·G = 1/6` (show "each term ÷ 3" arrows from the G row).
L2: `1/6 = 1.5 × 1/9` then the rule card "a tail = 1.5 × its first term" (keep it pinned top-right for s2). Also show the check `G = 1/2 = 1.5 × 1/3`.

**s2-t** (L0–4): a lower-triangular staircase grid of cells (cell ≈ 150×80 px, origin top-left ≈ (260, 200)); row n (n = 1…5, then "⋮") holds n
cells each reading 1/3ⁿ: row 1 = [1/3]; row 2 = [1/9, 1/9]; row 3 = [1/27 ×3]; row 4 = [1/81 ×4]; row 5 faint/partial. Rows build in on L0–L1 (one row at a time, left-aligned so columns line up).
- L2: highlight column 1 (purple vertical band), then sweep across columns; under each column write "1.5 × top".
- L3: the column tops (diagonal cells 1/3, 1/9, 1/27, 1/81) glow teal = G; row: `T = 1.5 × G = 3/2 × 1/2`.
- L4: `= 3/4` with a green check "matches!".

**s2-s** (L0–5): same staircase, cells now hold odd tops: row n = [1/3ⁿ, 3/3ⁿ, 5/3ⁿ, …, (2n−1)/3ⁿ]
(row 1: 1/3; row 2: 1/9, 3/9; row 3: 1/27, 3/27, 5/27; row 4: 1/81 … 7/81).
- L0: beside it the dot picture `9 = 1 + 3 + 5` (a 3×3 dot square split into L-shaped layers of 1, 3, 5, coloured).
- L1: rows build. L2: columns highlighted; "S = 1.5 × top edge".
- L3: the top edge (diagonal: 1/3, 3/9, 5/27, 7/81) glows orange; row `top edge = 2T − G = 3/2 − 1/2 = 1` (this is the same series as (2/3)S's right side in s1-shift: optional small callback chip).
- L4: `S = 1.5 × 1 = 3/2` (green). L5: two small method cards: "Shift & subtract: fast" / "Staircase: shows why".

**traps** (chapter "Common traps"; L0–5): the choice row on top; each wrong choice gets a red trap card in turn:
- L0–1: A 3/4 card: `Σ n/3ⁿ = T = 3/4` ("lost the square / stopped after round 1").
- L2: B 1 card: `(2/3)S = 1` with the missing "÷ 2/3" step in red.
- L3: D 2 card: `2T + G = 3/2 + 1/2 = 2` with the "+" circled red (should be "−").
- L4: E 3 card: `(2/3)S = 2 ⇒ S = 3`.
- L5: mini version of the running-total chart: dashed lines at 1 and 1.5; total 10/9 marked above A (0.75) and B (1); D (2) and E (3) marked above the 1.5 ceiling, both crossed out.
All sums asserted in verify.py: 2T+G = 2, 1.5×2 = 3, (2/3)S = 1, T = 3/4.

**variant** (chapter "Your turn: a variant"; L0): `S = 1/2 + 4/4 + 9/8 + 16/16 + ⋯ = Σ n²/2ⁿ = ?` (write 4/4 and 16/16 unreduced so the pattern shows).
**try2** (pause, hold 5): Countdown 5, variant visible.
**variant-sol** (L0–2): rows `G = 1/2 + 1/4 + ⋯ = 1`; `T − T/2 = G ⇒ T/2 = 1 ⇒ T = 2`; `S/2 = 2T − G = 2·2 − 1 = 3 ⇒ S = 6` (green answer, chime at line end). Never show 6 before L2.

**recap** (L0–1): one card: "Polynomial on top, powers below: subtract a shifted copy → the power of n drops. Repeat until geometric."
with a mini icon of the shifted rows. L1 = `<SignOff start={at('recap', 1, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's 3/4?"** with "3/4" in red `#ef4343`. Figure: big KaTeX
`1/3 + 4/9 + 9/27 + ⋯ = ?` (dfrac, ~110 px) with the tops 1, 4, 9 in green and the bottoms in purple, a faint
staircase grid (3 rows) behind it. No 3/2 anywhere, no choice row. The hook shares no words with the title
("1/3 + 4/9 + 9/27 + … Forever? | AMC 10 Infinite Series").

## Title choice (5 pairs considered)
1. "1/3 + 4/9 + 9/27 + … Forever? | AMC 10 Infinite Series" / "Think It's 3/4?"  ← chosen
2. "Squares Over Powers of 3, Forever | AMC 10 Series" / "Think It's 3/4?"
3. "Add n² Over 3ⁿ Forever: What Do You Get? | AMC 10 Algebra" / "Not 3/4!"
4. "The Infinite Sum Hiding Odd Numbers | AMC 10 Series" / "n² over 3ⁿ?"
5. "Three-Quarters Is a Trap: n²/3ⁿ | AMC 10 Series" / "Sum It Forever?"
#1 beat #2: the real terms are concrete numbers a viewer recognises instantly, and "Infinite Series" is the search phrase.
