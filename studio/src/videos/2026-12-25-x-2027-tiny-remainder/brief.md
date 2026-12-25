# Builder brief: 2026-12-25-x-2027-tiny-remainder

Question `amc_practice_amc10_mock_test_template:c3-005` (AMC 10, level 4).
Prompt: When the polynomial P(x) = x^2027 + 3x^2024 + 5x^1012 + 7x^2 + 9x + 11 is divided by x^2 - x + 1, the remainder is ax + b. What is 2a + 3b?
Choices: A 32, B 42, C 43, D 50, E 52. **Answer 32 (A)**: the remainder is 13x + 2, and 2·13 + 3·2 = 32.
Variant: (x^100 + 2x^50 + 5x + 4) ÷ (x^2 + x + 1) → remainder **4x + 2**.
Core trick: (x + 1)(x^2 - x + 1) = x^3 + 1, so x^3 acts like -1 and x^2 acts like x - 1.

APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Hook pattern: **trap-first** (as assigned; 50 is the bank's x³ → +1 slip). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py. If a line is reworded for TTS, update its key in `captions` too.

Title: "Can You Shrink x²⁰²⁷? | AMC 10 Polynomial Remainder Problem". **Thumb hook: "What's Left Over?"**
Pairs considered:
1. CHOSEN "Can You Shrink x²⁰²⁷? | AMC 10 Polynomial Remainder Problem" / "What's Left Over?"
2. "The Lost Minus Sign Trap | AMC 10 Polynomial Remainder" / "What's Left Over?"
3. "32 or 50? Divide a Giant Power | AMC 10 Algebra" / "Which Leftover?"
4. "x²⁰²⁷ With No Long Division | AMC 10 Polynomials" / "What's Left Over?"
5. "Six Terms In, Two Terms Out | AMC 10 Polynomials" / "Giant Powers?"
(1) beat (2): it leads with the problem's own giant power, a real challenge, and doesn't point at the slip.

Line refs are `scene[line]`, 0-based. All-algebra video: no geometric figure. The star visual is the **machine row**: a power on the left, an arrow labelled "leaves", its small leftover on the right.

## Global rules
- Colours: x-parts and a = violet `C.violet`; plain numbers and b = `C.primary`; whole divisors that drop out = grey `C.muted`; minus-sign flips = amber; traps = `C.red`; final answer = `C.green` with a check.
- "Leaves" is an arrow labelled "leaves" (or "swap"). **Never write x² = x − 1 or x³ = −1** (false as equations), and never ≡ or "mod". True equations are fine: x² = (x² − x + 1) + (x − 1).
- x − 1 as a leftover first appears at `s1-swap[1]`; x³ → −1 first at `s1-cube[2]`; x³ + 1 first at `s2-pair[0]`. None of them in intro, question, asked, try1 or the thumb.
- 13 and 2 (the values of a and b) not before `s1-add[1]` / `[2]`. 32 only as a neutral choice chip before `s1-add[3]`; never highlight A earlier. The intro's struck "50" is the only choice marked early.
- Variant: x³ → +1 not before `variant-sol[2]`; 4x at `[5]`, "4x + 2" only at `[6]`, near the end of the line.
- KaTeX ≥ 48 px, exponents readable (size rows with x^{2027} at ≥ 64 px), one idea per row, rows end before x ≈ 1880, stage above y ≈ 860. Double the backslashes in JS strings.

## Scenes
**intro** (≤ 8 s). Frame 0: P(x) over the divisor as one big fraction (numerator x^{2027} + 3x^{2024} + 5x^{1012} + 7x² + 9x + 11, denominator x² − x + 1), under it "remainder ax + b" and "2a + 3b = ?". Line 0: "50" lands on the "?" and gets a red strike at "wrong". Line 1: a small red "−" pill drops out of the "50" card. Do not attach it to any power (that would give away the method).

**question**: the full question card is up from the scene's first frame. Line 0 sweeps x^{2027} then 3x^{2024}; line 1 sweeps 5x^{1012}, 7x², 9x, 11 in turn; line 2 the divisor; line 3 "ax + b", then "2a + 3b"; line 4 choice chips A–E light in turn; line 5 (name line) nothing new.

**asked**: line 0: 23 dots as three rows of 7 (grey) + 2 left (green), "23 = 3 · 7 + 2". Line 1: a bar for P(x): a long grey block "whole multiples of x² − x + 1" and a small coloured block "leftover". Line 2: the small block splits into "a·x" (violet) and "b" (green); "goal: 2a + 3b".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**s1-swap** (chapter):
- 0: x^{2027} large, "long division?" pill fades; x² slides in with "leaves ?".
- 1: x² = (x² − x + 1) + (x − 1): the first bracket grey, the second coloured.
- 2: the grey bracket drops away; tool card **x² → x − 1** ("swap"), pinned top right from here to the end of Solution 2.

**s1-cube**: rows, one per line:
- 0: x³ = x · x² → x(x − 1) = x² − x. (The arrow is the swap; the "=" after it is true.)
- 1: x² − x → (x − 1) − x, the x² tile visibly swapped by the tool card.
- 2: x and −x struck with `\cancel` (both), leaving −1, one strong beat.
- 3: second tool card **x³ → −1**, pinned beside the first.

**s1-first**: left column = the power, right = work.
- 0: 2027 = 3 · 675 + 2; x^{2027} = (x³)^{675} · x².
- 1: → (−1)^{675} · x²: (x³) flips to (−1) by the tool card.
- 2: a short row of "−1" tokens pairing off ("−1 · −1 = 1") with a "…" gap, one unpaired at the end; "675 is odd → −1". Don't draw a countable full row: the "…" must be visible.
- 3: −x² → −(x − 1) = 1 − x. Result tile "x^{2027} → 1 − x" goes to a list.

**s1-others**: same layout, faster.
- 0: 2024 = 3 · 674 + 2; (−1)^{674} = 1, "even → +1". 1: x² → x − 1, then 3(x − 1) = 3x − 3. Tile "3x^{2024} → 3x − 3".
- 2: 1012 = 3 · 337 + 1; (−1)^{337} = −1, "odd → −1". 3: → −x, then 5 · (−x) = −5x. Tile "5x^{1012} → −5x".

**s1-add**: a table, a row per term, two columns headed "x part" (violet) and "number" (green):
x^{2027}: −x, +1 | 3x^{2024}: 3x, −3 | 5x^{1012}: −5x, (blank) | 7x²: 7x, −7 | 9x + 11: 9x, 11.
- 0: rows 4 and 5 arrive, with 7(x − 1) = 7x − 7 shown. 1: x column sums, "−1 + 3 − 5 + 7 + 9 = 13" under it. 2: number column, "1 − 3 − 7 + 11 = 2".
- 3: "a = 13, b = 2", "2 · 13 + 3 · 2 = 26 + 6 = 32"; 32 and choice A turn green at THIRTY-TWO; chime at the END of the line, light confetti.

**s2-pair** (chapter):
- 0: x³ → −1, so x³ + 1 → −1 + 1 = 0. Small side note (true equation): (x + 1)(x² − x + 1) = x³ + 1.
- 1: the top row of P(x); a bracket joins 2027 and 2024: "2027 − 2024 = 3".
- 2: x^{2027} + x^{2024} = x^{2024}(x³ + 1) → 0; the pair greys and drops.
- 3: 3x^{2024} as three tiles, one leaves with the pair, "2x^{2024}" stays.

**s2-jump**: a horizontal ladder of exponents.
- 0: hop of −3 labelled "flip", second −3 hop "flip back", one arc over both: "−6: no change".
- 1: 2024 − 6 · 337 = 2, so x^{2024} → x² (use the same "leaves"-style arrow, labelled "same leftover"); 2x^{2024} → 2x².
- 2: 1012 − 6 · 168 = 4; x⁴ = x³ · x → −x; 5x^{1012} → −5x.

**s2-finish**:
- 0: first the row 2x² − 5x + 7x² + 9x + 11 with matching parts paired (2x² + 7x², −5x + 9x), then 9x² + 4x + 11.
- 1: 9x² → 9(x − 1) = 9x − 9; row 9x − 9 + 4x + 11. 2: 13x + 2, "2a + 3b = 32" with a check. 3: tip card "two powers 3 apart → cancel the pair".

**traps** (chapter): one card per line, struck red after its line; the correct "13x + 2 → 32" small and green at the top.
- 0, D: "x³ → +1 ✗": x² + 3x² + 5x + 7x² + 9x + 11 = 11x² + 14x + 11 → 25x + 0; 2 · 25 + 3 · 0 = 50.
- 1, E: "x^{1012} → +x ✗": +5x instead of −5x: 23x + 2; 2 · 23 + 3 · 2 = 52.
- 2, B: "5x^{1012} skipped ✗": 18x + 2; 2 · 18 + 3 · 2 = 42.
- 3, C: "3a + 2b ✗": 3 · 13 + 2 · 2 = 43.

**variant-q** (chapter): line 0: new divisor x² + x + 1, the changed "+" circled. Line 1: x^{100} + 2x^{50} + 5x + 4. Line 2: "remainder = ?". The old tool cards must be gone.

**try2** (pause): `<Countdown seconds={5}>`, variant visible, with "x³ → ?".

**variant-sol**:
- 0: x² = (x² + x + 1) + (−x − 1); tool card x² → −x − 1.
- 1: x³ = x · x² → x(−x − 1) = −x² − x, then −(−x − 1) − x = x + 1 − x. Both rows shown.
- 2: → 1; tool card x³ → +1.
- 3: 100 = 3 · 33 + 1; x^{100} → x. 4: 50 = 3 · 16 + 2; 2x^{50} → 2x² → 2(−x − 1) = −2x − 2.
- 5: x − 2x + 5x = 4x (violet); −2 + 4 = 2 (green). 6: "4x + 2" green, chime at the END.

**recap** (chapter, ≥ 10 s; raise the hold if not): 0: x^{giant} → small; the two tool cards "x² − x + 1: x³ → −1" and "x² + x + 1: x³ → +1". 1: "odd flips → −, even flips → +" beside the −1 card only. 2: `SignOff`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "What's Left Over?" at 96 px in two lines ("What's Left" / "Over?"), "Over?" red.
Figure: a big fraction, x^{2027} + 3x^{2024} + … over x² − x + 1, x^{2027} the largest thing on it, with an arrow to a dashed violet box "?". No x³, no x − 1, no 13x + 2, no choices. Check at scale 0.25 that "2027" is readable.
