# Build brief: 2026-11-29-twos-threes-fives

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-394` (difficulty 5). Answer **5** (second choice,
index 1): the numbers 360, 480, 540, 600, 864. Variant (under 1000, only 2, 3, 5, exactly **20** factors) answer **4**
(240, 432, 648, 810).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for every exponent line. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number theory: visuals are prime tiles, exponent rows (KaTeX), a pattern table and
number chips on a 0–1000 "limit bar". Nothing is a length or area, so there is no off-scale concern; the only rule is that
the limit bar must not show any of the five answers (or a count) before sol1-test.

Bank prompt (verbatim on the question card): "How many whole numbers less than \(1000\) have no prime factors other than
\(2\), \(3\) and \(5\), and have exactly \(24\) positive factors?"
Choices (in this order): 4, 5, 6, 8, 24.

Hook pattern: **person + guess prompt** ("Felix's numbers use only twos, threes and fives… How many?"). No size claim, no
ruled-out choice, no method named. Felix appears only in the intro (thumb/title don't use him).

## Global rules
- Full question card AND the choice row must be on screen by ~8 s: bring both in at question L1 ("Hi, I'm Vantee.", ~6 s),
  not at L4. L2–L4 then only highlight.
- Choice chips show values only (no A–E letters): sol1 uses lowercase exponents a, b, c. Style exponents a, b, c italic in
  secondary `#7b61ff` everywhere.
- Never show 5 as the answer, a ✓, "1 + 1 + 3", or the list 360/480/540/600/864 before sol1-test. 864 first appears in
  sol1-test L4, 480 in L5, 360/600 in sol1-last L2, 540 in L3. The green ✓ on the **5** chip comes only at sol1-last L6.
- Never show the variant's answer 4, its numbers 240/432/648/810 or its patterns before variant-answer. variant/try2 show
  only the variant question card (no choices).
- Pre-pause scenes (intro, question, asked, try1) show no exponent patterns, no "6 patterns", no 2ᵃ3ᵇ5ᶜ.
- Shown == said: numbers per line are listed below; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "×", "=", "<", words. No "!" as factorial, no Σ.
- Reveals (sol1-last L6 "Five!", variant-answer L6 "Four!"): chime at the END of the line, strong motion beat on the
  number. These are separate short lines on purpose.
- Trap cards red `#ef4343`; "in!" chips and the answer green `#21c45d`; "too big" chips red.

## TTS notes
- "two to the a", "times three to the b", "five to the c": if `--check` hears "two to the uh" or "to theater", reword
  minimally to "two to the power a" and list the change. Never start a line with a bare letter.
- Big numbers are spelled out in full ("one thousand one hundred fifty-two"); keep them.

## Shared visuals
- **Prime tiles**: three round tiles `2` (teal `#0cc281`), `3` (purple `#7b61ff`), `5` (amber), ~140 px, used from frame 0.
- **Limit bar**: horizontal bar 0 → 1000 across the bottom of the stage (x 160–1760, y ≈ 760), a red wall at 1000
  labelled "1000". Numbers that pass drop onto the bar as green chips at their true position; numbers that fail fly
  past the wall and turn red (shown off the right end with their value). Introduce it in asked L2.
- **Pattern table**: 6 rows (24 / 12 × 2 / 8 × 3 / 6 × 4 / 6 × 2 × 2 / 4 × 3 × 2), left half, each row gets a status
  chip later ("too big" red, "1" green, "3" green).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the three prime tiles big in a row, center, with a "24 factors" badge and "How many?" pill fading in on
"How many?". Numbers: 2, 3, 5, 24.

### question, 4 lines
Tiles shrink to the top (y ≈ 120, scale 0.5). On L1 the prompt card + choice chips (4, 5, 6, 8, 24) appear.
- L2: highlight "less than 1000". Numbers: 1000.
- L3: highlight "no prime factors other than 2, 3 and 5" and "exactly 24 positive factors". Numbers: 2, 3, 5, 24.
- L4: chips pulse one by one as read: 4, 5, 6, 8, 24.

