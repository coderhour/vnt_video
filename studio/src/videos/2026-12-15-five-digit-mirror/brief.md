# Build brief: 2026-12-15-five-digit-mirror

AMC 10-style app-first explainer, question `amc_practice_amc10_counting_template:c5-085` (difficulty 5, concept probability).
Answer **76/625** (choice B, index 1). Variant (four random digits) answer **7/250**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (by wording): `2026-11-30-random-triangle-cube` — different problem (continuous probability, cube volume); only
"random + probability" is shared. Keep visuals different: NO cube, no 3D, no volume. Other palindrome videos
(`2026-11-18-palindromes-by-11`, `2026-11-29-reverse-add-palindrome`, `2026-11-30-carry-or-no-carry`) are number-theory,
not this problem; don't reuse their visuals either.

**No figure in the bank.** This is a counting video: the visuals are digit tiles, a 5-slot palindrome frame with matching
arcs, a pattern table built row by row, and equation rows. Nothing is a length or area, so there's no off-scale concern.

Bank prompt (verbatim on the question card): "A string of \(5\) digits is made by choosing each digit at random from \(0\)
to \(9\), independently. What is the probability that its digits can be rearranged to read the same forwards and backwards?"
Choices (A–E, in order): \(\dfrac{27}{250}\), \(\dfrac{76}{625}\), \(\dfrac{1}{8}\), \(\dfrac{1}{5}\), \(\dfrac{287}{1250}\).

Hook pattern: **trap-first** (assigned). The bank's tempting traps are A (27/250, adjacent to B) and E (287/1250, not
adjacent). The hook uses **E** only, so it doesn't narrow the answer to a neighbour. It names no method and makes no size claim.
Character: **Linus** (used again in traps L1).

## Global rules
- Never show 76/625, 12160, "12 160", a ✓ on choice B, or "Choice B" highlighted before sol1-total L3. 12160 first appears
  (as the sum) on sol1-total L1. The answer gets its own reveal line (sol1-total L3); L2 ("that simplifies to…") shows only
  `12160 / 100000 =` with an empty box.
- Never show the pattern list (5, 4+1, 3+2, 2+2+1), "odd count", 10800, 450 or 900 before the pause (intro, question,
  asked, try1). The intro may show Linus's card with 287/1250 and a red ✗.
- Never show the variant's answer 7/250, 280, 270 or "even counts" before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- **Full question card AND the answer-choice row on screen by ~8 s**: the card + all five choice chips appear at the START
  of the question scene (L1 "Hi, I'm Vantee."), not line by line. Chips highlight as each is read on L4/L5.
- Shown == said: numbers listed per line are the full set of NEW numbers on that line. Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions as `\dfrac` (never `\tfrac`).
  One equation per row: never chain (`45 × 8 × 30 = 10800` is one row; the "÷ 2 ÷ 2" is its own row).
- Answer reveals (sol1-total L3, variant-answer L4): chime at the END of the line, one strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`.
- Pattern colours (use the same everywhere, incl. sol2): 5 = `#0cc281`, 4+1 = `#7b61ff`, 3+2 = `#f59e0b`, 2+2+1 = `#3b82f6`.

## TTS notes
- Line "three, seven, one, seven, three" must keep all five digits; if one drops, add "the string" before it.
- "Linus's" (possessive) — if --check hears "Linus" only, reword to "Here's the slip Linus made:" and list it.
- "one hundred twenty orders, divided by two, and by two again" — keep the commas.

## Shared visual: digit tiles and the 5-slot frame
Digit tile: 120×140 rounded square, 80 px Nunito bold digit, light grey fill, dark text. The **5-slot frame**: five empty
slots in a row (centered, x ≈ 660…1260, y ≈ 300), with arcs above joining slot 1↔5 and 2↔4 (`#7b61ff`), and slot 3 marked
"middle" in `#0cc281`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: five digit tiles of a random string, e.g. `7 3 1 3 7` shuffled to `3 7 7 1 3`, center (y ≈ 380), with a faint
"↔" mirror line through the middle tile. Right side (x ≈ 1300–1800): a small card "Linus:" with \(\dfrac{287}{1250}\)
(72 px), on "He's wrong" a red ✗ stamps over it. Numbers on screen: the tile digits, 287, 1250.

