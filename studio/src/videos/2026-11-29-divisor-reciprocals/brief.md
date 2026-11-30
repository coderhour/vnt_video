# Build brief: 2026-11-29-divisor-reciprocals

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-233` (difficulty 5). Answer **120** (fourth
choice, D, index 3). Variant (reciprocals of the divisors add to 2; is the number 24, 28, 30 or 36?) answer **28**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for the fraction lines (1/2, 15/8, ×).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are fraction chips, divisor-pair lists, bracket products and comparison rows.
Nothing is a length or area, so there is no to-scale concern. The one pre-pause visual, the chain
`1/1 + 1/2 + 1/3 + ⋯ = 3`, is safe: every choice (60, 90, 96, 120, 144) is divisible by 2 and 3 (checked in verify.py).
**Never show 1/4, 1/5, 1/8 or any other reciprocal in that chain** (1/5 would rule out 96 and 144).

Bank prompt (verbatim on the question card): "The sum of the reciprocals of all the positive divisors of a number \(n\) is
\(3\). If \(n < 150\), what is \(n\)?"
Choices (in this order, lettered A–E): 60, 90, 96, 120, 144.

Hook pattern: **surprise / claim** ("Flip each divisor of a mystery number upside down. The fractions add up to exactly
three!"). No size claim, no choice ruled out, no method named.

## TTS notes
- About ten lines say a bare "n" ("what is n", "over n", "three times n", "So n is"). If `--check` hears "en"/"and"/"in",
  reword minimally to "the number" and list the change. "So n is" stays the END of sol1-test L7 (lead-in to the separate
  "One hundred twenty!" line).
- Fractions are spoken "one over two". If one is misheard ("one over to"), add a noun ("one over two, a half") and keep
  the caption override in `captions` in sync (overrides are keyed by the exact line text: update the key too).
- No line starts with a bare letter or number word that could blur; "Ninety-six is full of twos" must keep "twos".

## Timing rule
Intro is one line (~5 s). The full question card AND the answer-choice row must be on screen by ~8 s: bring the prompt
card in at the start of question L1 ("Hi, I'm Vantee.") with the choice row already visible under it (unhighlighted);
question L3 then highlights each chip as it is read.

## Global rules
- Never show 120 highlighted, a ✓ on the D chip, "360", "3 × 120" or the 120 pair list before sol1-test L7–L8. The 120
  chip turns green with a ✓ on sol1-test L8 ("One hundred twenty!", chime at the END of that line).
- Pre-pause scenes (intro, question, asked, try1) show no divisor sums, no "σ", no "divisor sum ÷ n", no "3n".
- Never show the variant's answer 28 highlighted, "56", or "2 × 28" before variant-answer L4; the 28 chip turns green on
  L5 ("Twenty-eight!", chime at line end). The variant + try2 cards show only the variant question and its 4 chips.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  No unspoken pair sums (61, 32, …), no unspoken divisor lists (the 90 / 96 / 144 traps show only their sum and 3n).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions as KaTeX `\dfrac`. No Σ, no σ.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`. "Falls short" comparisons: `168 < 180` with the
  `<` in red.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big centered chain `\dfrac{1}{1} + \dfrac{1}{2} + \dfrac{1}{3} + \cdots = 3`, the "= 3" in primary green, and a
purple "n = ?" pill above it. On "Flip each divisor … upside down" a small card-flip on the chips (1 → 1/1, 2 → 1/2,
3 → 1/3 flipping over). Numbers: 1, 2, 3 (the chips), 3.

### question, 3 lines
Chain shrinks to top (y ≈ 140, scale 0.6). Prompt card + choice row (A 60, B 90, C 96, D 120, E 144) appear on L1.
- L2: highlight "reciprocals", "all the positive divisors" and "is 3". Numbers: 3, 8 (AMC 8 in the text is fine).
- L3: highlight "n < 150", then pulse each choice chip as it is read. Numbers: 150, 60, 90, 96, 120, 144.

