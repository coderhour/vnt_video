# Build brief: 2026-12-15-every-a-needs-b

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-112` (difficulty 5). Answer **1278** (fourth
choice, index 3). Variant (8 letters; every A immediately followed by B, every C immediately followed by A) answer **81**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Counting video: letter tiles, "captain" teams, a recursion table and seat diagrams.
Nothing is drawn to scale, so there is no off-scale concern.

**Near-twins (same topic, not same problem): `2026-11-12-recursion` (ex2 "red needs green" glues a domino, "look at the
LAST tile", strip of squares) and `2026-12-14-heads-need-tails` (glue H+T, blocks).** Keep visuals different: no
domino/strip-of-squares tiling, no word "glue", no "last tile". Here it's **letter tiles + B "captains" with their teams**,
the recursion reads the **first** piece, and Solution 2 is **seats around each B**.

Bank prompt (verbatim on the question card): "A word of \(10\) letters is made from the letters A, B and C. Every A must be
immediately followed by a B, and every C must come immediately after a B. How many such words are there?"
Choices (in this order): 595, 683, 1024, 1278, 2745.

Hook pattern: **trap-first** (683 is the bank's most tempting trap, choice index 1, not next to the answer at index 3).
"Lorna counted 683 of these words. Would you trust her count?" makes no direction claim (doesn't say too few/many) and
names no method.

## LETTER COLLISION (most important rule)
The puzzle's letters are A, B, C, and the choices are normally lettered A–E. The narration NEVER says "choice A/B/C…".
- On the choice row, show the five values as chips **without letters** (no A–E labels anywhere).
- Reveals highlight the **1278** chip by value.
- Letter tiles are the puzzle's letters, colored consistently everywhere: **A teal `#0cc281`, B purple `#7b61ff`
  (the captain), C amber `#f5a524`**, white bold letter on a rounded square tile (~90 px, smaller in rows).

## TTS notes
- Letters are spoken spaced ("A B", "B C", "A B C", "B A B B C", "C A B"). If `--check` hears "a" (article) for A, "be"
  for B, or "see/sea" for C, or drops a letter, reword minimally (e.g. "the piece A B C") and list the change.
- No line starts with a bare letter (checked). Keep it that way when rewording.
- "f of n minus one" etc.: on screen as `f(n-1)`; captions keep the words (fine).

## Global rules
- Never show 1278, a ✓ on the 1278 chip, or the sequence values 6, 13, 28, 60, 129, 277, 595 (as f values) before
  their lines in sol1. The answer first appears on sol1-run L4 (its own line). The lead-in L3 shows `595 + 554 + 129 =`
  with the result box EMPTY until L4.
- Before the pause (intro, question, asked, try1): no pieces, no captains, no recursion, no seats, no "A B C" grouping
  hint. The asked-scene example is B A B B C (deliberately not containing A B C).
- Never show the variant's answer 81, its pieces (B, A B, C A B) or its sequence before variant-answer. The variant and try2
  cards show only the variant question (no choices). (verify.py asserts 81 is not among any number shown earlier.)
- Shown == said: the numbers per line below are the full set of NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained: write
  `3 + 2 + 1 = 6` and `f(3) = 6` as two rows. No fractions needed; never `\tfrac`.
- Answer reveals (sol1-run L4, sol2 L6, variant-answer L5): chime at the END of the line; strong motion beat only on
  sol1-run L4 and variant-answer L5.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a 10-tile word **B A B B C B B A B B** centered (y ≈ 420, tiles ~120 px), with small arrows A→B (A to the tile on
its right) and B→C (B into the C on its right) in thin grey. A yellow sticky note at upper right, handwritten style:
"Lorna: 683 words" (683 big). On "Would you trust her count?" a "?" stamp pops beside the note.
Numbers: 683. The full question card + choice row arrive in the next scene (by ~6–8 s).