### question, 5 lines
Tiles shrink and move to the top (y ≈ 130, scale 0.6); Linus's card fades. The full prompt card (y ≈ 260–560) and the
five choice chips in a row below it (y ≈ 680, labelled A–E) appear together on L1.
- L2: highlight "5 digits" and "at random from 0 to 9, independently".
- L3: highlight "rearranged to read the same forwards and backwards".
- L4: pulse chips A, B as read. L5: pulse C, D, E as read.

### asked, 2 lines
Prompt card shrinks to a strip at the top; choices row stays small under it.
- L1: tiles `3 7 1 7 3` form in the 5-slot frame; arcs 1↔5, 2↔4 light up; label "palindrome". Numbers: 3, 7, 1, 7, 3.
- L2: a chip "\(10^5 = 100000\) strings, all equally likely", then a second chip "only the COUNT of each digit matters"
  (tiles shuffle and the same digits snap back). Numbers: 100000.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-rule (chapter "Solution 1: Count the patterns"), 3 lines
5-slot frame big in the center (empty slots).
- L1: arcs 1↔5 and 2↔4 draw in; a matching pair of tiles drops into each (e.g. 4…4, 6…6).
- L2: the middle slot glows green, label "no partner".
- L3: right panel rule card: "every digit: even count — except ONE digit (the middle)". Numbers: none.

### sol1-patterns, 3 lines
Left: rule card (small). Right: the pattern table, rows appear as said, each a coloured row of dots grouped by digit.
- L1: header "Split 5 into counts, exactly one odd". Numbers: 5.
- L2: rows `5`, `4 + 1`, `3 + 2`, `2 + 2 + 1`, one per phrase, in the pattern colours.
- L3: a greyed row `3 + 1 + 1` with a red ✗ and "3 odd counts". Numbers: 3, 1, 1, 3.

### sol1-count, 6 lines
Pattern table stays at left (narrow, x ≈ 120–620); the active row is highlighted. Work area right (x ≈ 700–1840).
- L1 (5): row `10 strings`. Numbers: 10.
- L2 (4+1): tiles `a a a a b` example; rows `10 × 9 × 5 = 450`. Numbers: 10, 9, 5, 450.
- L3 (3+2): example `a a a b b`; row `10 × 9 × 10 = 900` with a small "choose 2 spots for the pair: 10". Numbers: 10, 9, 10, 900.
- L4 (2+2+1): example `a a b b c`; rows `pick the 2 pair digits together: 45` and `single: 8`. Numbers: 2, 45, 8.
- L5: rows `120 orders` then `120 ÷ 2 ÷ 2 = 30` (one row, no chained "="). Numbers: 120, 2, 2, 30.
- L6: row `45 × 8 × 30 = 10800`. Numbers: 45, 8, 30, 10800.
Each case's total lands in its table row's right cell (10, 450, 900, 10800) and stays.

### sol1-total, 3 lines
- L1: the four cells add: `10 + 450 + 900 + 10800 = 12160`. Numbers: 12160 (the four were said before).
- L2: `\dfrac{12160}{100000} =` with an empty box. Numbers: 100000.
- L3: box fills `\dfrac{76}{625}`, green; chip B in the choices row gets a green ✓. Chime at end. Hold 1.0.

### sol2 (chapter "Solution 2: Count different digits"), 9 lines
Three columns "1 digit / 2 digits / 3 digits" plus a 4th grey "4 or 5".
- L1: column headers appear. L2: column 1 gets `10 ✓`. Numbers: 10.
- L3: column 2 shows `4 + 1` (purple) and `3 + 2` (amber), "one odd count each → all work ✓". Numbers: 4, 1, 3, 2.
- L4: rows `pick 2 digits: 45` and `2^5 − 2 = 30` (32 shown in the exponent row: `2^5 = 32` then `32 − 2 = 30` as two rows).
  Numbers: 45, 32, 2, 30.
