# Build brief: 2026-12-15-heads-tails-heads-wait

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c5-043` (difficulty 5, concept probability).
Answer **34/5** (choice C, index 2). Variant (stop at HHT or HTT) answer **16/3**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene. Coordinates in px on the
1920×1080 frame (y down); stage above y ≈ 860.

near-twin: `2026-12-14-tails-never-lead` (6 flips, tails never ahead: a lead ladder). Different problem (ballot count vs
expected waiting time); keep visuals different: no ladder/lattice, no score bars. Our visuals are a coin STRIP + state boxes + tree.

Bank prompt (verbatim on the question card): "A fair coin is flipped until the last three flips are either heads, tails,
heads or heads, heads, heads. What is the expected number of flips?"
Choices (in this order, lettered A–E): 5, 6, \dfrac{34}{5}, 7, 8. Narration adds the name Joaquin (bank has none); the card stays verbatim.

Hook pattern: **guess-first** (number guess, "Guess the average!"). No size claim, no method, no choice ruled out.

**No figure / no lengths** → no off-scale concern. No bank SVG.

## Global rules
- Full question card AND the 5-choice row on screen by ~8 s (question L1–L4; the choice row slides in on question L4 at the latest,
  ideally the card is up from question L1).
- Never show 34/5 highlighted, a ✓, or "6⅘" before sol1-solve L6. Never show 16/3 or "10/3" before variant-answer L4/L5
  (10/3 first in variant-answer L4, 16/3 only in L5). Variant card + try2 show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) must NOT show "H ? H", "heads, anything, heads", state boxes, or any
  equation: that is the method. The two pattern strips HTH and HHH as plain coins are fine.
- Shown == said: numbers on screen per line = numbers spoken on that line (plus earlier ones still visible).
- Every spoken result stays on screen ≥ 2 s. Math ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` (never `\tfrac`). One idea per row.
  No chained equations (write `F = 17/8 + 11/16·F` and `5/16·F = 17/8` as separate rows).
- Answer reveals (sol1-solve L6, variant-answer L5): chime at the END of the line; the reveal number is its own line.
- Trap cards red `#ef4343`; correct answer green `#21c45d`.
- TTS: "F", "x", "y", "z" are spoken mid-line only (never first word). If `--check` hears "ex"/"why"/"zee" wrongly, reword
  minimally ("box x") and list the change. Sign-off has no hyphen.

## Shared visual: coin tiles
Round coin chips, 96 px: heads = green `#0cc281` disc with white "H", tails = grey `#9aa3ad` disc with white "T".
A "?" coin = dashed outline violet `#7b61ff` with "?" (only from sol1-key on).

State boxes (sol1 on): 4 rounded cards in a 2×2 grid, each showing its last two coins + its variable:
- `T T` → **F** (also labelled "fresh / start"), `T H` → **x**, `H T` → **y**, `H H` → **z**. Variable letters italic violet `#7b61ff`.
Grid at left (x 120–900, y 160–780); equations at right (x 980–1860).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a long horizontal strip of coins being flipped one by one (left to right, ~1 coin / 0.4 s, random-looking but fixed
sequence that does NOT contain HTH or HHH, e.g. T H T T H H T T H T T), centre stage. Above it two "stop" target pills:
`H T H` and `H H H` (coins). A "Guess the average!" pill pops on "Guess". A big "? flips" counter on the right. No choices yet.

### question, 4 lines
Strip shrinks to the top (y ≈ 120). Question card (verbatim prompt) appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "A fair coin is flipped".
- L3: highlight "heads, tails, heads" and "heads, heads, heads"; the two target pills sit beside the card.
- L4: highlight "expected number of flips"; choice row slides in: A 5, B 6, C 34/5, D 7, E 8 (each chip as said).

### asked, 2 lines
Panel "What we know":
- L1: row "Expected = average number of flips over many games".
- L2: row "Either pattern ends the game" with the two pills, and row "Every flip counts, including the last".
  No example strip with a count (it would show an unspoken number). No numbers on this line.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row visible.

### sol1-key (chapter "Solution 1: four boxes"), 2 lines
- L1: the two target pills large, stacked: `H T H` over `H H H`. The middle coins flash and both morph into a violet "?" coin:
  `H ? H` (the "aha" motion beat). Label "heads, anything, heads".
- L2: a strip with an arrow from a heads to the coin two later: "a heads exactly 2 flips after a heads" → STOP. Numbers: 2.

### sol1-boxes, 2 lines
- L1: "Only the last 2 flips matter". The 2×2 grid appears; the `T T` box lights first with tag "= start (no heads behind)". Numbers: 2.
- L2: variables appear in each box as said: F (T T), x (T H), y (H T), z (H H).

### sol1-eqs, 6 lines
For each line, the box being discussed glows; two arrows leave it labelled "H ½" and "T ½". An arrow to a red-free green
"STOP" token means the game ends (contributes 0). Equation rows accumulate at right:
- L1: from `H T`: H → STOP, T → `T T`. Row `y = 1 + \dfrac{1}{2}F`. Numbers: 1, 1/2.
- L2: from `H H`: H → STOP, T → `H T`. Row `z = 1 + \dfrac{1}{2}y`.
- L3: from `T H`: H → `H H`, T → `H T` (arrows only).
- L4: row `x = 1 + \dfrac{1}{2}z + \dfrac{1}{2}y`.
- L5: from `T T`: H → `T H`, T → back to `T T` (loop arrow).
- L6: row `F = 1 + \dfrac{1}{2}F + \dfrac{1}{2}x`.
The "1 +" in each row should pulse once with a tiny "this flip" note on L1 only.

