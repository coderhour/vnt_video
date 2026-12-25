# Builder brief: 2026-12-24-power-hundred-mod-1001

Question `amc_practice_amc10_number_theory_template:c1-422` (AMC 10, level 4): remainder of 2^100 divided by 1001 = 7 · 11 · 13.
Choices A 2, B 53, C 443, D 562, E 947. Answer **562 (choice D)**. Variant: 2^90 divided by 1001 → **155**.
`verify.py` asserts every number below. Contract: `narration.json` (60 lines, 17 scenes, 6 chapters). App-first: meta has `"mp4": "pending"`; do NOT render an mp4.
In `videos/<slug>/meta.json` replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **surprise** (true: 2^100 has 31 digits). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

Title + thumb pairs: (1) CHOSEN "2^100 ÷ 1001 in Three Tiny Loops | AMC 10 Number Theory" / **"31 Digits. No Calculator?"**;
(2) "A 31-Digit Number, Three Clues | AMC 10 Remainders" / "2^100 ÷ 1001?"; (3) "Think It's 947? One Clue Is Missing | AMC 10" / "Check All Three!";
(4) "Why 1001 Is a Friendly Number | AMC 10 Remainders" / "2^100 = Huge"; (5) "One Hundred Doublings, One Remainder | AMC 10" / "What's Left Over?".
(1) beats (2): it holds the exact expression a parent or kid types, and the thumb adds a new fact with no shared words.

## Global rules
- 562 appears only in the neutral choice row until s1-jump L4. No green or highlight on choice D before then. No complete candidate list before that line.
- 155 never appears before variant-sol L4.
- Never print the digits of 2^100 in the intro/question (the voice promises not to write one). Use 31 blank digit boxes. Real digits are allowed only on the Thumb.
- Voice says "leaves"; on screen use arrows "→ leaves 2" or a "÷7 → 2" chip. No \equiv, no "mod". Never write 2^10 = 23; write "2^10 = 1024 → leaves 23".
- Color per divisor, everywhere: 7 = teal #0cc281, 11 = purple #7b61ff, 13 = orange #f59e0b (dark text on it). Red #ef4343 only for a fail, green #21c45d only for pass/answer (always add ✓ / ✗, since teal and green are close).
- KaTeX ≥ 48 px, stage above y ≈ 860, captions own the bottom.

## Core figure A: header
`2^{100} \div 1001 \to \text{remainder ?}` large at the center in intro (y ≈ 330), small header (y ≈ 110) later. Under it in the intro: 31 empty digit boxes in one row (48 px wide, 6 px gap, total 1668 px, x from 126 to 1794, y ≈ 520), label "31 digits".

## Core figure B: loop wheel
Nodes evenly spaced on a circle, step 1 at the top, going clockwise, arrows "×2" between neighbours and from the last node back to the first.
Center (620, 480), radius 250, node circles r = 46 with the remainder at 48 px, a small step number outside each node (≥ 28 px, radius 325).
- ÷7, 3 nodes: 2, 4, 1
- ÷11, 10 nodes: 2, 4, 8, 5, 10, 9, 7, 3, 6, 1
- ÷13, 12 nodes: 2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1
Node angle for step k of n (screen coordinates): x = 620 + 250·sin(2π(k−1)/n), y = 480 − 250·cos(2π(k−1)/n).
Right panel (x from 1060 to 1840): divisor title, the division row (100 = …), result chip. Finished clue chips dock top right at y ≈ 110: "÷7 → 2", "÷11 → 1", "÷13 → 3".

## Core figure C: jump line
Horizontal track of jump cards, 8 slots, centers x = 190 + 220·j (j = 0..7), y ≈ 430, cards 180 × 110. Card number on top, "÷13 → r" chip below (y ≈ 540). Arcs "+77" between cards.
Numbers: 23, 100, 177, 254, 331, 408, 485, 562; ÷13 remainders: 10, 9, 8, 7, 6, 5, 4, 3.

## Scenes
**intro** (≤ 8 s; figure A from frame 0). L0 the 31 boxes light up left to right. L1 "remainder ?" pulses; boxes stay empty.

**question** Full question card up by ~8 s: "What is the remainder when 2^{100} is divided by 1001 = 7 · 11 · 13?". L0 underline 2^{100}, 1001. L1 color 7, 11, 13. L2 choices A, B, C enter in order, neutral. L3 choices D, E. L4 no change (name line).

**asked** L0 `2 × 2 × 2 × … × 2` with bracket "one hundred 2s", then a "− 1001 again and again" tag. L1 a bar 0 … 1000 labelled "remainder" with "?" (no marker position).

**try1** PauseCard, Countdown seconds=5, question visible.

**s1-plan** L0 the 1001 block splits into three colored blocks 7, 11, 13. L1 a card `1001 = 7 × 143 = 11 × 91 = 13 × 77` (all exact). L2 "2^{100}" and "our answer" side by side, same three chips "÷7 → ?", "÷11 → ?", "÷13 → ?", joined by "same".

