# Build brief: 2026-12-01-long-number-by-nine

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-049` (difficulty 5). Answer **1** (choice B,
index 1). Variant (Elena writes 1 to 50 side by side; remainder by 9) answer **6**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus explicit `captions` overrides (keep them in sync if you reword).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y
down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number theory: the visuals are a scrolling "long number" tape, a digit-sum demo,
blocks of nine as rows of tiles, a pairing diagram and a 2×2 area box. Nothing is drawn to scale, so there is no
off-scale concern (no lengths, no areas used as rulers).

Bank prompt (verbatim on the question card): "Anna writes the whole numbers from 1 to 2026 next to each other to make one
long number: 123456789101112...2026. What is the remainder when this long number is divided by 9?"
Choices (in this order, lettered A–E): A 0, B 1, C 2, D 4, E 7.

Hook pattern: **surprise / claim** ("This number is nearly seven thousand digits long. What's left after dividing by nine?").
True (6997 digits, verify.py), no method named, rules out no choice. Not trap-first: the bank's tempting trap (2, C) sits
right next to the answer (B).

## Global rules
- The full question card AND the 5-choice row are on screen by ~8 s (they come in on question L1, "Hi, I'm Vantee.").
- Never show the ✓ / green on choice B, a final "remainder 1" result, or "2026 leaves 1" before sol1-blocks L5. The
  per-tile remainder labels of sol1-blocks L2 (10 → 1 …) fade out at the start of L3, leaving only the sorted
  "0 1 2 … 8 → 36" row, so the only "10 ÷ 9 leaves ?" on screen at L4 is the empty slot.
  sol1-blocks L4 ends on "10 ÷ 9 leaves …" with an empty answer slot; the 1 appears only on L5. Chime at the END of L5.
- The pre-pause scenes (intro, question, asked, try1) show no digit-sum rule, no "blocks", no 1013 / 2027, no 225.
- Never show the variant's answer 6, the leftovers' remainders 1–5, or 15 before variant-answer L3; the 6 appears only on
  variant-answer L5 (chime at line end). variant and try2 show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row; never chain equations
  (`2+0+2+6 = 10` and `10 = 9 + 1` are separate rows, never `2+0+2+6=10=9+1`). If a fraction appears use `\dfrac`, never `\tfrac`.
- No "mod", no "≡". Write "leaves", "+", "×", "=", "÷".
- Trap cards use error red `#ef4343`; the correct result uses success `#21c45d`. Choice chips show letter + value ("B  1").

## Shared visual: the long-number tape
A horizontal tape of digit cells (monospace-ish Nunito, ~64 px digits), showing `123456789101112131415…` then a "…" gap
then `…20242025 2026` at the right end. Alternate light tints per written number (1, 2, …, 9 single cells; 10, 11, …
two-cell groups) so the kid sees the numbers inside the string. Reuse it (scale ~0.55, y ≈ 110) as a header in the
solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tape fills the width and scrolls slowly left (digits streaming), with a big counter chip "≈ 7000 digits" on
"nearly seven thousand" and a "÷ 9 = ? remainder" chip on "dividing by nine". Numbers: 7000, 9.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): tape shrinks to the top; the full prompt card (verbatim) and the 5 choice chips (A 0, B 1, C 2,
  D 4, E 7) come in together under it. Full question + choices on screen by ~8 s.
- L2: highlight "from 1 to 2026" and "next to each other". Numbers: 1, 2026.
- L3: highlight the "123456789101112...2026" in the card; the tape header pulses its start and its 2026 end. Numbers: 2026.
- L4: highlight "remainder … divided by 9"; the chips pulse in turn as they're read. Numbers: 9, 0, 1, 2, 4, 7.

### asked, 2 lines
Right panel "What we know".
- L1: row "Remainder = what's left after taking out as many 9s as you can". Small visual: a pile of dots grouped in nines
  with a few loose ones (use 22 dots = two nines + 4 loose; no numbers labelled, NOT 23 and NOT a leftover of 1). Numbers: 9.
