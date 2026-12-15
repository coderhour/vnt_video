# Builder brief: 2026-12-15-five-or-thirteen

Question `amc_practice_amc10_mock_test_template:c3-035` (AMC 10, level 5): a₁ = 2, a₂ = 5, aₙ₊₂ = 5aₙ₊₁ − 6aₙ. For how many n,
1 ≤ n ≤ 240, is aₙ divisible by at least one of 5 and 13? Choices A 120, B 140, C 150, D 160, **E 180** (correct_index 4).
`verify.py` passes (brute force on the real 115-digit terms: 120 fives at even n, 60 thirteens at n ≡ 3 mod 4, no overlap; variant 30).
60 narration lines, `caption_digits: true`. Hook pattern: **trap-first** (as assigned; the tempting wrong answer is C 150 = inclusion-exclusion
subtracting a non-existent overlap). Sign-off: "Now go try the variant again without me!" →
`<SignOff start={at('recap', 2, 0.1)} text="Try the variant again without me!" />`.
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, vnt export only).
Line indices below are 0-based within each scene.

## Global rules
- Never show 180, "E" highlighted, or a ✓ on choice E before `sol1-combine` line 2. Never show the formula 2ⁿ⁻¹ + 3ⁿ⁻¹ before `sol2-formula` line 3.
- Never show "no overlap" / disjoint Venn before `sol1-combine` line 1 (the intro says the overlap "isn't there" but shows nothing proving it).
- Notation on screen: aₙ (KaTeX `a_n`), rule `a_{n+2} = 5a_{n+1} - 6a_n`. Remainder strips use `r` boxes labelled by term number n above each box.
- Colours: multiples of 5 = primary green `#0cc281`; multiples of 13 = secondary purple `#7b61ff`; traps red `#ef4343`; correct `#21c45d`.
  Keep this colour coding everywhere (term strip, Venn, counts).
- One persistent visual: a **term strip** of boxes n = 1…12 (box ~120 px, two rows if needed) with the value aₙ under each
  (2, 5, 13, 35, 97, 275, 793, 2315, 6817, 20195, 60073, 179195) — use only the first 5 values until sol1; later scenes tint boxes.
- Captions use digits (caption_digits). Every number spoken must be on screen at that moment.

## Scenes
**intro** (≤ 8 s, chapter "The question"). Frame 0: the rule `a₁ = 2, a₂ = 5, aₙ₊₂ = 5aₙ₊₁ − 6aₙ` at top, the term chips
"2, 5, 13, 35, 97, …" and two overlapping circles (Venn) labelled "÷ 5" (green) and "÷ 13" (purple).
- L0: big red "150?" card slides in with a red X ("It's wrong").
- L1: the Venn's overlap region pulses red with a "?" in it, and a red "− overlap" tag. (Do NOT say/show it's empty.)

**question**: full question card by ~8 s (prompt text + choices A 120 B 140 C 150 D 160 E 180 as `Choices`).
- L0 name line. L1 highlight "a₁ = 2, a₂ = 5". L2 highlight the rule. L3 highlight "1 ≤ n ≤ 240" and "at least one of 5 and 13".
- L4 choices A–C light up in turn, L5 D–E.

**asked**: term strip n = 1…5.
- L0: box 3 fills with the working row `5·5 − 6·2 = 13` (5 coming from box 2, 2 from box 1: draw two small arrows).
- L1: box 4 `5·13 − 6·5 = 35`, then box 5 = 97 pops.
- L2: goal pill: "Which n give 5 | aₙ or 13 | aₙ?" plus a tiny "a₂₄₀ = ?? (115 digits)" ghost to show they grow fast (verified: 115 digits).

**try1**: pause card, `<Countdown seconds={5}>`, the question card still visible.

**sol1-five** (chapter "Solution 1: Remainder machine"):
- L0: rule `a_{n+2} = 5a_{n+1} − 6a_n` big.
- L1: box around `5a_{n+1}` in green, tag "multiple of 5".
- L2: arrow from `a_{n+2}` to `6a_n`: "5 | a_{n+2} ⇔ 5 | 6a_n".
- L3: "6 and 5 share no factor ⇒ 5 | a_n" (second row, not on the same row).
- L4: term strip n = 1…8 with values 2, 5, 13, 35, 97, 275, 793, 2315; box 2 (5) turns green, then hop arrows 2→4→6→8, each turning green (35, 275, 2315 all end in 5).
- L5: box 1 (2) gets a grey "not" mark, hop arrows 1→3→5→7 stay grey.
- L6: counter "even n from 1 to 240: 240 ÷ 2 = 120" in green.

**sol1-thirteen**: new strip of remainder boxes r₁…r₁₄ (remainder mod 13), header "remainder ÷ 13".
- L0: header appears; boxes empty except r₁ = 2, r₂ = 5.
- L1: rule on remainders: "new r = 5·(last) − 6·(one before), then take the remainder".
- L2: r₃: row `5·5 − 6·2 = 13 → 0`; box 3 turns purple with 0.
- L3: r₄: row `5·0 − 6·5 = −30`, then `−30 + 39 = 9` (show "+39 = 3 × 13"); box 4 = 9.
- L4: remaining boxes fill one by one, quick ticks: r₅…r₁₂ = 6, 2, 0, 1, 5, 6, 0, 3, then r₁₃ = 2, r₁₄ = 5 highlighted with a bracket "back to 2, 5!" matching r₁, r₂.
- L5: bracket over r₁…r₁₂ "repeats every 12"; small note "next r uses only the two before it".
- L6: zeros at boxes 3, 7, 11 glow purple; hop arrows 3→7→11 labelled "+4".
- L7: count row `240 ÷ 12 = 20 blocks`, `20 × 3 = 60` in purple.
  (All values verified: 2,5,0,9,6,2,0,1,5,6,0,3,2,5.)

