# Build brief: 2026-12-21-gcf-times-lcm

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-432` (difficulty 5). Answer **11** (choice C,
index 2). Variant (GCF × LCM = 420, GCF > 1, a ≤ b) answer **4** (pairs 2·210, 6·70, 10·42, 14·30).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-product-3600-gcf-30`** (product 3600, GCF exactly 30; it used a list of multiples of 30 and
"a = 30x" partner splits). Same topic, different problem: keep visuals different. Do NOT use a "30x / 30y" partner
split, a multiples-of-k number list, or its look. Our visuals: a **factor-pair ladder** (sol1) and **prime packets**
dropped into two boxes (sol2).

**No figure.** The bank has no SVG. Number theory: boxes, a pair ladder, packet cards, equation rows. Nothing is drawn to
scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many pairs of positive integers \(a \le b\) have greatest common factor
times least common multiple equal to \(720\) and greatest common factor greater than \(1\)?"
Choices (in this order): A 4, B 10, C 11, D 14, E 15.

Hook pattern: **real-world setup** (one story line: Rosa's two secret numbers, GCF × LCM = 720). No size claim, no
method named, no choice ruled out.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (at question L1 at the latest). Intro is 1 line (~5 s).
- Never show 11, a ✓ on choice C, "15 − 4", or the crossed-out state of any pair before sol1-list L9 (the reveal line).
  "15 pairs" first appears at sol1-list L3. The four GCF-1 pairs are crossed out one by one on sol1-list L4–L6 only.
- Never show 420's 12, 8, 16 or 4 (answer) before variant-answer; the variant and try2 cards show only the variant
  question (no choices). The variant answer 4 first appears on variant-answer L5.
- Shown == said: numbers listed per line are the NEW numbers for that line. Every spoken result stays on screen ≥ 2 s.
- **Letter collision:** lowercase variables *a*, *b* (italic, secondary `#7b61ff`) vs choice letters A–E (upright,
  inside choice chips only). Never print a bare capital A/B next to a number outside the choice row.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac`, never `\tfrac`.
  Never chain equations (`5×3×2=30` then a separate row `30 ÷ 2 = 15`). Write "GCF" and "LCM" (not gcd).
- Answer reveals (sol1-list L9, variant-answer L5): soft chime at the END of the line. Trap cards in error red
  `#ef4343`; kept pairs / correct count in success `#21c45d`; crossed-out pairs in red with a strike line.

## TTS notes
- Variables "a" and "b" are spoken mid-line; if `--check` hears "a" as the article and drops it, reword minimally (e.g.
  "the number a") and list the change. No line starts with a bare letter.
- "GCF" / "LCM" must be read as letters; if heard as a word, write "G C F" / "L C M" in the line (same meaning).
- Lead-in lines end "leaves… <short pause>"; the answer is the next line on its own.

## Shared visuals
- **Two boxes**: two rounded boxes labelled *a* and *b* (≈ 260×200 px), a "?" inside each in the intro/question.
- **Condition chip**: `GCF × LCM = 720` and `GCF > 1` as two pills.
- **Pair ladder** (sol1-list): 15 rows in 3 columns of 5, each row `1 × 720` style, font ≥ 48 px; columns at x ≈ 200,
  760, 1320 (right panel empty for notes). Order down the columns: (1,720) (2,360) (3,240) (4,180) (5,144) / (6,120)
  (8,90) (9,80) (10,72) (12,60) / (15,48) (16,45) (18,40) (20,36) (24,30).
- **Prime packets** (sol2, variant): coloured cards "16 = 2⁴" (green `#0cc281`), "9 = 3²" (violet `#7b61ff`),
  "5" (amber). Cards are NOT sized by value (all the same size).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two boxes *a* and *b* with "?" in each, a small "Rosa" name tag above them, and the condition pill
`GCF × LCM = 720` appearing as said. Numbers: 720. No "> 1" pill yet, no choices.

### question, 5 lines
Full prompt card (verbatim) + choice row (A 4 · B 10 · C 11 · D 14 · E 15) slide in at L1 ("Hi, I'm Vantee.") so both
are up by ~8 s. Boxes shrink to the top right.
- L2: highlight "positive integers \(a \le b\)".
- L3: highlight "greatest common factor times least common multiple equal to 720".
- L4: highlight "greatest common factor greater than 1".
- L5: chips pulse in turn as each value is read.

### asked, 2 lines
"What we know" panel.
- L1: rows "GCF = greatest common factor", "LCM = least common multiple", then pill `GCF ≥ 2`. Numbers: 2.
- L2: row "a ≤ b: each pair once, smaller first". No example pair (it would show unsaid numbers).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-key (chapter "Solution 1: list the factor pairs"), 5 lines
- L1: two boxes show 12 and 18; under them pills "GCF 6", "LCM 36". Numbers: 12, 18, 6, 36.
- L2: rows `6 × 36 = 216` then `12 × 18 = 216`; the two 216s glow together. Numbers: 6, 36, 216, 12, 18.
- L3: prime view: `12 = 2² × 3`, `18 = 2 × 3²`; GCF takes the smaller power of each prime (`2 × 3`), LCM the bigger
  (`2² × 3²`). Colour 2s green, 3s violet. Smaller powers fly to a "GCF" tray, bigger to an "LCM" tray.
- L4: both trays together hold `2², 2, 3, 3²` = exactly the primes of 12 and 18. Then the boxed rule
  `GCF × LCM = a × b` (stays on screen to the end of the scene).
- L5: the rule becomes `a × b = 720` (big, green box). Numbers: 720.

### sol1-list, 9 lines
Pair ladder builds.
- L1: header "Factor pairs of 720, smaller first". Numbers: 720.
- L2: rows (1,720), (2,360), (3,240) appear as said; on "and on up" rows (4,180) through (20,36) drop in quickly, one
  by one (the ladder is the exception to shown == said: it is a list being built). Row 24 × 30 waits for L3.
- L3: row 24 × 30 lands; a note "next factor: 30 → already a partner"; counter "15 pairs". Numbers: 24, 30, 15.
- L4: rule pill "cross out GCF = 1"; row 1 × 720 gets a red strike. Numbers: 1, 720.
- L5: rows 5 × 144 and 9 × 80 struck in red (small note `144 = 2⁴ × 3²`, `80 = 2⁴ × 5`). Numbers: 5, 144, 9, 80.
- L6: row 16 × 45 struck (note `16 = 2⁴`, `45` odd). Numbers: 16, 45.
- L7: the 11 surviving rows tint green; row 24 × 30 gets a tag "GCF 6". Numbers: 2, 3, 24, 30, 6. (Do NOT show the
  count 11 yet.)
- L8: row `15 − 4 =` with an empty slot. Numbers: 15, 4.
- L9: slot fills with **11**, choice C chip ✓ green, confetti, chime at line end.

### sol2 (chapter "Solution 2: prime packets"), 9 lines
- L1: `720 =` then a factor tree or split. Numbers: 720.
- L2: `720 = 2⁴ × 3² × 5`, then three packet cards 16, 9, 5 lift out. Numbers: 2, 4, 3, 5, 16, 9.
- L3: dial "power of 2: 0 1 2 3 4" → "5 choices". Numbers: 2, 0, 4, 5.
- L4: "power of 3: 0 1 2 → 3 choices", "power of 5: 0 1 → 2 choices", row `5 × 3 × 2 = 30`. Numbers: 3, 2, 5, 30.
- L5: row `30 ÷ 2 = 15 pairs`, note "720 is not a square". Numbers: 30, 15, 720.
- L6: two boxes *a* and *b*; the packets hover above; label "GCF 1: no shared prime". Numbers: 1.
- L7: each packet drops into *a* or *b* with a "2 ways" tag per packet (16, then 9, then 5); row `2 × 2 × 2 = 8`.
  Numbers: 16, 9, 5, 2, 8.
- L8: row `8 ÷ 2 = 4` with "each pair twice (both orders)". Numbers: 8, 4, 1.
- L9: row `15 − 4 = 11` (green). Numbers: 15, 4, 11.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, built line by line.
- L1: card "E · 15: forgot GCF > 1, kept all pairs".
- L2: card "A · 4: counted the pairs to throw away".
- L3: card "D · 14: crossed out only 1 × 720" (show `15 − 1 = 14`).
- L4: under D, mini-row "5 × 144: no 1, still GCF 1". Numbers: 1, 5, 144.
- L5: card "B · 10: list started at 2 (14 pairs), still subtracted all 4" (show `14 − 4 = 10`). Numbers: 10, 2, 4.

### variant (chapter "Your turn: GCF times LCM is 420"), 2 lines
Card: "GCF × LCM = 420, GCF > 1, a ≤ b. How many pairs?" No choices. Numbers: 420, 1.

### try2 (pause, hold 5)
`<Countdown seconds={5}>` with the variant card.

### variant-answer (chapter "420: the answer"), 5 lines
- L1: `420 = 4 × 3 × 5 × 7` → four packet cards 4, 3, 5, 7. Numbers: 420, 4, 3, 5, 7.
- L2: `3 × 2 × 2 × 2 = 24` factors → `24 ÷ 2 = 12` pairs. Numbers: 3, 2, 24, 12.
- L3: `2⁴ = 16`, then `16 ÷ 2 = 8` GCF-1 pairs. Numbers: 2, 4, 16, 8.
- L4: `12 − 8 =` empty slot.
- L5: slot fills **4**, then the four pairs 2 × 210, 6 × 70, 10 × 42, 14 × 30 appear under it (green). Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: boxed `GCF × LCM = a × b`.
- L2: `all pairs − pairs with GCF 1`.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Next time a GCF and an LCM team up, multiply them first. Have fun with it!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Share a Factor?"**. Figure: the two boxes *a* and *b* with "?" and the big pill
`GCF × LCM = 720`. No answer, no choices, no captions.

## Title + thumb-hook candidates
1. "GCF × LCM = 720: Which Pairs Count? | AMC 8 Number Theory" + "Share a Factor?" ← picked
2. "Rosa's Two Numbers: GCF × LCM = 720 | AMC 8 Number Theory" + "How Many Pairs?"
3. "GCF Times LCM Is 720, GCF Above 1 | AMC 8 GCF & LCM" + "Rosa's Secret Pair"
4. "Two Secret Numbers, One Product: 720 | AMC 8 Number Theory" + "GCF Above 1?"
5. "Which Pairs Have GCF × LCM = 720? | AMC 8 Number Theory" + "Bigger Than One?"
Picked 1 over 2: it puts the search words "GCF", "LCM", "720" in the first 20 chars, and its hook asks the real
question ("which count") without a name a searcher would never type.