### asked, 2 lines
- L1: a "60" chip splits into tiles 2, 2, 3, 5, then row `60 = 2² × 3 × 5`. Numbers: 60, 2, 3, 5.
- L2: rows "exactly 24 factors" and "under 1000"; the empty limit bar draws in (only "0" and "1000" labels).
  Numbers: 24, 1000.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips still visible.

### sol1-rule (chapter "Solution 1: exponent patterns"), 3 lines
- L1: row `18 = 2 × 3²`. Numbers: 18, 2, 3.
- L2: a 2 × 3 grid: columns "twos: 0 or 1" (2⁰, 2¹), rows "threes: 0, 1, 2" (3⁰, 3¹, 3²); row `2 × 3 choices`.
  Numbers: 18, 0, 1, 2, 3.
- L3: the grid cells fill with 1, 2, 3, 6, 9, 18 (one per spoken number), then a rule card
  "add 1 to each exponent, then multiply" (secondary color). Numbers: 6, 1, 2, 3, 9, 18.

### sol1-split, 4 lines
- L1: row `n = 2ᵃ × 3ᵇ × 5ᶜ` (a, b, c purple). Numbers: 2, 3, 5.
- L2: row `(a + 1)(b + 1)(c + 1) = 24`. Numbers: 1, 24.
- L3: small note under it "one factor per prime, each = exponent + 1". Numbers: 24 (3 is spoken as "three factors":
  show "≤ 3 factors").
- L4: the pattern table builds row by row as each is said: 24 / 12 × 2 / 8 × 3 / 6 × 4 / 6 × 2 × 2 / 4 × 3 × 2.

### sol1-test, 6 lines
Pattern table on the left, a "smallest try" column added. Limit bar at the bottom.
- L1: badge "6 patterns" over the table; then an arrow card "biggest exponent → 2, next → 3, then 5". Numbers: 6, 2, 3, 5.
- L2: rows 1–2: `2²³` and `2¹¹ × 3` fly past the 1000 wall, red "too big" chips on both rows. Numbers: 24, 2, 23, 12, 11, 3.
- L3: row 3: `2⁷ × 3² = 1152`, flies just past the wall, red "just over". Numbers: 8, 3, 2, 7, 1152.
- L4: row 4: `2⁵ × 3³ = 864` lands on the bar as a green chip; row status "1". Numbers: 6, 4, 2, 5, 3, 864.
- L5: row 5: `2⁵ × 3 × 5 = 480` lands green; row status "1". Numbers: 6, 2, 2, 5, 3, 5, 480.
- L6: small note "every other way > 1000" beside rows 4 and 5. Numbers: 1000 (and the "1"s already shown).

### sol1-last, 6 lines
Row 6 highlighted: exponents 3, 2, 1 shown as three draggable cards over the tiles 2 / 3 / 5.
- L1: cards 3, 2, 1 appear over the tiles. Numbers: 4, 3, 2, 1.
- L2: cards land 3→2, 2→3, 1→5: `2³ × 3² × 5 = 360` green chip on the bar; reorder to `2³ × 3 × 5² = 600`, green chip.
  Numbers: 2, 3, 5, 360, 600.
- L3: `2² × 3³ × 5 = 540`, green chip. Numbers: 2, 3, 5, 540, 1000.
- L4: the other three orders flash past the wall in red: 1350, 1500, 2250 (`2² × 3 × 5³`, `2 × 3³ × 5²`, `2 × 3² × 5³`
  can sit small under each). Row status "3". Numbers: 3, 1350, 1500, 2250.
- L5: row statuses 1 / 1 / 3 glow, row `1 + 1 + 3 =`. Numbers: 1, 3.
- L6: `= 5`, the five green chips on the bar pulse (360, 480, 540, 600, 864), the **5** choice chip turns green with ✓.
  Strong motion beat, chime at line end. Numbers: 5.

### sol2 (chapter "Solution 2: sort by the fives"), 5 lines
Four lanes, labelled "no 5", "one 5", "two 5s", "three 5s", each with its own limit.
- L1: lane 1: `2ᵃ × 3ᵇ`, 24 factors → 864. Numbers: 864.
- L2: lane 2: `5 × (rest)`, rest < 200, 12 factors → chips 72, 96, 108; then "3 numbers". Numbers: 5, 200, 12, 72, 96, 108, 3.
- L3: lane 3: `25 × (rest)`, rest < 40, 8 factors → chip 24 → 600. Numbers: 2, 40, 8, 24, 600.
  (25 is "two fives": show it as `5²`, not "25".)