### sol1-solve, 6 lines (grid fades; the four rows stay at top-right, small)
- L1: `z = \dfrac{3}{2} + \dfrac{1}{4}F` (y substituted, show y's row feeding in). Numbers: 3/2, 1/4.
- L2: `x = \dfrac{9}{4} + \dfrac{3}{8}F`.
- L3: `F = \dfrac{17}{8} + \dfrac{11}{16}F`.
- L4: separate row `\dfrac{5}{16}F = \dfrac{17}{8}`.
- L5: row `F = \dfrac{17}{8} \times \dfrac{16}{5}`; also the start = `T T` reminder (box `T T` = start). Do NOT show the result.
- L6: big reveal `F = \dfrac{34}{5}` (green), choice C chip turns green ✓. Chime at end. Hold ≥ 2 s.

### sol2 (chapter "Solution 2: one fresh start"), 8 lines
- L1: title "One unknown: F = average from a fresh start".
- L2: a coin strip T T H with "wait for the first H: 2 flips on average" and the chip "chance 1/2 each flip". Numbers: 1, 2 (as "1 in 2"), 2.
- L3–L4: a tree growing to the right from a big H (the first heads). Level 1: H / T. Level 2 under H: H / T; under T: H / T.
  Level 3 under H,T: H / T. Leaves (as said): L3: `H H` → STOP (green), `H T H` → STOP (green); L4: `T H` → STOP (green),
  `H T T` → "fresh" (amber), `T T` → "fresh" (amber).
- L5: amber leaves get probability tags `1/8` (H T T) and `1/4` (T T); sum chip `3/8`.
- L6: no per-branch length tags (not spoken). Show a "2 flips" bracket over tree levels 1–2, then a highlight on the
  H, T path with "+ a 3rd flip, 1 in 4 of the time", then the chip `\dfrac{9}{4}` flips. Numbers: 2, 3rd, 1/4, 9/4.
- L7: row `F = 2 + \dfrac{9}{4} + \dfrac{3}{8}F`, then row `\dfrac{5}{8}F = \dfrac{17}{4}`.
- L8: row `F = \dfrac{34}{5}` (green, again ✓). Then a small card "Use it when the game keeps falling back to the start".

### traps (chapter "Common traps"), 6 lines
A trap card per choice (red outline), with the choice chip on the left:
- L1–L2 (B, 6): "If each flip from the 3rd on had a fresh 1 in 4 chance": `2 + 4 = 6`. Numbers L1: 6, 3rd, 1 in 4.
  L2: `2 + 4` then the reason: two overlapping 3-coin windows on a strip sharing coins, "they share flips".
- L3–L4 (E, 8): L3: "Check just the flip two after each first heads": strip `H ? H` (green) beside `H ? T`. L4: the
  `H ? T` miss strip greys out entirely with "start over" (the trap). Then the reason: strip `H H T H` where the 2nd coin (H)
  glows and an arc joins coin 2 to coin 4: "this heads can still start a win". Small grey text "then start over" under the
  red card (no equation). Numbers: 8, 2 (two after).
- L5 (D, 7): `\dfrac{34}{5} = 6\dfrac{4}{5}` small, arrow "rounded up → 7", red ✗ on 7. Numbers: 7, 34/5.
- L6 (A, 5): "after 5 flips, still going" `\dfrac{15}{32}` with a bar 15 of 32 filled. Numbers: 5, 15/32 (said as "fifteen in thirty-two").

### variant (chapter "Your turn: a variant"), 2 lines
Card: "Now stop when the last three flips are H H T or H T T. Expected number of flips?" with the two target pills. No choices.

### try2 (pause, hold 5) `<Countdown seconds={5}>`, variant card visible.

### variant-answer, 5 lines
- L1: pills morph to `H ? T` ("heads, anything, tails"). A note: "after the first H, never back to T T" with the T T box greyed out.
- L2: row "first H: 2 flips"; box `H H` with "wait for a T: 2 more". Numbers: 2, 2.
- L3: rows `x = 1 + \dfrac{1}{2}\cdot 2 + \dfrac{1}{2}y` and `y = 1 + \dfrac{1}{2}x` (x = from T H, y = from H T; show the
  small boxes). Numbers: 1, 1/2, 2.
- L4: `x = \dfrac{10}{3}`, then `2 + x` (do not show the sum's value). Numbers: 10/3, 2.
- L5: big reveal `\dfrac{16}{3}` (green). Chime at end.

### recap (chapter "Recap"), 2 lines
- L1: card "Game stops on a pattern → one box per ending (last flips) → one equation per box". The 2×2 grid icon.
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Next time you flip a coin, watch the flip two back. Catch you next time!" />`

## Titles (5 title + thumb-hook pairs)
1. "Flip Until HTH or HHH: How Long? | AMC 10 Expected Value" (56) — thumb "Guess the Wait"  ← PICK
2. "Wait for HTH or HHH: Expected Flips? | AMC 10 Probability" (57) — thumb "When Does It Stop?"
3. "Joaquin's Coin Stops at HTH or HHH | AMC 10 Probability" (55) — thumb "Your Guess?"
4. "Coin Flips Until HTH or HHH: Average? | AMC 10 Expected Value" (61, too long) — thumb "Stop at Which Flip?"
5. "Two Patterns, One Coin: How Many Flips? | AMC 10 Expected Value" (63, too long) — thumb "HTH or HHH?"
Pick 1: patterns in the hook are what people search ("coin flip until HTH expected"), and "expected value" is the parent's
search word; #2 is close but "Expected Flips?" repeats the search tail.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Guess the Wait"**. Figure: a row of 6 big coins (T H T T H ?) with the last coin a
violet "?" mid-flip, and the two target pills `H T H` / `H H H` above. Never 34/5, no choice row, no `H ? H` merge, no boxes.
