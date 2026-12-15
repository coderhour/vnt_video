# Build brief: 2026-12-14-doubling-days-googol

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-643` (difficulty 5). Answer **26** (choice C,
`correct_index` 2). Variant (same product > 10^50) answer **18**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map that writes powers as superscripts (2³⁵¹, 10¹⁰⁰): keep
it in sync if you reword a line. Line numbers are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the
1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-29-doubling-past-3-20`** (smallest n with 2^n > 3^20, "near twins" 243/256). Same topic (powers of 2
vs another power), different problem. Keep visuals different: no doubling ladder of growing numbers ("just over a
million / billion") and no "near twins" wording or 243/256-style twin cards (the narration already avoids its phrases). This video's visuals are a **staircase of
exponent blocks** (triangle numbers) and a **zeros counter**.

Bank prompt (verbatim on the question card): "What is the smallest whole number \(n\) for which
\(2^{1} \times 2^{2} \times 2^{3} \times \cdots \times 2^{n} > 10^{100}\)?"
Choices (in this order, lettered A–E): 24, 25, 26, 27, 34.

Hook pattern: **real-world setup** (one story line: Merritt starts at 1 and each day doubles one more time than the day
before; the question follows). No size claim, no method named, no choice ruled out.

## Global rules
- Full question card AND the choice row on screen by ~8 s: the card appears at question L1 ("Hi, I'm Vantee.") with the
  choice row already visible (choices highlight one by one on L4).
- Never show 26, a ✓ on the 26 chip, 351, 332/333, "n(n+1)/2", any triangle-number values, 1024 or 2¹⁰ before sol1. Pre-pause
  scenes (intro, question, asked, try1) show only: the story staircase (no totals), the prompt, the choices, "100 zeros".
- 351 first appears at sol1-climb L3; "26!" answer badge only at sol1-climb L5 (chime at END of the line).
- Never show the variant answer 18, or 153 / 171 / 166, before variant-answer. The variant and try2 cards show only the variant
  question `2^1 × 2^2 × ⋯ × 2^n > 10^{50}` (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Never chain false equations. Write `2^{350} = 1024^{35}` and `1024^{35} > 1000^{35}` and `1000^{35} = 10^{105}` as separate rows
  (or one inequality chain that is entirely true: `2^{350} = 1024^{35} > 1000^{35} = 10^{105}` is true and OK).
- Numbers ≥ 48 px. Rows with big exponents (2³⁵¹, 10¹⁰⁰, 8192²⁵, 1024³⁵) use a base size ≥ 72 px so the superscripts stay ≥ 48 px; other KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac`, never `\tfrac`.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.
- **Off-scale:** the only "ruler" is the exponent staircase / exponent number line. Before the pause, draw NO number line of
  exponents and NO target marker (332/333 must not exist pre-pause). In sol1-climb, the exponent number line is drawn with
  the target band labelled "≈ 333, a bit less" placed honestly (true value 332.2 lies between 325 and 351); that's after the
  pause, so accuracy is fine there. Never draw bars whose heights are 2^k to scale (impossible anyway): bars are exponent
  blocks (k blocks for 2^k), which is exact and teaches the idea.

## Shared visual: the exponent staircase
Column k = a stack of k small squares (each square = "one 2", label "2" inside, ~36 px), columns side by side: 1, 2, 3, 4, …
Under column k the chip `2^k`. In the story (intro/asked) the columns are "Day 1, Day 2, Day 3, …". Show columns 1–5 and a
"⋯" then a final column "n" (drawn as a tall dashed stack with "n" label). Primary green `#0cc281` squares; the "n" column
outline in violet `#7b61ff`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the staircase (columns 1–4 visible) with "Day 1 … Day 4" labels, and a big "1" start chip to the left
("start: 1"). On "each day doubles it one more time" the columns pop in one by one (Day 1: 1 square, Day 2: 2, Day 3: 3,
Day 4: 4) with a "×2" tick per square. A small name tag "Merritt" top-left. Numbers: 1. No totals, no target yet.

### question, 4 lines
Staircase shrinks to a strip at top (scale 0.5, y ≈ 150). Prompt card + choice row (A 24, B 25, C 26, D 27, E 34) appear on
L1 so the full question is on screen by ~6–8 s.
- L2: highlight `2^1 × 2^2 × ⋯ × 2^n` in the prompt. Numbers: 2¹, 2², 2ⁿ.
- L3: highlight "smallest whole number n" and `> 10^{100}`. Numbers: 10¹⁰⁰.
- L4: each choice chip pulses as it's read.

### asked, 2 lines
Right panel "What we know".
- L1: row "Merritt's number after n days = 2¹ × 2² × ⋯ × 2ⁿ"; the strip's Day 1 column glows (1 square), Day 2 (2 squares).
  Numbers: 1, 2.
- L2: row "Goal: the very first day the product tops 10¹⁰⁰ = 1 followed by 100 zeros". Show `10^{100} = 1 000…000` with a brace "100
  zeros". Numbers: 1, 100.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-add (chapter "Solution 1: add the exponents"), 5 lines
Staircase full size, left half (x 120–900). Equation rows right half.
- L1: the columns' squares fly into one long row of "2"s (a "pile"), then fly back. No new numbers beyond 2.
- L2: highlight column 1 (one 2), then column 2 (two 2s), then column 3 (three 2s), in sync with the words. Row:
  `2^1 × 2^2 × 2^3 = 2^{1+2+3}`. Numbers: 2¹, 2², 2³, 1, 2, 3.
- L3: row `2^1 × 2^2 × ⋯ × 2^n = 2^{1+2+3+⋯+n}`. Numbers: 1, 2, 3, n.
- L4: Gauss pairing: row `1 + 2 + 3 + ⋯ + n` and beneath it the reversed row `n + (n−1) + ⋯ + 1`, vertical brackets per
  column each labelled `n + 1`. Visual: the staircase plus a red-outlined copy rotated 180° fits on top into a rectangle
  (n columns, n+1 tall). Numbers: n + 1.
- L5: row `2 × (1 + 2 + ⋯ + n) = n(n+1)` → then row `1 + 2 + ⋯ + n = \dfrac{n(n+1)}{2}`. Box the exponent:
  "exponent = `\dfrac{n(n+1)}{2}`" as its own row (never a fraction inside a superscript). Numbers: n, n+1, 2.

### sol1-target, 4 lines
- L1: `10^{100}` card with "1 followed by 100 zeros". Numbers: 10¹⁰⁰, 1, 100.
- L2: row `2^{10} = 1024 ≈ 1000`. Numbers: 2¹⁰, 1024, 1000.
- L3: a "zeros counter": a block of 10 doubling squares → "+3 zeros" chip; row `every 10 doublings ≈ 3 more zeros`, then
  row `100 zeros → about 333 doublings`. Numbers: 10, 3, 100, 333. (Do not show 33⅓ — it isn't spoken.)
- L4: a small "1024 > 1000" note with an arrow "so a bit fewer than 333". Numbers: 1000, 333 (already shown).

### sol1-climb, 5 lines
An exponent number line from 280 to 380 (x 160–1760), ticks every 10, labels 300 / 350 only at first. A violet target band
around 332 labelled "target ≈ 333, a bit less" (place the band at 330–333). A marker dot climbs:
- L1: row `n = 24 → 300`; dot at 300 (grey). Numbers: 24, 300.
- L2: row `n = 25 → 325`; dot at 325, just left of the band, red outline "just short". Numbers: 25, 325.
- L3: row `next n → 351` (do NOT write 26 yet); dot jumps past the band, green. Numbers: 351.
- L4: lead-in, no number.
- L5: the "next n" label morphs into `n = 26`, answer badge **26**, choice C chip turns green ✓, chime at END of the line.

### sol2 (chapter "Solution 2: a power above, a power below"), 10 lines
Two columns: left "26 works ✓" (green header), right "25 fails ✗" (red header). Fill left on L2–L4, right on L5–L9.
- L1: both headers appear. Numbers: 25.
- L2: left row `2^{351} > 2^{350}`. Numbers: 26, 2³⁵¹, 2³⁵⁰.
- L3: left row `2^{350} = 1024^{35}` and under each of 35 slots a tiny "1024 > 1000" chip (show 5 slots + "⋯ ×35"). Numbers:
  35, 1024, 1000.
- L4: left row `1024^{35} > 1000^{35} = 10^{105}` and a `10^{105} > 10^{100}` check. Numbers: 10¹⁰⁵.
- L5: right column header pulses. Numbers: 2, 10 (words "power of two / ten": no new numerals needed).
- L6: right row `2^{13} = 8192 < 10000`. Numbers: 2¹³, 8192, 10000.
- L7: right row `325 = 13 × 25`. Numbers: 325, 13, 25.
- L8: right row `2^{325} = 8192^{25}`. Numbers: 2³²⁵, 25, 8192.
- L9: right rows `8192^{25} < 10000^{25}` then `10000^{25} = 10^{100}`; red ✗ "25 falls short". Numbers: 10000, 25, 10¹⁰⁰.
- L10: both columns dim; a pill "close estimate → trap it above and below". No new numbers.

### traps (chapter "Common traps"), 5 lines
Choice chips row at top; one trap card at a time (red `#ef4343`).
- L1: card B 25: `2^{325} < 10^{100}` "closest miss: near, but under". Numbers: 25, 2³²⁵.
- L2: card A 24: `2^3 = 8 "≈" 10` (the ≈ in red quotes / crossed later). Numbers: 24, 8, 10.
- L3: rows `10^{100} "≈" 8^{100} = 2^{300}` and `n = 24 → 300`. Numbers: 2³⁰⁰, 24, 300.
- L4: row `8 < 10, so 2^{300} = 8^{100} < 10^{100}`; red ✗ on 24. Numbers: 8, 10, 2³⁰⁰.
- L5: cards D 27 and E 34: "passes, but not first" (grey ✗), with 26 ✓ shown green. Numbers: 27, 34, 26.
  Do not show 378 / 595 (not spoken).

### variant (chapter "Your turn: a variant"), 1 line
Card: `2^1 × 2^2 × ⋯ × 2^n > 10^{50}`, "smallest n?". Numbers: 10⁵⁰. No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card visible.

### variant-answer, 7 lines
- L1: row `50 zeros → about 166 doublings`. Numbers: 50, 166.
- L2: rows `n = 17 → 153` and `next n → 171` (do NOT write 18 yet). Numbers: 17, 153, 171.
- L3: rows `2^{171} > 2^{170} = 1024^{17}` and `1024^{17} > 1000^{17} = 10^{51}`, green ✓ on the "171" row. Numbers: 2¹⁷⁰,
  17, 1024, 10⁵¹.
- L4: row `8192^{12} = 2^{156}`. Numbers: 12, 8192, 2¹⁵⁶.
- L5: rows `8192^{12} < 10000^{12} = 10^{48}` and `2^{153} < 2^{156}`. Numbers: 10⁴⁸, 2¹⁵³.
- L6: red ✗ on "n = 17". Numbers: 17.
- L7: "next n" morphs into `n = 18`, answer badge **18**, chime at END of the line.

### recap (chapter "Recap"), 2 lines
- L1: two rule cards: `2^a × 2^b = 2^{a+b}` ("multiplying adds exponents") and `2^{10} ≈ 10^3` ("10 doublings ≈ 3 zeros").
  Numbers: 2, 10, 3.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Got a giant number? Count its doublings, and I'll see you soon!" />`

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"How Many Days?"** (shares no word with the title). Figure: the exponent staircase
(columns 1–6 + "⋯") climbing toward a flag `10^{100}` top-right. No answer, no 26, no choices, no 351/325.

## Title pick (5 title + thumb pairs)
1. "2 × 4 × 8 × 16 ⋯ When Does It Pass 10^100? | AMC 8 Exponents" + "How Many Days?" ← picked
2. "Doubling 1, 2, 3… Times: When Past 10^100? | AMC 8 Exponents" + "Count the Doublings"
3. "2¹ × 2² × ⋯ × 2ⁿ > 10¹⁰⁰: Smallest n? | AMC 8 Exponents" + "Past a Googol?"
4. "A 1 With 100 Zeros: How Many Doubling Days? | AMC 8 Exponents" (61 chars, too long) + "Climb to a Googol"
5. "Merritt Doubles Daily: When Past 10^100? | AMC 8 Exponents" + "When Does It Win?"
#1 beats #3: "2 × 4 × 8 × 16" reads instantly at feed size and is the product itself (2¹·2²·2³·2⁴), while superscripts shrink
to dots on phones. Query test: "AMC 8 exponents", "product of powers of 2 greater than 10^100", "2^10 about 1000" → title +
description line 3 cover them.
