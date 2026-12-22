# Builder brief: 2026-12-22-digit-sum-nine-mod-37

Question `amc_practice_amc10_mock_test_template:c2-132` (AMC 10, level 5, number theory, no figure).
"How many positive integers less than 1,000,000 have digits that add up to 9 and leave a remainder of 6 when divided by 37?"
Choices A 30, B 32, C 60, D 62, E 350. Answer **62 (D)** (brute force in `verify.py`, which asserts every number below).
Variant: digits add to 9 AND divisible by 37 → **64**.
60 narration lines. Hook pattern: which is bigger / guess first ("More than fifty, or fewer?"). Sign-off "Keep exploring!".

## Visual language (whole video)
- **Six digit boxes** = the core object: a row of 6 rounded squares (each ~110×130 px, digits 72 px Nunito bold), a visible gap
  (~50 px) between box 3 and box 4. Left trio = **top half** (purple `#7b61ff` outline), right trio = **bottom half** (green `#0cc281`).
- **The fold**: the top trio slides down/under the bottom trio (stack, columns aligned), a "+" on the left, a rule line, and the
  3-box sum row below = the fold (orange/amber outline or dark `#333`). Column sums appear per column.
- Remainder chips: `÷37 → r` pill. Digit-sum chips: small `Σ = 9` tag under a number (green when 9, red when not).
- Keep the stage above y ≈ 860. All math ≥ 48 px. Use `\dfrac` never needed (no fractions).

## Global rules
- Never show 62 (or "D" highlighted) before `s1-unfold` line 8. Never show 32 or 30 before `s1-unfold` lines 5 / 6.
- Never show 117 / 450 as "the answers" before `s1-list` line 4 (the ladder may show 117 at line 3 as a plain rung, uncoloured).
- Never show 64 before `variant-a` line 5. Never show 333 as variant fold before variant-a line 1.
- The example number 201204 is NOT a solution (remainder 35): mark it with a red ✗ at `s1-nocarry` line 4, not before.

## Scenes

### intro (chapter "The question", 2 lines, ≤ 8 s)
Frame 0: a huge faint "1,000,000" stack/grid of digit boxes fading into the distance (or a scrolling odometer 000000→999999,
deterministic), with two test badges: `Σ digits = 9` and `÷37 → 6`. L1 badges pop. L2 two big buttons "More than 50?" / "Fewer?"
side by side (no answer hint).