### question, 5 lines
On L1 ("Hi, I'm Vantee.", ~5 s) the word tiles shrink to the top (y ≈ 150, scale 0.6), and the **full prompt card AND the
choice row (5 value chips) appear together at once**, so the whole question + choices are on screen by ~7 s. Narration then reads them.
- L2: highlight "\(10\) letters" and "A, B and C" in the card. Numbers: 10.
- L3: highlight "Every A must be immediately followed by a B" (draw the A→B arrow on the top word's A tiles).
- L4: highlight "every C must come immediately after a B" (B→C arrow on the C tile) and "How many".
- L5: each chip pulses as its value is read: 595, 683, 1024, 1278, 2745 (no letters).

### asked, 2 lines
Right panel "What we know".
- L1: row "Letters may repeat; not all three needed". Then a row of 10 purple B tiles with a green ✓. Numbers: 10.
- L2: three mini words: **B A B B C** ✓ green, **C B** ✗ red (C has no B before it), **B A** ✗ red (A has no B after it).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-teams (chapter "Solution 1: captains and pieces"), 5 lines
- L1: top word **B A B B C B B A B B** again; arrows A→B and B←C light up (each A points right to its B, each C points
  left to its B).
- L2: each A and each C slides to hug its B; a small crown appears on every B (captain). Rounded team outlines form
  around each B's group. The word B A B B C B B A B B splits as **B · AB · BC · B · B · AB · B** (7 pieces).
- L3: one large captain B center, a dashed seat on its left ("A?") and right ("C?"); four quick toggles: neither, A in front,
  C behind, both.
- L4: four piece cards in a row: `B`, `A B`, `B C`, `A B C`, with length badges 1, 2, 2, 3 under each. Numbers: 4, 1, 2, 2, 3.
- L5: the top word splits into its team outlines (7 pieces), with a note "one way only". No new numbers.

### sol1-rule, 4 lines
- L1: title row `f(n)` = "good words with n letters"; a long empty slot strip labelled n with the FIRST slot highlighted.
- L2: three branches (first piece → what's left): `B` → `f(n-1)`; `A B` or `B C` → `f(n-2)`; `A B C` → `f(n-3)`.
  Numbers: 1, 2, 3 (as n−1, n−2, n−3).
- L3: big rule row `f(n) = f(n-1) + 2f(n-2) + f(n-3)`. Numbers: 2.
- L4: the `2` glows and two arrows point to the cards `A B` and `B C`. Numbers: 2.

### sol1-start, 3 lines
A table (left) with columns n | f(n), filling in as said.
- L1: rows `f(0) = 1` (tag "empty word") and `f(1) = 1` (tile B). Numbers: 0, 1.
- L2: tiles BB, AB, BC; row `f(2) = 3`. Numbers: 2, 3.
- L3: row `3 + 2 + 1 = 6` (with `f(2) + 2f(1) + f(0)` above it in small grey), then the six words appear as tile rows:
  BBB, ABB, BAB, BBC, BCB, ABC, with a ✓ count "6"; row `f(3) = 6`. Numbers: 3, 2, 1, 6.

### sol1-run, 4 lines
Table continues.
- L1: rows `6 + 6 + 1 = 13` → `f(4) = 13`; `13 + 12 + 3 = 28` → `f(5) = 28`. Numbers: 6, 1, 13, 12, 3, 28.
- L2: `f(6) = 60`, `f(7) = 129`, `f(8) = 277`, `f(9) = 595` (each as it's said). Numbers: 60, 129, 277, 595, 9.
- L3: row `595 + 554 + 129 =` with an EMPTY answer box; small grey note `554 = 2 × 277` under it (allowed exception to shown == said: it explains 554). Numbers: 10, 595, 554, 129.
- L4: box fills `1278`; `f(10) = 1278`; the 1278 chip turns green ✓. Strong beat + chime. Numbers: 1278.

### sol2 (chapter "Solution 2: seats around the B's"), 7 lines
New visual: a row of purple B tiles, each flanked by two dashed seat circles (left seat teal "A", right seat amber "C").
- L1: one B tile with its two seats. Numbers: 2.
- L2: the left seat fills with A, the right with C, then empties (any seats you like). Between two neighbouring B's the
  order is B [C] [A] B (draw it once).
- L3: 5 B's with 10 seats; 5 seats fill (any example); row `C(10, 5) = 252` shown as "choose 5 of 10 = 252".
  Numbers: 5, 10, 5, 252.
- L4: 3 B's / 6 seats vs "need 7" (red ✗); then a table "B's | seats | choose | count" starting: 4 | 8 | 6 | 28; add the
  5 | 10 | 5 | 252 row from L3. Numbers: 3, 6, 7, 4, 8, 28.
- L5: rows 6 → 495, 7 → 364, 8 → 120, 9 → 18, 10 → 1 (count column only; leave the seats/choose cells blank for these rows). Numbers: 6, 10, 495, 364, 120, 18, 1.
- L6: sum row `28 + 252 + 495 + 364 + 120 + 18 + 1 = 1278` (all parts equal, OK) with the 1278 in green. Numbers: 7, 1278.
- L7: "When to use it" pill: "One letter is the anchor for all the others". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its value (no letters). Active card full opacity, others dimmed.
- L1–L2 (683): sticky note "Lorna: 683" returns; the three cards `B`, `A B`, `B C`; then the `A B C` card appears with a
  red "missing" tag. Her rule row `f(n-1) + 2f(n-2)` beside the full rule, the missing `+ f(n-3)` circled red.
  Don't show her sequence (its values aren't said), just the rule and 683.
  Numbers L1: 683. L2: 3, 1, 2 (the rule rows are an allowed exception: they restate the sol1 rule).
- L3 (595): the table row `f(9) = 595` highlighted, arrow "one step early". Numbers: 595, 9.
- L4 (2745): row `f(11) = 2745` below the table, arrow "one step too far". Numbers: 2745, 11.
- L5 (1024): row `2^{10} = 1024` and a strip of 10 slots each with "2 choices?" Numbers: 1024, 2, 10.

### variant (chapter "Your turn: a new rule"), 2 lines
Variant card: "An 8-letter word uses only the letters A, B and C. Every A must be immediately followed by a B, and every C must be immediately
followed by an A. How many such words are there?" L1 highlights the A rule, L2 the C rule. Numbers: 8. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A new rule: the answer"), 5 lines
- L1: arrows C→A→B; piece cards `B`, `A B`, `C A B`.
- L2: length badges 1, 2, 3 under them; rule row `h(n) = h(n-1) + h(n-2) + h(n-3)`. Numbers: 1, 2, 3.
- L3: table `h(0) = 1`, `h(1) = 1`, `h(2) = 2` (tiles BB, AB), then `h(3) = 4`, `h(4) = 7`, `h(5) = 13`, `h(6) = 24`.
  Numbers: 1, 2, 4, 7, 13, 24.
- L4: `h(7) = 44`, then `h(8) =` with an EMPTY box. Numbers: 44, 8.
- L5: box fills `81` (green, chime). Numbers: 81.

### recap (chapter "Recap"), 3 lines
- L1: card "Letters stuck to a neighbor? Count pieces, not letters." No numbers.
- L2: card "Find the pieces → sort by the first piece → build up from small counts." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until next puzzle time!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Is 683 Right?"** (683 in red). Figure: the colored tile word
**B A B B C B B A B B**, big, with the A→B and B→C arrows. Never 1278, no choice row, no pieces/teams.

## Title + thumb options (picked: 1)
1. `A Needs B, C Needs B: How Many Words? | AMC 10 Counting` (55) + thumb "Is 683 Right?"
2. `Lorna Counted 683 Words. Trust Her? | AMC 10 Counting` (53) + thumb "Every A Wants a B"
3. `10-Letter Words Where Every A Needs a B | AMC 10 Counting` (57) + thumb "Trust 683?"
4. `Letter Rules: Every A, Then a B | AMC 10 Counting` (49) + thumb "How Many Words?"
5. `Count Words With A-B and B-C Rules | AMC 10 Counting` (52) + thumb "Lorna Says 683"
Why 1: it states the rule a searcher types ("how many words A B C every A followed by B"); 2 leads with a name nobody
searches for. Title and thumb share no words.

## meta.json
Written at `videos/2026-12-15-every-a-needs-b/meta.json` (no chapters: add them from tts.py).
