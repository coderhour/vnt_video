# Build brief: 2026-11-29-doubling-past-3-20

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-631` (difficulty 5). Answer **32** (choice C,
index 2). Variant (smallest whole n with 2ⁿ > 5⁹) answer **21**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and `captions` overrides every line with a power (2ⁿ, 3²⁰ … as superscripts).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are KaTeX rows, two "power ladders" (stacked chips, one per power) and a
"keep fraction" bar. **No number line / bar chart of sizes before the pause** (a to-scale picture of 3²⁰ between 2³¹ and
2³² would give the answer away). After the pause, a size picture is fine.

Bank prompt (verbatim on the question card): "What is the smallest whole number \(n\) for which \(2^{n} > 3^{20}\)?"
Choices (in this order, lettered A–E): 30, 31, 32, 33, 40.

Hook pattern: **challenge / guess prompt** ("Start at one and keep doubling. How many doublings until you pass three to the
twentieth?"). No size claim, rules out no choice, names no method. Not trap-first: the tempting trap 31 is next to the answer.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L3–L4 at the latest; the intro is 1 line, ~5 s).
- Never show 32, a ✓ on choice C, "2³² > 3²⁰", 2³² ≈ 4 billion, 243/256, or any ordering of 3²⁰ against a power of 2
  before sol1-two L6 ("Thirty-two!"). The pre-pause scenes (intro, question, asked, try1) show only 2ⁿ, 3²⁰, n, the
  choices, and the words of the question.
- Never show 21, 5³ = 125, 2⁷ = 128 or "2²¹" before variant-answer. The variant and try2 cards show only the variant
  question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Big exact values (59,049; 1024) appear as said; the billions appear as "≈ 3½ billion", "just over 1 billion" etc. exactly
  as spoken (no 10-digit numbers on screen except where said; a small grey exact value under an "≈" chip is NOT allowed).
- Powers in KaTeX (`2^{31}`), ≥ 56 px; numbers ≥ 48 px. Fractions `\dfrac{15}{16}`.
- Answer reveals (sol1-two L6, variant-answer L8): chime at the END of the line; the answer is its own short line.
- Trap cards use error red `#ef4343`; correct answer success `#21c45d`. 3-things in primary `#0cc281`, 2-things in
  secondary `#7b61ff` (keep this color code all video: every power of 3 / of 5 teal, every power of 2 purple).
- No "log", no decimals, no "≈ 1.58" anywhere.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: center stage, a purple chip `1` on the left with a chain of empty purple chips hopping right, each hop labelled
"×2" (no values in the chips: only 1 is said), and on the right a big teal `3^{20}` with a finish-line flag. Numbers on
screen: 1, 2 (in "×2"), 3²⁰. "How many?" pill fades in on "How many doublings". No choices yet (they come by ~8 s).

### question, 4 lines
Intro picture shrinks to the top (y ≈ 140, scale 0.55); prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: card title "AMC 8-style".
- L3: prompt text in full with `2^{n} > 3^{20}`; highlight "smallest whole number n" and the inequality.
- L4: the A–E choice row slides in, one chip per value as it's said: 30, 31, 32, 33, 40.

### asked, 2 lines
Right panel "What we know".
- L1: row `2^{n} = 2 × 2 × ⋯ × 2` with an "n twos" brace; then a row `2^{n+1} = 2 × 2^{n}` tagged "one more 2 = double".
  Numbers: 2, n.
- L2: row "first power of 2 that beats 3²⁰ → smallest n" ("FIRST" bold). Numbers: 2, 3²⁰.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-three (chapter "Solution 1: build both numbers"), 4 lines
Left column = teal "power of 3" ladder (chips stacked bottom-up).
- L1: title "Build both numbers"; first chip `3`. Numbers: 3.
- L2: chips 3, 9, 27, 81, 243 step in one per spoken number; the 243 chip gets a label `3^5`. Numbers: 3, 9, 27, 81, 243, 5.
- L3: row `243 × 243 = 59{,}049`, chip label `3^{10}`. Numbers: 243, 10, 59,049.
- L4: row `59{,}049 × 59{,}049 ≈ 3½ billion`, big teal chip `3^{20} ≈ 3½ billion` at the top of the ladder (stays there
  through sol1-two as the target line: a dashed horizontal teal line across the stage at its height, labelled
  "3½ billion"). Numbers: 20, 3½ billion.

### sol1-two, 6 lines
Right column = purple "power of 2" ladder, climbing toward the dashed teal line. NOT to scale: equal steps per chip.
- L1: chip `2^{10} = 1024`, tag "just over a thousand". Numbers: 10, 1024.
- L2: chips `2^{20}`: "just over a million" and `2^{30}`: "just over a billion" (a ×1024 arrow between rungs). Numbers: 20, 30.
- L3: chip `2^{31}`: "just over 2 billion" (×2 arrow); it stays BELOW the dashed line; small red tag "< 3½ billion".
  Numbers: 31, 2 billion, 3½ billion.
- L4: chip `2^{32}`: "just over 4 billion" (×2 arrow) pops ABOVE the dashed line; the line flashes. Numbers: 32, 4 billion.
- L5: row "smallest n = ?" (no number yet).
- L6: "32" lands in the row; choice C (32) turns green with a ✓ (strong motion beat). Chime at line end. Numbers: 32.