**sol1-combine**:
- L0: number line / strip n = 1…12 with green dots on even n (2,4,…,12).
- L1: purple dots on 3, 7, 11 (all odd); the intro Venn returns with the two circles sliding APART (overlap = 0, "no overlap!").
- L2: `120 + 60 = 180`, answer badge "E: 180" with chime at end of line; choice E ✓.

**sol2-formula** (chapter "Solution 2: Find the formula"):
- L0: chips 2, 5, 13, 35, 97.
- L1: under each of the first three: `1 + 1`, `2 + 3`, `4 + 9`.
- L2: `8 + 27`, `16 + 81`.
- L3: colour the left parts as powers of 2 (2⁰…2⁴) and the right as powers of 3 (3⁰…3⁴); formula `a_n = 2^{n-1} + 3^{n-1}` slides in big.
- L4: two rows `4 = 5·2 − 6`, `9 = 5·3 − 6` (i.e. 2ⁿ⁺¹ = 5·2ⁿ − 6·2ⁿ⁻¹, same for 3; show the short rows only).

**sol2-jump**:
- L0: `2^{n-1} → ×16 → 2^{n+3}`, `3^{n-1} → ×81 → 3^{n+3}` (arrows "4 terms later").
- L1: `16 = 13 + 3`, `81 = 78 + 3` (78 = 6 × 13; put "6 × 13" small under 78), the "+3" parts highlighted.
- L2: `a_{n+4} = 3·a_n + 13·(…)` (exact: 3aₙ + 13(2ⁿ⁻¹ + 6·3ⁿ⁻¹); show the bracket content or "(…)", but if shown, show it exactly).
- L3: "13 | 3aₙ ⇔ 13 | aₙ".
- L4: chips 2, 5, 13, 35 for n = 1..4; only 13 (n = 3) glows purple; 2, 5, 35 get grey "÷13 ✗".
- L5: list "n = 3, 7, 11, …, 239" → "60".
- L6: pill "pick this when the terms are sums of powers".

**traps** (chapter "Common traps"): one red card per trap, each with its sum:
- L0–L1: C card `120 + 60 − 30 = 150` (30 = 240 ÷ 8, the "counted twice" guess); L1 strikes "− 30" and shows the even/odd dots (green even, purple odd) never meeting.
- L2: B card `120 + 20 = 140` ("20 = 240 ÷ 12: one per block"); then the 12-box remainder strip mini with THREE purple zeros → "3 per block, not 1".
- L3: D card `120 + 40 = 160` ("40 = 240 ÷ 6"); show hop "+6" crossed out, "+4" correct.
- L4: A card `120 + 0 = 120` (13 forgotten).

**variant** (chapter "Your turn: a variant"): card `b₁ = 2, b₂ = 3, b_{n+2} = 3b_{n+1} − 2b_n`; "first 40 terms: divisible by at least one of 3 and 5?" (L0 start values, L1 rule, L2 question). No answer visible.

**try2**: pause card, `<Countdown seconds={5}>`, variant card visible.

**variant-solve**:
- L0: chips 2, 3, 5, 9, 17 with `1 + 1, 1 + 2, 1 + 4, 1 + 8, 1 + 16` under them → `b_n = 1 + 2^{n-1}`.
- L1: `3b_{n+1}` boxed "multiple of 3"; b₂ = 3 green, b₁ = 2 grey.
- L2: "even n: 40 ÷ 2 = 20".
- L3: `b_{n+4} = 16·b_n − 15` (verified).
- L4: chips 2, 3, 5, 9: only 5 (n = 3) purple; list "n = 3, 7, …, 39 → 10".
- L5: `20 + 10 = 30` answer badge, chime at end of line.

**recap** (chapter "Recap"):
- L0: card "Find each divisor's pattern → check the overlap → then add / subtract".
- L1: small looping remainder strip "2, 5, 0, 9, … ↺ every 12".
- L2: SignOff (see top).

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px, red): **"Think It's 150?"** (shares no word with the title "2, 5, 13, 35… Multiples of 5 or 13? | AMC 10 Recurrence").
- Figure, big: the term chips "2 · 5 · 13 · 35 · 97 …" across the top and below them the two-circle Venn "÷ 5" (green) / "÷ 13" (purple)
  with a big red "?" in the overlap. No 180, no choice row, no "no overlap" claim.

## Packaging (meta.json written)
Title + thumb-hook pairs considered:
1. "Not 150! The Overlap That Isn't There | AMC 10 Sequences" / "5 or 13?"
2. **"2, 5, 13, 35… Multiples of 5 or 13? | AMC 10 Recurrence" / "Think It's 150?"** (chosen)
3. "240 Terms: How Many Hit 5 or 13? | AMC 10 Sequence Problem" / "Overlap Trap"
4. "Think It's 150? Count Multiples of 5 or 13 | AMC 10 Sequences" (61 chars, too long) / "Overlap?"
5. "Remainders Repeat: 5 or 13 | AMC 10 Number Theory" / "Not 150!"
#2 beat #1: real numbers from the problem in the title, with the search words "multiples of 5 or 13" and "recurrence". #1's title
gives away the key idea (no overlap). The trap lives on the thumb.