- L4: lane 4: row `5³ × (rest) ≥ 1500` red; side note `625: only 5 factors` red. Numbers: 3, 1500, 625, 5.
- L5: `1 + 3 + 1 = 5` with "again!" tag; then a "When to use it" pill "a big prime eats the limit fast". Numbers: 1, 3, 5.

### traps (chapter "Common traps"), 4 lines
One red card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (4): four green chips 360, 480, 540, 600 "all three primes", 864 greyed with "missed!". Numbers: 4, 3, 864.
- L2 (6): the pattern table with "6 patterns" crossed → "only 3 patterns give numbers". Numbers: 6, 1000.
  (Text: "patterns ≠ numbers"; no new numbers beyond 6 and 1000.)
- L3 (8): six order cards of 3, 2, 1 + chips 480, 864 → `6 + 2 = 8`, then the three red orders (1350, 1500, 2250) shake.
  Numbers: 8, 6, 3, 2, 1. (Show only `6 + 2 = 8` with the order cards and chips; no extra numbers.)
- L4 (24): the "24 factors" badge vs. "how many numbers?" card. Numbers: 24.

### variant (chapter "Your turn: twenty factors"), 2 lines
Variant card: "Whole numbers less than 1000, no prime factors other than 2, 3 and 5, exactly 20 positive factors.
How many?" Prime tiles above it. Numbers L1: 1000, 2, 3, 5. L2: 20.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twenty factors: the answer"), 6 lines
New pattern table (4 rows) and the limit bar.
- L1: rows 20 / 10 × 2 / 5 × 4 / 5 × 2 × 2. Numbers: 20, 10, 2, 5, 4.
- L2: rows 1–2 red: `2¹⁹` (row 1, "huge"), `2⁹ × 3 = 1536` past the wall. Numbers: 20, 10, 2, 9, 3, 1536.
- L3: `2⁴ × 3³ = 432`, `2³ × 3⁴ = 648` green on the bar. Numbers: 5, 4, 2, 3, 432, 648.
- L4: `2⁴ × 15 = 240`, `3⁴ × 10 = 810` green. Numbers: 5, 2, 4, 15, 240, 3, 10, 810.
- L5: row `2 + 2 =`. Numbers: 2.
- L6: `= 4`, green badge "4 numbers", chime at line end. Numbers: 4.
(The 19 in 2¹⁹ is unsaid ("huge"): show row 1 as "20 alone → huge" without the exponent.)

### recap (chapter "Recap"), 3 lines
- L1: card "Split the factor count into patterns → hand the exponents to the primes". No numbers.
- L2: card "Big exponents on small primes. Stop at the limit." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have a great week!" />`.

## Title + thumb options
1. `Built From 2, 3 and 5 With 24 Factors? | AMC 8 Number Theory` (60) / thumb "How Many Under 1000?" ← **picked**
2. `Under 1000 With Exactly 24 Factors? | AMC 8 Number Theory` (57) / thumb "Only 2, 3 and 5?"
3. `Felix's 24-Factor Numbers: How Many? | AMC 8 Number Theory` (58) / thumb "Only 2s, 3s, 5s"
4. `Only 2s, 3s and 5s, 24 Factors: How Many? | AMC 8 Number Theory` (63, too long) / thumb "Under 1000?"
5. `24 Factors, Primes 2, 3, 5 Only: Count Them | AMC 8 Number Theory` (65, too long) / thumb "Guess the Count!"
Picked 1 over 2: the "only 2, 3 and 5" rule is the distinctive part of the puzzle and leads the title; the limit goes to
the thumb so the pair shares no words.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Many Under 1000?"**. Figure: the three prime tiles 2, 3, 5 big, with a
"24 factors" badge and the limit bar with its red 1000 wall (empty, no chips). Never 5, no choice row, no patterns.

## meta.json
Written to `videos/2026-11-29-twos-threes-fives/meta.json` (title above; chapters to be added by the builder).
