# Builder brief: 2026-12-22-shrinking-multiplier-100th

Question `amc_practice_amc10_algebra_template:c2-067` (AMC 10, level 4): a₁ = 2, a_{n+1} = (n+2)/n · a_n + 1 for n ≥ 1. Find a₁₀₀.
Choices A 14751 / B 14852 / C 15048 / **D 15050** (correct_index 3) / E 15352.
Variant: same rule, a₁ = 3, find a₃₀ → **1830** (aₙ = n(2n + 1)).
`verify.py` (< 1 s, exact fractions) asserts every number below. 59 narration lines, `caption_digits: true`,
`captions` overrides for every algebra line (use those exact strings as the on-screen KaTeX too).
No figure in the bank: visuals are a "term staircase" (a row of term cards a₁, a₂, … with ×fraction / +1 arrows between them),
a gap row under it, and equation rows on a right panel.

Hook pattern: **which is bigger / guess first** ("does term one hundred pass ten thousand?"); answered on `sol1-add` line 6.
Sign-off: "Keep exploring!" (`<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`).
Title: "Multiply by (n+2)/n, Add 1: Term 100? | AMC 10 Sequences" (56 chars).
Thumb hook: **"Past 10,000?"** (no word shared with the title).
Title pairs considered: (1) "Term 100 of a Shrinking Multiplier? | AMC 10 Sequences" / "Past 10,000?"; (2) chosen; (3) "Find a₁₀₀ from a Recursive Rule | AMC 10 Algebra" / "Pattern or Proof?"; (4) "99 Gaps, Not 100: Find Term 100 | AMC 10 Sequences" / "Guess First!"; (5) "Shrinking Fractions, Term 100? | AMC 10 Recursive Sequence" / "Over 10,000?". Chosen beat (1) because the rule itself, (n+2)/n, is what a searcher pastes and it reads as concrete, not an adjective.

## Notation (all video)
- Screen: a₁, aₙ, a_{n+1} in KaTeX, with a small grey label "term n" under aₙ the first time (question scene) so the voice's "term n" maps to it.
- The rule card (keep top-left, small, from `asked` on through sol1): a_{n+1} = \dfrac{n+2}{n}\,a_n + 1.
- Multipliers in order: ×3/1, ×4/2, ×5/3, ×6/4, ×7/5 (write them UNsimplified as n+2 over n, with the simplified value under the first two: "= 3", "= 2"). Use `\dfrac`, ≥ 48 px.

## Global rules (line numbers are 0-based, as in `at(scene, i)` and the L0, L1… labels below)
- Never show 15050 before `sol1-add` line 5 (the sum row "2 + 15048 = 15050"); the D answer chip lights on line 6 ("The answer is D…"), chime at the END of that line.
- Never show the formula n(3n+1)/2 before `sol2-guess` line 3. Never show 1830 before `variant-sol` line 3.
- Never show term 99 / 101 values except in the traps scene.
- The intro must not hint over/under: show "10,000" with a "?" only. The "yes, it passes" beat is sol1-add line 6 (a small check "15050 > 10000 ✓" next to the answer chip).
- Keep the stage above y ≈ 860. Longest rows (sol2-check) must end before x ≈ 1880: one idea per row.

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: a term card "2" at left, arrows to the right with chips "×3 +1", "×2 +1", "×5/3 +1", "×3/2 +1" getting visibly SMALLER (font/size shrinking, illustrating "shrinking fraction"), cards show "?" (do not show 7, 15, … yet). L0: arrows animate in. L1: far right a big card "a₁₀₀ = ?" and above it a dashed line labelled "10,000" with "over or under?" (no answer hint).

**question**. Full question card by ~8 s: "a₁ = 2,  a_{n+1} = \dfrac{n+2}{n}a_n + 1 for every n ≥ 1. What is a₁₀₀?" L0 highlight a₁ = 2. L1 highlight the rule (Mark sweep), grey "term n" label under aₙ. L2 highlight a₁₀₀. L3–L4 choice row (A 14751 · B 14852 · C 15048 · D 15050 · E 15352) pops in, A–B on L3, C–E on L4. L5 name line, no new visual.

**asked**. L0: a 2-card mini chain "aₙ → ×fraction → +1 → a_{n+1}". L1: table of the fraction for n = 1, 2, 3: 3/1 = 3, 4/2 = 2, 5/3 (with "n = 1, 2, 3" above); then a₁₀₀ in a goal box.

**try1** pause, `<Countdown seconds={5}>`, question + choices visible.

**sol1-terms** (chapter "Solution 1: list the terms, add the gaps"). The term staircase: five cards left to right (x ≈ 220, 520, 820, 1120, 1420; y ≈ 330), each filled on its line with its working row under the arrow:
- L0: card a₁ = 2.
- L1: arrow "n = 1: \dfrac{3}{1}" ; row 3 × 2 + 1 = 7 ; card a₂ = 7.
- L2: \dfrac{4}{2} = 2 ; 2 × 7 + 1 = 15 ; a₃ = 15.
- L3: \dfrac{5}{3} × 15 = 25 (the 3 and 15 cancel: show 15 ÷ 3 = 5, × 5 = 25) ; 25 + 1 = 26 ; a₄ = 26.
- L4: \dfrac{6}{4} × 26 = 39 (26 ÷ 2 = 13, × 3 = 39) ; 39 + 1 = 40 ; a₅ = 40.
- L5: all five cards glow green: 2, 7, 15, 26, 40. Working rows fade.