- L2: row "Too long to divide by hand → we need a smarter way" with the tape header sweeping. No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-rule (chapter "Solution 1: blocks of nine"), 4 lines
- L1: title card "Rule for ÷ 9". Numbers: 9.
- L2: row "a number leaves the same remainder as its digit sum". No numbers.
- L3: big `23` → split into "2 tens + 3": two ten-bars and three unit dots. Each ten-bar splits into a 9-bar + 1 loose dot
  (show the 9 bars, label "2 nines" and "+ 2 extra"). Numbers: 23, 2, 3, 9 (as the "nines" label), 2.
  (The 1-dot pieces are unlabelled dots; don't print "1".)
- L4: the two 9-bars fade grey ("taken out"); the loose dots gather: rows `2 + 3 = 5` and "23 leaves 5". Then a faint
  "hundreds, thousands: same" note (no numbers). Numbers: 23, 2, 3, 5.

### sol1-pieces, 3 lines
- L1: under the tape header, each written number's cells get a bracket; row "digit sum of the long number =
  digit sum of 1 + digit sum of 2 + … + digit sum of 2026". Numbers: 1, 2, 3, 2026.
- L2: arrows from each bracketed small number to its own digit sum, tagged "same remainder". No new numbers.
- L3 (aha beat): the bracket arrows swing back, and the big row `1 + 2 + 3 + … + 2026` lands in a green box labelled "same
  remainder as the long number". Numbers: 1, 2, 3, 2026.

### sol1-blocks, 5 lines
- L1: the list 1 … 2026 laid out as rows of 9 tiles: row 1 = 1–9, row 2 = 10–18, then "⋮". Numbers: 9, 1, 10, 18.
- L2: under row 2, each tile shows its remainder 1, 2, …, 8, 0 (10 → 1 … 17 → 8, 18 → 0), then sorted as "0 1 2 … 8";
  row `0 + 1 + … + 8 = 36` and "multiple of 9". Numbers: 9, 0, 8, 36.
  (The remainder tiles show small digits 1–8; that's the remainder list being spoken as "zero to eight", fine.)
- L3: first fade out the per-tile remainder labels from L2 (keep the sorted `0 + 1 + … + 8 = 36` row); every block row gets a "leaves 0" tag; rows `2025 = 9 × 225` and "225 full blocks" with a ×225 counter. Slide ONE
  block highlight down the rows with faint ghosts (don't pop 225 blocks). Numbers: 0, 2025, 9, 225.
- L4: a lone tile "2026" left below the blocks; rows `2 + 0 + 2 + 6 = 10`, then `10 ÷ 9 leaves ?` with an empty slot.
  Numbers: 2026, 2, 0, 6, 10, 9.
- L5: the slot fills with **1**, the choice chip B turns green with a ✓ (strong motion beat). Chime at line end. Numbers: 1.

### sol2 (chapter "Solution 2: pair them up"), 7 lines
- L1: the row `1 + 2 + … + 2025 + 2026`; arcs pair the first with the last. Numbers: 1, 2026.
- L2: arcs labelled `1 + 2026 = 2027`, `2 + 2025 = 2027`. Numbers: 1, 2026, 2027, 2, 2025.
- L3: rows "1013 pairs" and `sum = 1013 × 2027`. Numbers: 1013, 2027.
- L4: rows `1 + 0 + 1 + 3 = 5` and `2 + 0 + 2 + 7 = 11`, then "11 leaves 2". Numbers: 1013, 5, 2027, 11, 2.
- L5: a 2×2 area box: columns "nines | 5", rows "nines | 2" (don't print 112 or 225). The three cells touching
  "nines" shade grey and get the tag "multiple of 9". Numbers: 9.
- L6: the corner cell `5 × 2 = 10` glows; then the separate row "10 leaves 1" and a "Same answer!" pill. Numbers: 5, 2, 10, 1.
- L7: "When to use it" pill: "the list doesn't end just past a full block of 9". Numbers: 9.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by letter + value. The voiced card is full opacity, others dimmed.
- L1–L2 (C 2, bank's note): row "2027 leaves 2" circled red "only half the product"; L2 row `1013 × 2027` with the 5
  under 1013 popping green. Numbers L1: 2, 2027. L2: 1013, 2027, 5.
- L3–L4 (E 7): row `5 + 2 = 7` (red tag "added"); L4 two rows "adding → add leftovers", "multiplying → multiply
  leftovers", then `5 × 2` green beside `5 + 2` red (no "= 7" equality claim on the right answer). Numbers L3: 7, 5, 2.
  L4: 5, 2.
- L5–L6 (A 0): the 225 blocks (mini) with "leaves 0" and the 2026 tile greyed/forgotten; L6 the 2026 tile lights back up
  with "still counts". Numbers L5: 0, 225, 2026. L6: 0.
- L7–L8 (D 4): L7 a "counting digits" tag on the tape; L8 rows "6997 digits" and "6997 leaves 4" (don't show its
  digit sum 31: not spoken), then a note "count ≠ digit sum". Numbers L7: 4. L8: 6997, 4.

### variant (chapter "Your turn: one to fifty"), 2 lines
Card: "Elena writes the whole numbers from 1 to 50 next to each other: 1234567891011…50. Remainder when ÷ 9?" plus a short
tape `123456789101112…4950`. L1 highlights "1 to 50"; L2 "÷ 9". Numbers: 1, 50, 9.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One to fifty: the answer"), 6 lines
- L1: row `1 + 2 + 3 + … + 50` boxed "same remainder". Numbers: 1, 2, 3, 50.
- L2: blocks of 9 tiles: rows "1 to 45 = 5 blocks of 9" → "leaves 0". Numbers: 1, 45, 5, 9, 0.
- L3: leftover tiles 46–50 with remainders 1, 2, 3, 4, 5 under them; row `1 + 2 + 3 + 4 + 5 = 15`.
  Numbers: 46, 50, 1, 2, 3, 4, 5, 15.
- L4: row `15 − 9 = ?` with an empty slot. Numbers: 9, 15.
- L5: slot fills with **6**, green "remainder 6" badge (chime at line end). Numbers: 6.
- L6: rows "25 pairs of 51", `25 × 51 = 1275`, then `1 + 2 + 7 + 5 = 15` with a ✓. Numbers: 25, 51, 1275, 15.

### recap (chapter "Recap"), 3 lines
- L1: card "÷ 9: a number leaves the same remainder as its digit sum". Numbers: 9.
- L2: card "numbers side by side → same remainder as their sum" (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep it up!" />`. Full sign-off line: "Next time a giant number shows
  up, add its digits before you divide. Keep it up!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Too Long to Divide?"**. Figure: the long-number tape `12345678910111213…2026`
big, running off the right edge, with a "÷ 9" badge. Never the answer 1, no choice row, no 1013 / 2027.

## Title + thumb options (picked: 1)
1. `123…2026 ÷ 9: What's the Remainder? | AMC 8 Number Theory` (57) + "Too Long to Divide?"
2. `A 7000-Digit Number ÷ 9: What's Left? | AMC 8 Number Theory` (59) + "No Calculator Needed"
3. `123456…2026: Remainder When ÷ 9? | AMC 8 Number Theory` (54) + "Divide It in Your Head?"
4. `Write 1 to 2026 in a Row: Remainder by 9?` (63 with suffix, too long) + "What's Left Over?"
5. `1 to 2026, Side by Side: What's Left ÷ 9?` (63 with suffix, too long) + "Too Long to Divide?"
Pick 1 over 2: it shows the actual number the viewer will see in the video and has "remainder", the word parents search;
"7000-Digit" is vaguer and leans on the trap D count. Thumb hook shares no word with the title.
Query test: "AMC 8 remainder problem", "remainder divided by 9 digit sum", "write 1 to 2026 remainder" → "remainder", "÷ 9",
"AMC 8", "digit sum", "1 to 2026" all in title or first 3 description lines.

## meta.json
Written at `videos/2026-12-01-long-number-by-nine/meta.json` (title, description without chapters: add the chapter lines
from tts.py after the method lines, then "Sound effects: Freesound (CC0)." if SFX are used; pinned_comment; mp4 pending).