### sol2 (chapter "Solution 2: find near twins"), 11 lines
- L1: title "Find near twins". No numbers.
- L2: two chips side by side: teal `3^5 = 243`, purple `2^8 = 256`, joined by a "near twins!" bracket. Numbers: 5, 243, 8, 256.
- L3: row `243 × 243 × 243 × 243 = 3^{20}`, with a small `5 × 4 = 20`. Numbers: 4, 243, 20, 5.
- L4: row under it `256 × 256 × 256 × 256 = 2^{32}`, with `8 × 4 = 32`. Columns aligned factor over factor. Numbers: 4, 256, 32, 8.
- L5: a `<` between each aligned 243 / 256 pair, then the result row `3^{20} < 2^{32}`, green tag "32 works". Numbers: 243, 20, 32.
- L6: row `2^{31} = \dfrac{1}{2} × 2^{32}`, question tag "31?". Numbers: 31, 32.
- L7: a 256-long purple bar with a 243-long teal bar over it (this one is to scale: 243/256 ≈ 0.95, fine after the reveal);
  the 13-gap is red with label "13". Under it a tick marking 1/16 of the bar, label "16 = 1/16 of 256". Numbers: 243, 13, 256, 16.
- L8: row `13 < 16` → `\dfrac{243}{256} > \dfrac{15}{16}` ("each copy keeps more than 15/16"). Numbers: 13, 16, 15/16.
- L9: four small copies of the bar, each losing a red sliver; the slivers stack into a "< 4/16 = 1/4" pile. Numbers: 4, 4/16, 1/4.
- L10: row `3^{20} > \dfrac{3}{4} × 2^{32} > \dfrac{1}{2} × 2^{32} = 2^{31}`, built left to right; red tag on 2³¹ "falls short".
  Numbers: 20, 3/4, 32, 31.
- L11: "When to use it" pill: "numbers too big to build → look for near-twin powers". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed.
- L1–L2 (B, 31): row `2^{31} ≈ 2 billion < 3^{20}`; L2: a mini ladder `2^{31} < 3^{20} < 2^{32}` with a "round down?" arrow
  pointing at 2³¹ struck red. Numbers L1: 31, 2 billion. L2: 20, 31, 32.
- L3–L4 (A, 30): L3 rows `3^{20} = 9^{10}`, `8^{10} = 2^{30}`, a "9 → 8?" tag. L4: `9 > 8` so `3^{20} > 2^{30}`, strike
  the 30 chip. Numbers L3: 30, 9, 8, 20, 10. L4: 9, 8, 20, 30.
- L5 (E, 40): `4^{20} = 2^{40}` with "3 → 4?" tag; `4 > 3` → "overshoots", strike. Numbers: 40, 3, 4, 20.
- L6 (D, 33): `2^{33} > 3^{20}` ✓ in grey, then `2^{32}` already green, tag "not the smallest". Numbers: 33, 32.
(verify.py checks each claim: 31 is the largest n with 2ⁿ < 3²⁰; 9¹⁰ = 3²⁰, 8¹⁰ = 2³⁰; 4²⁰ = 2⁴⁰; 2³³ > 3²⁰.)

### variant (chapter "Your turn: beat 5^9"), 2 lines
Card: "What is the smallest whole number n for which \(2^{n} > 5^{9}\)?" big, center. L2: pill "Look for near twins!".
Numbers: 2ⁿ, 5⁹. No choices, no hints beyond the pill.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Beat 5^9: the answer"), 8 lines
Same layout as sol2.
- L1: chips teal `5^3 = 125`, purple `2^7 = 128`, "near twins again!". Numbers: 5, 3, 125, 7, 128.
- L2: rows `125 × 125 × 125 = 5^{9}` and `128 × 128 × 128 = 2^{21}`. Numbers: 3, 9, 21.
- L3: `<` between pairs → `5^{9} < 2^{21}`. Numbers: 5, 21.
- L4: row `2^{20} = \dfrac{1}{2} × 2^{21}`; a 128-bar with a 125-bar over it, red gap "3". Numbers: 20, 125, 3, 128.
- L5: tick "8 = 1/16 of 128", `3 < 8`, then three copies losing slivers, pile "< 3/16". Numbers: 128, 8, 3, 3/16.
- L6: row `5^{9} > \dfrac{1}{2} × 2^{21} = 2^{20}`, red tag on 2²⁰ "falls short". Numbers: 9, 21, 20.
- L7: row "smallest n = ?".
- L8: "21" lands, green (motion beat). Chime at line end. Numbers: 21.

### recap (chapter "Recap"), 3 lines
- L1: card "Compare giant powers → find small near-twin powers". No numbers (none are said).
- L2: second row "stretch the twins up, then check how much the gap can grow".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Next time two powers face off, look for twins. Happy comparing!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook "How Many Doublings?" at 96 px; figure: big purple `2^n` on the left, a ">" and big teal
`3^{20}` on the right, with a small purple ×2 hop-arrow chain (1 → 2 → 4 → …) under 2ⁿ. No answer, no choices.

## Title + thumb pairs (pick: 1)
1. "When Does 2^n Pass 3^20? | AMC 8 Exponents" — thumb "How Many Doublings?"  ← picked
2. "2^n vs 3^20: Find the Smallest n | AMC 8 Exponents" — thumb "Who Wins First?"
3. "Beat 3^20 With Powers of 2 | AMC 8 Exponents" — thumb "Keep Doubling?"
4. "How Many Doublings Beat 3^20? | AMC 8 Exponents" — thumb "2ⁿ > 3²⁰?"
5. "Powers of 2 vs 3^20: Smallest n? | AMC 8 Exponents" — thumb "Race to 3²⁰"
Pair 1 beat 2: shorter (43 chars), the hook reads alone, and the thumb's words don't repeat the title's.