**sol1-gaps**. Under the cards, a gap row between neighbours (little brackets): 
- L0: gaps 5, 8, 11, 14 appear one by one (7−2, 15−7, 26−15, 40−26).
- L1: "+3" arrows between the gaps (purple); a dashed sixth card slot "?" and a predicted gap "17?" in grey.
- L2: compute a₆ with the rule: \dfrac{7}{5} × 40 = 56, + 1 = 57. Card a₆ = 57.
- L3: 40 + 17 = 57 ✓ (green check on the 17 gap). "pattern holds".

**sol1-add**. Clear the cards to a compact row at top; main stage = the gaps.
- L0: fence picture: 5 posts (terms) with 4 rails (gaps) between, labelled "5 terms → 4 gaps", then "100 terms → 99 gaps".
- L1: gap k = 3k + 2: table k = 1, 2, 3 → 5, 8, 11.
- L2: k = 99: 3 · 99 + 2 = 299.
- L3: pairing picture: 5 + 8 + 11 + … + 296 + 299 with an arc joining 5 and 299: "5 + 299 = 304", "304 ÷ 2 = 152 (average gap)".
- L4: 99 × 152 = 15048.
- L5: a₁₀₀ = 2 + 15048 = 15050 (the "2" card from a₁ slides in).
- L6: Answer chip **D 15050** (chime at end of line) + small "15050 > 10,000 ✓" (answers the hook).
- L7: small amber note "6 terms = a pattern, not a proof" (no red; it is honest, not a trap).

**sol2-guess** (chapter "Solution 2: find a formula, then check it"). Table with columns n | aₙ | 2aₙ | 2aₙ ÷ n (n = 1…5).
- L0: columns n and aₙ (1–5 | 2, 7, 15, 26, 40).
- L1: fill 2aₙ (4, 14, 30, 52, 80) then 2aₙ ÷ n (4, 7, 10, 13, 16).
- L2: "+3" arrows down the last column; "= 3n + 1" label.
- L3: rows: 2aₙ = n(3n + 1) ; aₙ = \dfrac{n(3n+1)}{2} (boxed, first time the formula appears). Check row lights for n = 1: 1·4/2 = 2.

**sol2-check**. Right-panel equation rows, one per line (captions overrides give the exact text):
- L0: "Put aₙ = n(3n+1)/2 into the rule" header.
- L1: \dfrac{n+2}{n} \cdot \dfrac{n(3n+1)}{2} + 1 — then a `\cancel` on the n in the denominator AND the n in the numerator (both struck).
- L2: = \dfrac{(n+2)(3n+1)}{2} + 1.
- L3: = \dfrac{3n^2 + 7n + 2}{2} + \dfrac{2}{2} = \dfrac{3n^2+7n+4}{2} (two rows if it doesn't fit: expansion row, then the "+2/2" row).
- L4: = \dfrac{(n+1)(3n+4)}{2}.
- L5: under it, 3n + 4 = 3(n+1) + 1 ⇒ = \dfrac{(n+1)(3(n+1)+1)}{2} = a_{n+1} ✓ (the n+1 slots highlighted in the same colour).
- L6: a row of dominoes falling: a₁ = 2 ✓ → a₂ → a₃ → … (formula matches a₁ = 1·4/2 = 2, and the rule carries it).
- L7: a₁₀₀ = \dfrac{100 · 301}{2}.
- L8: = 50 · 301 = 15050, chip D again (chime at end).
- L9: tip card "pick this when: the term is far away / you want proof".

**traps** (chapter "Common traps"). Five trap cards (red header for wrong, value large), one per line:
- L0: A 14751 = a₉₉ (= 15050 − 299: "98 gaps added, one too few"; show "2 + 98 gaps").
- L1–L3: B 14852 card: L1 "gap = 3k + 2 → kept only 3k"; L2 row 3(1 + 2 + … + 99) = 3 · 4950 = 14850, + 2 = 14852; L3 "missing: 99 × 2 = 198" (and 14852 + 198 = 15050 small, green).
- L4: C 15048 = 5 + 8 + … + 299 (gaps only), "+ a₁ = 2 forgotten".
- L5: E 15352 = a₁₀₁ = 15050 + 302 ("100 gaps, one too many"; gap 100 = 302).
- D stays green in the choice strip at the top throughout.

**variant** (chapter "Your turn: a variant"). Card: a₁ = 3, same rule a_{n+1} = \dfrac{n+2}{n}a_n + 1, "a₃₀ = ?". L0 the 3 replaces the 2 (swap animation), L1 "a₃₀ = ?".

**try2** pause, `<Countdown seconds={5}>`, the variant card visible.

**variant-sol**.
- L0: staircase cards 3, 10, 21, 36, 55 (fast pop-in).
- L1: aₙ ÷ n row: 3, 5, 7, 9, 11 (+2 arrows) ⇒ 2n + 1 ⇒ aₙ = n(2n + 1). (Note: no doubling needed here; this is fine.)
- L2: rule check row: (n + 2)(2n + 1) + 1 = 2n² + 5n + 3 = (n + 1)(2n + 3) ✓, with 2n + 3 = 2(n+1) + 1 highlighted.
- L3: a₃₀ = 30 · 61 = 1830 (green chip, chime at end). Optional small grey cross-check: 3 + 29 · 63 = 1830 (gaps 7, 11, …, 119) — not narrated, may omit.

**recap** (chapter "Recap"). L0: three icons in a row: "list terms" → "find the gap pattern". L1: → "prove it in the rule" (a check stamp). L2: `SignOff` "Keep exploring!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Past 10,000?" at 96 px with "10,000" in red `#ef4343`.
Figure: the term staircase: cards 2 → 7 → 15 → 26 → … → a₁₀₀ = ? (last card big, purple outline), with arrow chips "×3", "×2", "×5/3", "×3/2" visibly shrinking in size. No 15050, no choices, no captions.
