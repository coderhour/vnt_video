# Brief: 2026-12-21-square-plus-one-1105

Question `amc_practice_amc10_number_theory_template:c4-018` (AMC 10, level 5). Answer **47 (D)**. Variant: 185 = 5·37 → **43**.
`verify.py` asserts every number below. 59 lines, `caption_digits: true`. Hook pattern: **surprise** (assigned).
Title: "n²+1 Divisible by 1105: Smallest n? | AMC 10 Number Theory". **Thumb hook: "Think It's 8?"** (8 in red).

Line refs = scene id + 0-based line index (`at(scene, i, t)`). Pure number theory: no bank figure. The "figure" is
the **test machine**: a big KaTeX card `n^2 + 1` feeding three prime gates **5 | 13 | 17** (rounded boxes, primary green
outline, side by side, y ≈ 380–560). Reuse it in intro, question, sol2, traps, thumb. Colours: pass `#21c45d`, fail `#ef4343`.

## Global rules
- Never show 47 (outside the A–E choice row) before `sol1-climb` line 5 ("So try forty-seven"). No 2209 = 47² before line 6.
- The answer chip "47 · D" + chime lands at the END of `sol1-answer` line 1. No pass-all-three animation before that.
- Never show the list of the 8 solutions (47, 242, …) anywhere.
- Variant: never show 43 before `variant-answer` line 2; not in `try2`.
- Math ≥ 48 px; `\dfrac` if any fraction; rows end before x ≈ 1880; stage above y ≈ 860.

## Scenes
**intro** (≤ 8 s, test machine on screen from frame 0)
- L0 "Fewer than one number in a hundred passes": test machine centre, top title `n^2+1` divisible by `1105`? A small ticker
  of numbers 1, 2, 3, … dropping into the machine and bouncing off red (use ONLY numbers 1–12, all fail; do not run past 46).
  A side label "< 1 in 100" (Pill).
- L1: a "?" spotlight on the machine output slot ("smallest n?").

**question**
- L0: full question card (KaTeX): "What is the smallest positive integer n such that n² + 1 is divisible by 1105 = 5·13·17?"
  Up by ~8 s.
- L1: `1105 = 5 × 13 × 17` row, the three factors pop into the three gates.
- L2: choice row (Choices): A 8, B 18, C 34, D 47, E 57.
- L3: name line, no new visual.

**asked**
- L0: Mark-sweep "n² + 1" and "multiple of 1105". L1: Mark "smallest". Keep the gates visible.

**try1** pause: PauseCard, Countdown seconds={5}, question card still visible.

**sol1-flip** (chapter "Solution 1: climb the multiples")
- L1: `n^2 + 1 = 1105k`. L2: morph to `n^2 = 1105k - 1` (the +1 travels right as −1).
- L3: a small ladder on the right: rungs k = 1, 2, 3 labelled 1105, 2210, 3315; arrow "smallest rung that works = smallest n".

**sol1-climb**
- L0: rung k=1 lit: `1105 - 1 = 1104`, "perfect square?".
- L1: number line strip: 33² = 1089 and 34² = 1156 as ticks.  L2: 1104 dot between them, red ✗ on rung 1.
- L3: rung k=2 lit: `2210 - 1 = 2209`.
- L4: last-digit mini table: `…3² ends in 9`, `…7² ends in 9` (only these two digits give 9).
- L5: `45^2 = 2025` (too small, grey), then "try 47" (first appearance of 47 outside the choices).
- L6: `47 × 47 = 2209` ✓ green, rung 2 turns green. Small "2209 + 1 = 2210 = 2 × 1105" row under it.

**sol1-answer**
- L0: grey bar: "n < 47 → n² + 1 < 2210 → would have to be 1105 ✗".
- L1: Answer chip "47 · D", chime at END of the line; choice D highlighted in the row.

**sol2-primes** (chapter "Solution 2: one prime at a time")
- L0: ladder ghost with "50 tries?" in grey. L1: the three gates come back big. L2: "5, 13, 17 all divide n² + 1".