### question (4 lines)
Question card in full by ~8 s (KaTeX: "How many positive integers less than \(1{,}000{,}000\) have digits that add up to \(9\) and
leave a remainder of \(6\) when divided by \(37\)?"). L1–L2 highlight the two tests as read. L3 choice chips A 30, B 32, C 60,
D 62, E 350, each popping as spoken. L4 = name line.

### asked (2 lines)
L1: badge "Test 1: digits add to 9" with example 126 → `1+2+6 = 9` ✓. L2: badge "Test 2: ÷37 leaves 6"; then the 1,000,000
odometer with a red "too many to check" strike. (Do NOT test 126 against 37 on screen — it's just a digit-sum example.)

### try1 (pause, hold 5) — `<Countdown seconds={5}>`, question card visible.

### s1-fact (chapter "Solution 1: Fold it in half", 2 lines)
L1 `27 × 37 = 999` big. L2 `1000 = 999 + 1` with 999 tagged "multiple of 37" (green brace) and the `+1` circled.

### s1-fold (5 lines)
L1 six boxes `2 0 1 2 0 4`, tag `Σ = 2+0+1+2+0+4 = 9`. L2 split: `201 | 204`, labels "top half" (purple) / "bottom half" (green).
L3 `201 thousands`, each thousand = `999 + 1` (small stack of 201 tiles is overkill — just the text). L4 equation row:
`201204 = 201 × 999 + 201 + 204` (201 in purple, 204 in green). L5 the `201 × 999` block gets a "÷37 ✓ no remainder" tag and fades;
`201 + 204` boxed with the label **fold**.

### s1-nocarry (4 lines)
L1 stack: top `2 0 1` over bottom `2 0 4`, "+" and rule line; note "zeros in front if needed" (show small ghost example
`000117` stacking as `000` over `117`, optional, faint). L2 column chips: each column's two digits; text "all six digits add to 9 →
every column ≤ 9 → no carry". L3 sum row appears column by column: `4 0 5`, label "fold = 405", `Σ = 4+0+5 = 9`. L4 `405 ÷ 37 → 35`
(405 = 10 × 37 + 35), so `201204 ÷ 37 → 35` too, red ✗ "fails test 2".

### s1-list (5 lines)
L1 job card: "fold: ≤ 999, Σ = 9, ÷37 → 6". L2–L3 the **37-ladder**: a 3-column × 9-row grid (27 rungs) filled in order
6, 43, 80, 117, 154, 191, 228, 265, 302, 339, 376, 413, 450, 487, 524, 561, 598, 635, 672, 709, 746, 783, 820, 857, 894, 931, 968,
each with its small digit-sum tag: 6, 7, 8, 9, 10, 11, 12, 13, 5, 15, 16, 8, 9, 19, 11, 12, 22, 14, 15, 16, 17, 18, 10, 20, 21, 13, 23
(stagger in during L2–L3; numbers ≥ 48 px — use 3 columns of 9 if it fits above y 860, else 9 columns × 3 rows). "+37" arrow between
first rungs. L4 117 and 450 glow green (Σ = 9). L5 783 glows amber with "Σ = 18 ✗". All other rungs dim.

### s1-unfold (8 lines)
L1 fold `1 1 7` at the bottom, empty top/bottom rows above (two rows of 3 boxes). L2 column targets "1 | 1 | 7" under each column.
L3 column with sum 1: two tiles `0/1` and `1/0` → "2 ways". L4 column sum 7: eight tiles `0/7, 1/6, …, 7/0` (fan them out, a ×8 counter)
→ "8 ways". L5 `2 × 2 × 8 = 32` → "32 numbers fold to 117" (example: `001 116` = 1116 can appear as one sample). L6 fold `4 5 0`:
`5 × 6 × 1 = 30` (columns 4 → 5 ways, 5 → 6 ways, 0 → 1 way, only `0/0`). L7 check row: "Σ = 1+1+7 = 9 ✓ · ÷37 → same as 117 → 6 ✓".
L8 `32 + 30 = 62`, **answer D** chip highlighted, chime at END of line.

### s2-nine (chapter "Solution 2: The nine shortcut", 3 lines)
L1 the 27-rung ladder shrinks to a thumbnail. L2 rule card: "digits add to 9 → multiple of 9" (example 126 = 9 × 14 can sit as a
small aside). L3 two conditions: `fold = 9 × ▢` and `fold = 37 × k + 6`.

### s2-steps (6 lines)
L1 `37 = 36 + 1`, 36 tagged "multiple of 9". L2 jump track: rungs 6 → 43 → 80 → 117 with remainders ÷9 under each: 6, 7, 8, 0
("+1 each jump"). L3 `6 + 3 × 37 = 117` (and 117 = 9 × 13). L4 `9 × 37 = 333`, then jumps of +333. L5 three chips 117, 450, 783
(783 + 333 = 1116 > 999 greyed). L6 small "when?" card: "long list → let 9 filter".

### traps (chapter "Common traps", 7 lines) — red trap cards, each with its sum
- L1 **A 30**: only fold 450 → `5 × 6 × 1 = 30`.
- L2 **B 32**: only fold 117 → `2 × 2 × 8 = 32`.
- L3–L4 **C 60**: top half never `000` → misses `000 117` = 117 and `000 450` = 450 → `62 − 2 = 60`.
- L5–L6 **E 350**: also fold 783 → `8 × 9 × 4 = 288`, `62 + 288 = 350`.
- L7 783 struck: "fold's digits add to 9, never 18".

### variant-q (chapter "Your turn: a variant", 2 lines)
Card: "Positive integers < 1,000,000, digits add to 9, **divisible by 37**. How many?" (L2 highlights "divisible by 37").

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant card visible.

### variant-a (5 lines)
L1 `9 × 37 = 333`, fold = multiple of 333. L2 chips 333, 666, 999. L3 digit sums 9 ✓, 18 ✗, 27 ✗. L4 columns `3 | 3 | 3`, each
splits `0/3, 1/2, 2/1, 3/0` → 4 ways. L5 `4 × 4 × 4 = 64`, chime at end.

### recap (chapter "Recap", 3 lines)
L1 `1000 = 999 + 1` → `n ≡ top + bottom` card ("same remainder ÷37"). L2 stacked halves, "Σ = 9 → no carries". L3
`<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`)
Chip "AMC 10 Practice". Hook (96 px): **"Fewer Than 50?"** (shares no word with the title). Figure: the six digit boxes as blank
`? ? ? | ? ? ?` with the purple top half bending/folding down onto the green bottom half (curved arrow), and two small badges
"Σ = 9" and "÷37 → 6". No answer, no choices.

## Packaging
Title: "Digit Sum 9, Remainder 6 by 37 | AMC 10 Number Theory" (53 chars).
Pairs considered: (1) "Digit Sum 9, Remainder 6 by 37" / "Fewer Than 50?" ← chosen; (2) "A Million Numbers, Two Tests" /
"Fold It in Half?"; (3) "Fold a Number in Half to Divide by 37" / "Under a Million?" (gives the method away);
(4) "Why 999 Cracks This Count" / "Digit Sum 9?"; (5) "Under 1,000,000: Two Tests, How Many?" / "Guess First!".
(1) beat (2): it carries the problem's own numbers and the search words "digit sum" and "remainder", which (2) lacks.
Query test: "AMC 10 digit sum problem", "remainder when divided by 37", "digits add up to 9 less than a million" → title + description line 1.
