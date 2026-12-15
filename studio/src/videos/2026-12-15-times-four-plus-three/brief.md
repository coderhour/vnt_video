# Builder brief: 2026-12-15-times-four-plus-three

Question `amc_practice_amc10_number_theory_template:c2-064` (AMC 10, level 5): a₁ = 3, aₙ₊₁ = 4aₙ + 3. For how many n, 1 ≤ n ≤ 100,
is gcd(aₙ, a₆₀) = 15? Choices A 7, B 13, **C 14** (correct_index 2), D 26, E 50. `verify.py` passes (brute force on the real numbers: 14; variant 5).
57 narration lines, `caption_digits: true`. Hook pattern: **surprise** (as assigned): terms 60 and 61 have 37 digits each but share only 3
(verified: gcd(a₆₀, a₆₁) = 3).
Sign-off: "Keep that pencil moving!" → `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").
Duplicate check: no existing video uses gcd(bⁿ − 1, bᵐ − 1) = b^gcd − 1. Nearest: `2026-11-30-five-apart-gcd` (Fibonacci-style gcd count)
and `2026-12-15-neighbors-share-41` (difference rule on n²+n+41) — different tricks; don't copy their layouts or hook wording.

## Visual language (number theory, no bank figure)
- Recurring figure: a **term strip** — tiles 170×110 (value in Nunito/KaTeX ≥ 56 px), with a small grey "a₁", "a₂", … label (48 px) under
  each. Intro strip: a₁…a₅ = 3, 15, 63, 255, 1023, then a "…" tile; centred on y ≈ 300, tile centres x = 330, 580, 830, 1080, 1330, 1580.
  Small curved arrows between neighbours labelled "×4 + 3" (48 px, purple #7b61ff).
- Primary green #0cc281 for term n / the current pair, purple #7b61ff for term 60, traps red #ef4343, correct green #21c45d.
- Working panel under the strip (y 420–840): one idea per row, KaTeX ≥ 56 px, rows end before x ≈ 1880. Stage above y ≈ 860.
- Base-4 digit strings (Solution 2): monospace digit cells 70×90, each cell holding a "3" (Nunito 64 px) on a pale purple fill,
  right-aligned on a common right edge x ≈ 1500 so place values line up; a small "(base 4)" subscript tag after each string.
- Choices row (A 7, B 13, C 14, D 26, E 50) in `Choices` with `<Tex>`.

## Global rules
- Never show 14 (or mark C) before line 31 ("The answer is C, fourteen!"). The m-list in L29–30 builds with NO running counter;
  the "14 values" badge + green C + chime (at the END of line 31) come on L31 only.
- Never show the rule "gcd(n, 60) = 2" or "4ⁿ − 1" before its line (L25 / L15). Intro and question scenes show only the raw terms.
- Variant answer 5 appears only on line 54.
- Intro: the two 37-digit numbers must be the REAL values (a₆₀ = 4⁶⁰ − 1 = 1329227995784915872903807060280344575,
  a₆₁ = 4⁶¹ − 1 = 5316911983139663491615228241121378303; compute them with BigInt in code, don't retype).
  Fine to show "37 digits" brace labels; do NOT show "= 4⁶⁰ − 1" there.

## Scenes (line numbers are global, 1-based; `at(scene, i)` is 0-based within the scene)
**intro** (L1–2, chapter "The question"): term strip on screen from frame 0 (a₁…a₅ + "…"). L1: below it two long number rows
"a₆₀ = 1329…575" (full 37 digits, ~44 px mono is OK here as it's texture, but the labels "a₆₀"/"a₆₁" ≥ 56 px) and "a₆₁ = 5316…303", each with a
brace "37 digits". L2: a gold "gcd = 3" badge pops between the two rows (strong beat), small "just 3!" tag. Full question card up by ~8 s.
**question** (L3–7): question card: "a₁ = 3,  aₙ₊₁ = 4aₙ + 3" and "How many n, 1 ≤ n ≤ 100, have gcd(aₙ, a₆₀) = 15?" with the choices row;
the strip shrinks to the top. L4 highlight "a₁ = 3"; L5 highlight "aₙ₊₁ = 4aₙ + 3"; L6 highlight "1 ≤ n ≤ 100", "gcd(aₙ, a₆₀)" and "= 15";
L7 choices pop in A–E as read.
**asked** (L8–10): L8 the strip again full size, tiles 3, 15, 63, 255 pulse as spoken (show the "×4 + 3" arrows, e.g. 15 × 4 + 3 = 63
as a small tag over arrow 2→3). L9 definition card "gcd = greatest common divisor: the biggest number dividing both" + tiny example
"gcd(12, 18) = 6". L10 two chips "aₙ" (green) and "a₆₀" (purple) joined by a bridge labelled "gcd = 15 ?".
**try1** (L11): pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-closed** (L12–15, chapter "Solution 1: Add one, then shrink"): L12 a "+1" chip drops under each strip tile; L13 a second row
appears under the strip: 4, 16, 64, 256 (green), then "= 4¹, 4², 4³, 4⁴" fades in beneath (aha beat). L14 algebra rows:
"aₙ₊₁ = 4aₙ + 3", "aₙ₊₁ + 1 = 4aₙ + 4", "aₙ₊₁ + 1 = 4(aₙ + 1)" (show all three rows; the "+1" travels to both sides).
L15 boxed "aₙ = 4ⁿ − 1".
**sol1-shrink** (L16–20): L16 rule card "d | A and d | B ⟹ d | A − kB". L17 two tiles "a₆ = 4095" (purple) and "a₄ = 255" (green).
L18 row "4095 − 16 × 255 = 4095 − 4080 = 15" and the 15 tile gets the label "a₂" (show 16 × 255 = 4080 explicitly).
L19 row "gcd(a₆, a₄) = gcd(a₄, a₂)". L20 two small index rows side by side: "gcd(6, 4) → gcd(4, 2)" (orange index numbers) mirroring
"gcd(a₆, a₄) → gcd(a₄, a₂)"; the 6,4 → 4,2 subscripts glow in sync (this is the key picture).
**sol1-rule** (L21–25): L21 row "aₘ − 4ᵐ⁻ᵏ · aₖ" (m > k; show the expansion "(4ᵐ − 1) − (4ᵐ − 4ᵐ⁻ᵏ)" as a small grey row). L22 "= 4ᵐ⁻ᵏ − 1 = aₘ₋ₖ"
→ boxed "gcd(aₘ, aₖ) = gcd(aₘ₋ₖ, aₖ)". L23 boxed "gcd(aₙ, a₆₀) = a_gcd(n, 60)" (gold). Under it a quick check row: "n = 4: a_gcd(4,60) = a₄ = 255".
L24 the strip a₁ = 3, a₂ = 15, a₃ = 63 … with a₂ ringed: "a_d = 15 ⟺ d = 2" (terms grow, so only one 15). L25 boxed "gcd(n, 60) = 2".
**sol1-count** (L26–31): L26 "n = 2m, 1 ≤ m ≤ 50". L27 "gcd(2m, 60) = 2 · gcd(m, 30)" (show 60 = 2 × 30). L28 "gcd(m, 30) = 1: no 2, 3, or 5"
(three crossed chips 2, 3, 5). L29–30: a 5×10 grid of m = 1..50 (cells ~70 px, at x 700–1400, y 430–800); multiples of 2, 3, 5 fade grey
(sieve), and each survivor lights green AS it is spoken: 1, 7, 11, 13, 17, 19, 23, 29 (L29), 31, 37, 41, 43, 47, 49 (L30); on L30
49 gets a tag "7 × 7" (it's not prime but counts). No counter. L31 "14 values of n" + choice C turns green, chime at the end of the line.
**sol2-base4** (L32–36, chapter "Solution 2: Base four and crossing out"): L32 left side (base ten): "9 → 99 → 999", each step arrow
labelled "×10 + 9" (digit cells, the new 9 slides in on the right). L33 right side (base four): "3 → 33 → 333" with arrows "×4 + 3",
the new 3 slides in on the right; tag "(base 4)". L34 "aₙ = 33…3 (n threes, base 4)" with a brace "n". L35 subtraction in aligned cells:
"333333" (a₆, six cells) minus "333300" (a₄ shifted two places: 3333 then two 0 cells) = "33" (= a₂ = 15); brace labels "6", "4", "2".
L36 the same boxed "gcd(n, 60) = 2" returns.
**sol2-cross** (L37–42): a strip of chips for the even n (or a compact 5×10 grid of 2, 4, …, 100): L37 "even n ≤ 100: 50". L38 multiples of 4
crossed out (grey X) → "25 left" (these are n = 2, 6, 10, …, 98). L39 among the 25: multiples of 3 ringed orange "8" (6, 18, 30, 42, 54, 66,
78, 90), multiples of 5 ringed blue "5" (10, 30, 50, 70, 90). L40 30 and 90 double-ringed, "+2". L41 row "25 − 8 − 5 + 2 = 14" (green).
L42 small "when to pick it" card: "long list → cross out and add back".
**traps** (L43–47, chapter "Common traps"): one red trap card per wrong choice with its sum:
 - E 50 (L43–44): "every even n: 15 | both ✓ … but n = 4: gcd(a₄, a₆₀) = a₄ = 255 ≠ 15" (red on 255).
 - D 26 (L45): "gcd(n, 60) = 1 → 26 values → gcd = a₁ = 3, not 15".
 - B 13 (L46): the m-list with only 1 and primes: "1 + 12 primes = 13", then 49 = 7 × 7 flashes back in green "+1 = 14".
 - A 7 (L47): "m ≤ 25 ✗ (n ≤ 50) → 7"; correct "m ≤ 50 (n ≤ 100)".
**variant** (L48–49, chapter "Your turn: a variant"): card "b₁ = 1,  bₙ₊₁ = 2bₙ + 1" and "How many n, 1 ≤ n ≤ 30, have gcd(bₙ, b₁₂) = 3?";
small strip 1, 3, 7, 15, … under it.
**try2** (L50): pause card, `<Countdown seconds={5}>`, variant still visible.
**variant-solve** (L51–54): L51 "+1: 2, 4, 8, 16 → bₙ = 2ⁿ − 1". L52 "gcd(bₙ, b₁₂) = b_gcd(n, 12)", "b₂ = 3". L53 "gcd(n, 12) = 2 → n = 2m,
gcd(m, 6) = 1, 1 ≤ m ≤ 15". L54 survivors 1, 5, 7, 11, 13 light up as spoken → "5 values" green.
**recap** (L55–57, chapter "Recap"): L55 card "aₙ + 1 = 4ⁿ"; L56 card "gcd(4ᵃ − 1, 4ᵇ − 1) = 4^gcd(a, b) − 1" + "gcd(aₙ, a₆₀) = a_gcd(n, 60)";
L57 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Hidden Pattern?"** (shares no word with the title). Figure: the term strip big — tiles
3, 15, 63, 255, then a "…" tile, with "×4 + 3" arrows between them (purple), and a gold "gcd = ?" bridge from the 15 tile to a tile "a₆₀".
No 4ⁿ − 1, no powers of 4, no 14, no choices.

## meta.json
Title chosen: "Times 4, Plus 3: When Is the GCD 15? | AMC 10 GCD Sequence" (58 chars) + thumb "Hidden Pattern?". Considered:
1. "Times 4, Plus 3: When Is the GCD 15? | AMC 10 GCD Sequence" + "Hidden Pattern?" (chosen)
2. "37-Digit Terms That Share Just 3? | AMC 10 GCD Sequence" + "Times 4 Plus 3"
3. "Which Terms Share Exactly 15? | AMC 10 GCD Sequence" + "3, 15, 63, 255…?"
4. "Think It's 50? A GCD Sequence Trap | AMC 10 Number Theory" + "Only 15?" (trap-first, clashes with the surprise hook)
5. "Times 4 Plus 3, Sixty Terms Later | AMC 10 GCD" + "GCD = 15?"
1 beat 2: it states the problem's own rule (numbers from the problem) and the question, and "GCD Sequence" covers the searches
"AMC 10 gcd sequence problem" / "gcd of recursive sequence"; 2's hook is a fun fact but doesn't say what is asked.
Description's chapter lines are the placeholder line "CHAPTERS": replace with tts.py's chapter list.