**sol2-five**
- L0: gate 5 lit. Row: `n^2 + 1` ends in 0 or 5. L1: `n^2` ends in 9 or 4 → `n` ends in **2, 3, 7, 8**
  (show the 10 last digits 0–9 with their squares' last digits 0 1 4 9 6 5 6 9 4 1; circle 2,3,7,8). Result card under gate 5:
  "ends in 2, 3, 7, 8".

**sol2-thirteen**
- L0: gate 13 lit. `n = 13q + r`. L1: `n^2 = 13(13q^2 + 2qr) + r^2`; the 13(…) part fades to grey, `r^2` glows. "only r matters".
- L2: table r = 0…6 with r²+1 = 1, 2, 5, 10, 17, 26, 37 (type in one per number as spoken).
- L3: 26 = 2 × 13 green; the others stay grey. r = 5 ✓.
- L4: `(13 - r)^2 = 13(13 - 2r) + r^2` row; arrows pairing r with 13 − r (5 ↔ 8).
- L5: `8^2 + 1 = 65 = 5 × 13` ✓. Result card under gate 13: "remainder 5 or 8".

**sol2-seventeen**
- L0: gate 17 lit; table r = 0…8, r²+1 = 1, 2, 5, 10, 17, 26, 37, 50, 65; only 17 (r = 4) green.
- L1: partner 17 − 4 = 13: `13^2 + 1 = 170 = 10 × 17` ✓. Result card under gate 17: "remainder 4 or 13".

**sol2-sieve**
- L0–L1: list chips in a row: 4, 13, 21, 30, 38, 47 (steps +9, +8 alternating; small labels under arrows).
- L2: last-digit filter (gate 5): 4, 21, 30 turn red ✗; 13, 38, 47 stay.
- L3: gate 13: 13 → "r = 0" ✗, 38 → "r = 12" ✗ (38 = 2·13 + 12).
- L4: `47 = 3 × 13 + 8` ✓; 47 lights all three gates green.
- L5: two badges "Solution 1: 47" "Solution 2: 47". L6: "when climbing drags on" note.

**traps** (chapter "Common traps"): one red trap card per choice, each with the three gate pips (✓/✗):
- L0–L1: A 8: `8^2 + 1 = 65 = 5 × 13` → 5 ✓ 13 ✓ 17 ✗. "forgot 17".
- L2: B 18: `18^2 + 1 = 325 = 25 × 13` → 5 ✓ 13 ✓ 17 ✗.
- L3–L4: C 34: `34 = 2 × 17` (17 in n!), `34^2 + 1 = 1157 = 13 × 89` → 5 ✗ 13 ✓ 17 ✗.
- L5–L6: E 57: `57^2 + 1 = 3250 = 2 × 5^3 × 13` → 5 ✓ 13 ✓ 17 ✗; then "57 > 47".
  (Optional on screen only: 8 and 18 are the two smallest n for 65 = 5·13; don't say it.)

**variant** (chapter "Your turn: a variant"): L0 card "smallest positive n with 185 | n² + 1"; L1 `185 = 5 × 37`, two gates 5 | 37.
**try2** pause: Countdown seconds={5}, variant card visible, no 43.

**variant-answer** (chapter "The variant: the answer")
- L0: `6^2 + 1 = 37` ✓ (gate 37). L1: small note "r = 0…18: only 6", partner 37 − 6 = 31 → "remainder 6 or 31".
- L2: chips 6, 31, 43 (first 43). L3: 6 ✗ (ends in 6), 31 ✗ (ends in 1), 43 ✓ (ends in 3); `43^2 + 1 = 1850 = 10 × 185`, chime at line end.
- L4: comparison: ladder with 10 rungs (k = 10 green) vs 3 chips.

**recap** (chapter "Recap"): L0 key-idea card: "Product of different primes → pass each prime's remainder test → combine the lists" with the
three gates icon. L1: `<SignOff start={at('recap', 1, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **8**?" at 96 px, the 8 in red `#ef4343`. Figure: the test machine big: card
`8^2 + 1 = 65` on the left, arrow into three gates 5 ✓ (green), 13 ✓ (green), 17 ✗ (big red X). No 47, no choice row, no captions.