### asked, 2 lines
Right panel "What we know".
- L1: row "reciprocal of 4 = 1/4" (a 4 chip flipping to 1/4). Numbers: 1, 4.
- L2: row "every divisor of n, from 1 up to n itself → flip → add". Numbers: 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-six (chapter "Solution 1: pair up the divisors"), 5 lines
Warm-up panel "n = 6".
- L1: divisor chips 1, 2, 3, 6 step in as said. Numbers: 6, 1, 2, 3, 6.
- L2: under each chip its reciprocal: 1, 1/2, 1/3, 1/6. Numbers: 1, 1/2, 1/3, 1/6.
- L3: each fraction morphs to sixths: 6/6, 3/6, 2/6, 1/6 (denominators align, in purple). Numbers: those fractions.
- L4: the numerators 6, 3, 2, 1 glow, and an arc arrow shows they are the divisor row 1, 2, 3, 6 read backwards.
  Numbers: 6, 3, 2, 1.
- L5: row `\dfrac{6+3+2+1}{6} = \dfrac{12}{6} = 2`; label the top "divisor sum", the bottom "6". Numbers: 12, 6, 2.

### sol1-rule, 4 lines
- L1: divisors of 6 in pairs: 1 ↔ 6, 2 ↔ 3, with `2 × 3 = 6`. Numbers: 2, 3, 6.
- L2: row `\dfrac{1}{2} = \dfrac{3}{6}`; then the general row `\dfrac{1}{d} = \dfrac{\text{partner}}{n}`. Numbers: 1/2, 3/6.
- L3: big rule card `\text{sum of reciprocals} = \dfrac{\text{sum of divisors}}{n}` (the aha: one motion beat).
- L4: row `\dfrac{\text{sum of divisors}}{n} = 3 \;\Rightarrow\; \text{sum of divisors} = 3n`. Keep this as a goal pill
  "divisors add to 3n" at top for sol1-test. Numbers: 3.

### sol1-test, 8 lines
Two pair-columns. Each pair `a · b` steps in when said (columns of pairs, like a factor rainbow: small on the left, big on
the right, joined by an arc).
- L1–L2 (n = 60): pairs 1·60, 2·30, 3·20 (L1), then 4·15, 5·12, 6·10 (L2) and the row `all 12 add up to 168`.
  Numbers L1: 60, 1, 2, 30, 3, 20. L2: 4, 15, 5, 12, 6, 10, 12, 168.
- L3: row `3 × 60 = 180`, then `168 < 180` (red `<`), and the 60 chip in the choice row dims with a red ✗.
  Numbers: 3, 60, 180, 168.
- L4: a "× 2" arrow from 60 to a new panel "n = 120". Numbers: 60, 120.
- L5–L6 (n = 120): pairs 1·120, 2·60, 3·40, 4·30 (L5), 5·24, 6·20, 8·15, 10·12 (L6).
- L7: rows `all 16 add up to 360` and `360 = 3 × n` (the 120 panel title is already up; don't write `3 × 120` here, L8
  is the reveal). Numbers: 16, 360, 3. Caption ends "So n is".
- L8: `n = 120`, D chip turns green ✓, strong motion beat, chime at line end. Numbers: 120.

### sol2 (chapter "Solution 2: one bracket per prime"), 7 lines
- L1: `120 = 2 × 2 × 2 × 3 × 5`. Numbers: 120, 2, 2, 2, 3, 5.
- L2: bracket `\left(1 + \dfrac12 + \dfrac14 + \dfrac18\right)` (green). L3: `\left(1 + \dfrac13\right)` (purple),
  `\left(1 + \dfrac15\right)` (amber), placed side by side with × between.
- L4: light one term in each bracket (no product written: it would add unsaid numbers) with an arrow to a generic tag
  "one divisor's reciprocal", then an "every divisor exactly once" check badge. No new numbers.