- L5: `45 × 30 = 1350`. Small note under it: "= 450 + 900" is NOT spoken → don't show it.
- L6: column 3: `3 + 1 + 1` ✗ (grey), `2 + 2 + 1` ✓ (blue) `10800`. Numbers: 3, 1, 1, 2, 2, 1, 10800.
- L7: column 4: "≥ 3 odd counts" ✗. Numbers: 4, 5, 3.
- L8: `10 + 1350 + 10800 = 12160` (green border). Numbers as said.
- L9: tip card "a whole group works at once → skip the cases".

### traps (chapter "Common traps"), 5 lines
- L1: Linus card returns. Two pair-digit tiles `a`, `b` with arrows "1st pair", "2nd pair".
- L2: `a, b` and `b, a` shown as the same pattern ("same strings!"), `90` in red vs `45`. Row `2+2+1 counted twice`. Numbers: 90, 45.
- L3: `12160 + 10800 = 22960` then `\dfrac{22960}{100000} = \dfrac{287}{1250}` as a SEPARATE row; chip E gets red ✗.
  Numbers: 12160, 10800, 22960, 100000 (shown, not said — OK only because it was said before in sol1-total L2), 287/1250.
- L4: `\dfrac{10800}{100000} = \dfrac{27}{250}` red, "only 2+2+1", chip A ✗. Numbers: 27, 250, 2, 2, 1.
- L5: chip C: `\dfrac{1}{8}` → `12500 strings` ✗; chip D: `\dfrac{1}{5}` → `20000 strings` ✗; "we have 12160". Numbers: 12500, 20000.

### variant (chapter "Your turn: a variant"), 2 lines
Card: "4 digits, each random from 0 to 9. Probability they can be rearranged to read the same both ways?" Four tiles
`5 2 2 5` shuffled. No choices.

### try2 (pause, hold 5): `<Countdown seconds={5}>`, the variant card visible.

### variant-answer, 4 lines
- L1: a 4-slot frame with arcs 1↔4, 2↔3, no middle (crossed-out "middle"). "every count even". Numbers: 4.
- L2: rows `4 the same: 10`, `2 + 2: 45 × 6 = 270`. Numbers: 10, 2, 2, 45, 6, 270.
- L3: `\dfrac{280}{10000} =` empty box. Numbers: 280, 10000.
- L4: box fills `\dfrac{7}{250}` green, chime at end.

### recap (chapter "Recap"), 2 lines
- L1: rule card: "Rearrange into a palindrome ⇔ at most one digit has an odd count", with the 5-slot frame small beside it.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy counting!" />`.
Sign-off line text: "Next time you spot a license plate, try to scramble it into a palindrome. Happy counting!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Same Both Ways?"** (does not repeat title words). Figure: five big digit tiles
`3 7 7 1 3` (scrambled) with curved arrows suggesting they swap into a mirror, a faint vertical mirror line at the
middle tile. No answer, no choices, no captions.

## Title + thumb pairs (picked #1)
1. **5 Random Digits: Make a Palindrome? | AMC 10 Probability** (56) — thumb "Same Both Ways?"
2. Scramble 5 Digits Into a Palindrome | AMC 10 Probability (57) — "Mirror Me?"
3. Rearrange 5 Digits to Read Both Ways? | AMC 10 Probability (59) — "Palindrome Odds?"
4. Palindrome From 5 Random Digits? | AMC 10 Probability (54) — "Shuffle Into a Mirror?"
5. Linus Got 287/1250. Where's the Slip? | AMC 10 Probability (59) — "Counted Twice?"
#1 beats #2: the number + "random" + "palindrome" lead the hook and match the queries "AMC 10 palindrome probability" /
"rearrange digits palindrome probability" (rearrange is in description line 1).