**s1-seven** L0 title "÷7: double, keep the remainder". L1 wheel nodes appear on words; at the third show `8 = 7 + 1 → 1`; return arrow. L2 `100 = 33 × 3 + 1`. L3 highlight step 1 (value 2), chip "÷7 → 2" docks.

**s1-eleven** L0 10-node wheel fills in quickly, one node at a time; side example `16 = 11 + 5 → 5` at step 4. L1 `100 = 10 × 10`, highlight step 10 (value 1), chip docks.

**s1-thirteen** L0 12-node wheel, then `100 = 8 × 12 + 4`. L1 highlight step 4, `2^4 = 16 = 13 + 3 → 3`, chip docks. All three chips visible.

**s1-match** L0 enlarge three clue chips, then row 1, 12, 23 with "+11" arrows (each leaves 1 by 11). L1 chips "÷7 → 1, 5, 2" under them; 23 gets ✓ for teal and purple. L2 `77 = 7 × 11`, one arc from 23 to "+77", with "÷7 stays 2" and "÷11 stays 1".

**s1-jump** Figure C. L0 only card 23 with "÷13 → 10", target chip "want 3". L1 `77 = 78 − 1 = 6 × 13 − 1`. L2 seven +77 arcs hop one by one; show the ÷13 chips 10, 9, 8, 7, 6, 5, 4, 3 with the cards still BLANK after 23 (the last number is the answer). L3 `7 × 77 = 539`. L4 `23 + 539 = 562` on the spoken number, last card fills, choice D turns green, chime at line END; the middle cards may fill now. L5 `562 + 1001 = 1563` greyed "too big".

**s2-square** (chapter "Solution 2: Square and shrink") Ladder on the left: rows 2^{10}, 2^{20}, 2^{40}, 2^{60}, 2^{100}, with "leaves" boxes; working on the right. Start with all boxes empty.
L0 `2^{10} = 1024 = 1001 + 23` → 23. L1 rule card: `1024 × 1024 = (1001 + 23) × 1024`, "1024 → swap for 23". L2 bracket the 1001 part "multiple of 1001". L3 `23 × 23 = 529` → 529 (label "2^{10} × 2^{10} = 2^{20}"). L4 `529 × 529 = 279{,}841` (label "2^{20} × 2^{20} = 2^{40}"). L5 `279 × 1001 = 279{,}279`, then `279{,}841 − 279{,}279 = 562` → 562 in the 2^{40} box.

**s2-one** L0 `2^{40} × 2^{20} = 2^{60}`. L1 `562 × 529 = 297{,}298`. L2 `297 × 1001 = 297{,}297`, difference 1 (the scene's one strong beat). L3 2^{60} box → 1; `2^{60} × 2^{40} = 2^{100}`. L4 `1 × 562 = 562`, D green ✓, soft chime at line end. L5 tip card "1024 is close to 1001".

**traps** (chapter "Common traps") Table: columns choice, ÷7, ÷11, ÷13; pinned target row "need 2, 1, 3". Reveal each row on its line; the first failing cell turns red ✗, passing cells before it green ✓. Fill the cells after the first fail in grey.
A 2 → 2 ✓, 2 ✗, (2). B 53 → 4 ✗, (9), (1). C 443 → 2 ✓, 3 ✗, (1). E 947 → 2 ✓, 1 ✓ (L4), then 11 ✗ (L5).
Workings beside the table: `53 = 7 × 7 + 4`; `443 = 11 × 40 + 3`; `947 = 13 × 72 + 11`. No D row until the end of L5 (optional: D 562 → 2, 1, 3 all ✓).

**variant** L0 card "2^{90} ÷ 1001 → remainder ?" with 90 highlighted. L1 three small wheels (3, 10, 12 steps) with no landing highlight. **try2** PauseCard seconds=5 with the variant card.

**variant-sol** L0 `90 = 30 × 3`, `90 = 9 × 10`, chips "÷7 → 1", "÷11 → 1". L1 `90 = 7 × 12 + 6`, 13-wheel highlight step 6 (value 12), chip "÷13 → 12". L2 card 1 with ✓ teal ✓ purple, "+77" arc. L3 "1 → 1 ✗", card 78 = 6 × 13 "→ 0 ✗". L4 card 155 = 11 × 13 + 12 "→ 12 ✓". L5 three ✓ chips, green "remainder 155", chime at line END.

**recap** L0 three icons in a row: "1001 = 7 · 11 · 13" → "÷7 → 2, ÷11 → 1, ÷13 → 3". L1 "562 fits all three" (between 0 and 1000). L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "31 Digits. No Calculator?" at 96 px, "31 Digits." in purple. Figure: `2^{100}` huge (≥ 200 px) over a "÷ 1001" pill and a dashed "?" box;
behind or below it a pale one-line ribbon of the real digits 1267650600228229401496703205376 (decoration). Never 562, no choices, no loops.
Check at scale 0.25.