- L5: brackets collapse to `\dfrac{15}{8}`, `\dfrac{4}{3}`, `\dfrac{6}{5}` one by one.
- L6: `\dfrac{15 × 4 × 6}{8 × 3 × 5} = \dfrac{360}{120} = 3`. Numbers: 15, 4, 6, 360, 8, 3, 5, 120, 3.
- L7: "When to use it" pill: "lots of divisors → multiply one bracket per prime". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card at a time, headed by its choice value; the voiced card full opacity.
- L1–L2 (forgetting n): the 120 pair list with the 120 chip struck/greyed out; row `360 − 120 = 240 = 2 × n` with a red
  tag "you'd cross out the right answer". Numbers L1: 120. L2: 240, 2.
- L3–L4 (144, E): "biggest choice" tag; rows `divisors add to 403`, `3 × 144 = 432`, `403 < 432`. Numbers L3: 144, 403.
  L4: 3, 144, 432.
- L5 (90, B): `234 < 3 × 90 = 270`. Numbers: 90, 234, 3, 270.
- L6 (96, C): `96 = 2^5 × 3` with "five 2s" tag; `252 < 3 × 96 = 288`. Numbers: 96, 5, 252, 288 (the 2 and 3 in `2^5 × 3`
  are fine: "twos" is said).
- L7: recap strip of all five chips: 60, 90, 96, 144 red ✗; 120 green ✓. Numbers: 60, 168, 120, 3.

### variant (chapter "Your turn: a sum of two"), 2 lines
Card: "The reciprocals of all the divisors of a number add up to exactly 2." L2: four chips 24, 28, 30, 36 (no letters).
Numbers: 2, 24, 28, 30, 36.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A sum of two: the answer"), 6 lines
- L1: goal pill "divisors add to 2 × the number". Numbers: 2.
- L2: rows `24: 60 > 48` and `30: 72 > 60`, chips 24 and 30 get red ✗. Numbers: 24, 60, 48, 30, 72.
- L3: row `36: 91 > 72`, chip 36 red ✗. Numbers: 36, 91, 72.
- L4: divisor chips 1, 2, 4, 7, 14 + a "?" chip ("itself") step in; row `1 + 2 + 4 + 7 + 14 + ? = 56`, "exactly double".
  Numbers: 1, 2, 4, 7, 14, 56. Do not show 28 yet.
- L5: "?" chip becomes 28, the 28 chip turns green ✓, chime at line end. Numbers: 28.
- L6: badge "perfect numbers: divisors add to double", and a "6" chip next to the 28 chip (no sum row for 6: not said).
  Numbers: 6.

### recap (chapter "Recap"), 3 lines
- L1: card `\text{sum of reciprocals} = \dfrac{\text{divisor sum}}{n}`. No numbers.
- L2: card "reciprocal sum 3 → divisors add to 3n". Numbers: 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until next time!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Mystery Number?"**. Figure: the intro chain
`1/1 + 1/2 + 1/3 + ⋯ = 3` big (the "= 3" in green), plus a purple "n < 150" badge. Never 120, no choice row, no 1/5 or
1/8 terms.

## Title + thumb pairs (picked: 5)
1. `Flip Every Divisor, Get 3: Which Number? | AMC 8 Number Theory` (62, over 60) / "Mystery n?"
2. `Divisor Reciprocals Add to 3: Find n | AMC 8 Number Theory` (58) / "Flip Them All?"
3. `1 + 1/2 + 1/3 + … = 3: What's n? | AMC 8 Number Theory` (54) / "Find the Number"
4. `Which n Under 150 Flips to 3? | AMC 8 Number Theory` (51) / "Add to Exactly 3?"
5. `Flip Every Divisor, Get 3: Which n? | AMC 8 Number Theory` (57) / "Mystery Number?"
Picked 5 over 2: "Flip every divisor, get 3" reads as a puzzle a kid gets in the feed; "divisor reciprocals" is jargon up front
(the search word "reciprocals" is in description line 1 and 3 instead). Query test: "AMC 8 divisors problem",
"sum of reciprocals of divisors", "AMC 8 number theory" → covered by title + description lines 1–3.

## meta.json (videos/2026-11-29-divisor-reciprocals/meta.json)
Written by the solver; the builder adds the chapter lines from tts.py to the description (before the footer lines if any).
