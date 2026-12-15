# Review: 2026-12-15-squares-over-101 (Opus, independent)

Math: re-solved blind (sum of squares 338350 = 101·3350; 10² ≡ −1 mod 101 pairs the square remainders into 101s, total 5050;
(338350 − 5050)/101 = 3300, D). `verify.py` passes. Variant: 1496 = 88·17, remainders 136 = 8·17, so 88 − 8 = 80. Correct.
Every trap story is true as spoken. No answer leak before either pause; the stage stays clean before try1 / try2.
Packaging: question card + choices on screen at 6.8 s, intro 6.8 s, duration 5:19, chapters 1:07 / 3:23 / 3:56 / 4:26 / 5:06
match timeline.json (each ≥ 10 s), title 54 chars, "(Level 5 of 5)" and pinned_comment present, meta.json valid. Thumb reads
at phone size, no answer, "Faster Than Uma?" shares no word with the title.

## Fixes

1. **MUST: sol1-partners L6, the rule is not true for 11 to 50.** "If ten times it passes fifty, use the mirror instead" only
   works while 10k ≤ 100 (k ≤ 10). For 12, ten times is 120, and "the mirror" of 120 is −19, so a kid following the rule gets stuck,
   even though the next line says all of 1 to 50 pair up. Fix: rewrite L6 as
   "If ten times it passes fifty, use the mirror. Seven goes to seventy, then thirty-one."
   and add a new line L7 right after it (it covers the 11–50 case, using the same tile row):
   "Past one hundred? Take away one hundred ones first. Twelve goes to one hundred twenty, then nineteen."
   (12² = 144 leaves 43, 19² = 361 leaves 58, 43 + 58 = 101. "ones" plural because 21 to 50 need it twice, e.g. 30 → 300 → 98 →
   mirror 3; then the "passes fifty → mirror" step still applies, e.g. 16 → 160 → 59 → 42. Add these asserts to verify.py.)
   On screen at the new line: a second tile row at y = 600, the same style as 7 → 70 → 31: tile `12` (x 100) → grey tile `120`
   (x 360, label under it "− 101" instead of "past 50") → tile `19` (x 650, violet), each at its spoken word, plus a 12↔19 arc on the
   dot row. Shift the later `at(scene, 6/7)` references by one line, and keep the L6 labels on screen until the end of the new line.
2. **MUST: traps L5 (card C), "≈ 68 per remainder" is on screen only 1.5 s** ('sixty-eight' at 74 → swapped at 'partner' 118),
   and "pairs force 50½" appears at 'partner', 25 frames before "fifty and a half" is said. Fix: don't swap. Keep the red
   `≈ 68 per remainder` label (x 400) for the rest of the scene, and add `pairs force 50½` as a SECOND label on the same row at
   x = 1000, y = y(4) + 72, size 48, C.ink, `start={wf(scene, 4, 'fifty')}`. Remove the `c.i === 4 ? wf(scene, 4, 'partner')` end.
3. **NICE: hook opener "Could you…"** is already used by three batch hooks (chairs-fill-at-random ×2 "Could you predict",
   no-step-up-pairs "Could you count"), and "How fast can you count Matteo's grids" (line 122) has the same race idea. Replacement
   intro line (11 words, no leak, works with the stopwatch on screen):
   "Uma's stopwatch is running: one hundred rounded-down fractions to add. Ready?"
   Update hooks.txt and keep the intro ≤ 8 s.
4. **NICE: sign-off "…hunt for remainder partners. See you soon!"**: "See you soon!" closes 4 other batch videos and "hunt" is in
   ~14 sign-offs. Use e.g. "Square a few numbers tonight and match up their remainders. Until the next puzzle!" and
   SignOff `text="Match up the remainders. Until the next puzzle!"` (check it against hooks.txt first).
5. **NICE: near-twin wording (2026-12-01-floor-roots-flip-grid, asked scene).** Its "These floor brackets mean round down." /
   "The choices are only ten apart, so every single term matters." are echoed by our asked L1 / L2. Reword asked L1's opener to
   "Each bracket says: round down to a whole number." and asked L2 to "So that term counts as twenty-four. The choices are too close
   to guess." Visuals are distinct (no dot grid, no case table): fine. Nothing copied from 2026-12-15-two-floor-rules.
6. **NICE: sol2-parts L3, "→ 50 pairs" shows at 'hundred' + 22 (frame 132), before any "fifty" is said (146) and "50 pairs" is never
   said.** Start both `→ 50 pairs` and `→ lose 50` at `wf(scene, 2, 'lose')`, or say it: "…so a hundred parts make fifty pairs and
   lose fifty in all."
7. **NICE: traps L2–L5 chips show B 3250 / A 3200 / C 3283 while only E's value is spoken.** Say them, matching card E:
   "Choice B, three thousand two hundred fifty, is what you'd get if you took the remainders away twice." and the same for A and C
   (C: "Choice C, three thousand two hundred eighty-three, needs remainders averaging about sixty-eight."). Re-voice those lines.
8. **NICE: sol1-partners dot row: the "1" label at y 814–872 sits past y 860 and touches the caption box.** Set `DY = 740`
   (labels at 764–822; the tallest arc then peaks near y 350, clear of the L7/L8 rows, which end at x ≈ 700).
9. **NICE: sol1-partners L6, "then thirty-one" has no "where from".** Under the 70 → 31 arrow (x 590, y 540) add a 48 px muted label
   `101 − 70`, starting at `t31`.
10. **NICE: KaTeX spacing.** The split parts leave double gaps: "8 × 101  + 92" (sol1-split), "100  × 101  × 201" (sol1-squares),
    "101×  3350" and "88  × 17" (variant-answer), "3350 − 100  − 50" (traps A). Put the operator in the same part as the number
    before it (e.g. `[T\`8 \\times 101\`, eight], [T\`+ 92\`, nn]` with no `{}`), or set `gap: 12` for those EqSplits.

## Fixed
1. done: L6 reworded, new L7 (12 -> 120 -> 19, second tile row, 12<->19 arc), later line refs shifted; verify.py asserts added and passing.
2. done: "≈ 68 per remainder" stays; "pairs force 50½" second label at x 1000 from 'fifty'.
3. done: new intro line (5.2 s); appended corrected hooks.txt row.
4. done: sign-off "Match up the remainders. Until the next round!" (hooks.txt checked: "puzzle" already used, "round" free).
5. done: asked L1 / L2 reworded.
6. done: "→ 50 pairs" / "→ lose 50" start at 'lose'.
7. done: B / A / C values spoken in traps (lines re-voiced, words.json rebuilt).
8. done: DY = 740.
9. done: "101 − 70" label under 31 (below the tile, clear of "past 50").
10. done: operators moved with `\,` and EqSplit `gap` prop (12) for the flagged rows.
Duration 5:31; chapters 1:07 / 3:29 / 4:02 / 4:39 / 5:18 copied into meta.json. tts check and name_check pass. All 12 sheets read.
