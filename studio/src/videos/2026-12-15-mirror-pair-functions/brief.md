# Builder brief: 2026-12-15-mirror-pair-functions

Question `amc_practice_amc10_mixed_template:c2-051` (AMC 10, level 5): how many functions f from {1, …, 10} to itself satisfy
f(f(n)) = n and f(11 − n) = 11 − f(n) for every n? Choices A 26, B 81, C 142, **D 312** (correct_index 3), E 832.
**Answer 312 (D).** Variant: {1, …, 8}, f(f(n)) = n, f(9 − n) = 9 − f(n), and f(n) ≠ n → **25**.
`verify.py` asserts every number below (involution search checked against plain brute force on 2, 4, 6 numbers;
`python3 verify.py --full` also brute-forces all 8^8 functions for the variant, ~30 s). 59 narration lines, `caption_digits: true`.
Contract: `narration.json` + `verify.py`: don't change maths or meaning; reword only for TTS and list every reworded line.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, only for the vnt repo).

Hook pattern: **which is bigger / guess first** (assigned): "Is this count closer to 26, or to 832?" Paid off in
`sol1-answer` L3 (312 − 26 = 286 < 832 − 312 = 520). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Duplicate check: nearest videos are `2026-12-15-four-step-loops` (f(f(n)) = 13 − n: 4-loops), `2026-12-15-swap-pairs-functions`
(f³ = f, no fixed points) and `2026-12-01-swap-twice-function`: different problems and tricks. four-step-loops draws partner
pairs as vertical **dominoes**; this video uses a **mirror row + coloured pair cards** instead, so the two don't look alike.

## Title / thumb (one unit)
- Title: `Closer to 26 or 832? | AMC 10 Counting Functions` (48 chars).
- **Thumb hook: "2 Rules, 10 Numbers"** (96 px; "2 Rules" in purple `#7b61ff`, rest `#333`). Chip "AMC 10 Practice".
  Figure: the mirror row (chips 1–10, dashed mirror line, nested partner arcs, see below) big across the lower 60 %, and the two
  rules in KaTeX (≥ 72 px) above it: `f(f(n)) = n` and `f(11-n) = 11-f(n)`. No 312, no choice row, no captions, no arrows of an
  example function. Shares no key word with the title.
- Pairs considered: (1) "Closer to 26 or 832? | AMC 10 Counting Functions" / "2 Rules, 10 Numbers" (chosen);
  (2) "f(f(n)) = n Plus a Mirror Rule | AMC 10 Counting Functions" / "Closer to 26 or 832?";
  (3) "Two Rules, Ten Numbers: How Many f? | AMC 10 Counting" / "Mirror Pairs?";
  (4) "Swap the Pairs, Count the Functions | AMC 10 Counting" / "Not 26!";
  (5) "Mirror Pairs Trap: Not 832! | AMC 10 Counting Functions" / "How Many f?".
  (1) beat (2): it is the intro's exact guess-first question with two real numbers from the choices, readable in ~20 chars;
  the equations go in description line 1 where search reads them. Query test: "AMC 10 counting functions" (title),
  "f(f(n)) = n how many functions" and "f(11-n) = 11-f(n)" (description line 1).

## Visual language (whole video)
- **Mirror row**: 10 round chips (96 px, digits 56 px), centres x = 240 + 160·(n − 1) (1 → 240 … 5 → 880, 6 → 1040 … 10 → 1680),
  y = 460 (move the row as a scene needs, keep the spacing). **Mirror line**: vertical dashed grey line at x = 960 (exactly between 5
  and 6, so every partner pair is a true reflection). **Partner arcs** above the row, nested (1–10 outermost … 5–6 innermost),
  each in its pair colour; they never cross.
- **Pair colours** (same everywhere, incl. traps/sol2): {1,10} green `#0cc281`, {2,9} purple `#7b61ff`, {3,8} orange `#f59e0b`,
  {4,7} blue `#3b82f6`, {5,6} pink `#ec4899`.
- **Pair cards**: rounded capsules 220×110 holding "1 · 10" etc. in the pair colour, centres x = 360, 660, 960, 1260, 1560, y = 330.
  **Home** = a curled self-loop arrow on top of a card; **swap** = a double-headed arrow between two cards.
- Function arrows on the mirror row: f-arrows curve **above** the row, "return" arrows (rule one) curve **below** it.
- Rules strip (top, KaTeX ≥ 56 px) whenever the rules matter: `f(f(n)) = n` and `f(11-n) = 11-f(n)`.
- Error `#ef4343` for trap cards; success `#21c45d` for the answer. Math ≥ 48 px; `\dfrac` not `\frac`.

## Global "never show X before line Y"
- **312** never highlighted / drawn as a result before `sol1-answer` L2 (it's choice D on the question card: fine, no highlight).
  Chime at the END of sol1-answer L2.
- In `intro`, the 26 – 832 number line has NO marker at 312 (a "?" floats above the line's centre, not on a tick).
  The 312 marker and the braces 286 / 520 appear only on `sol1-answer` L3.
- Case results only on their own line: 32 (cases L1), 10 (L2), 160 (L4), 5 (L5), 3 (L6), 8 (L7), 120 (L8).
- No example arrows (1 → 3) before `sol1-pairs` L3.
- Variant: 12 only from `variant-ans` L2, **25** only on `variant-ans` L4 (answer badge + chime at its end).
- Sol2 table rows appear one per line (6 on L1, 20 on L2, 76 on L3, row-5 expression on L4, = 152 + 160 = 312 on L5).

## Scenes
**intro** (figure from frame 0; ≤ 8 s). L1: rules strip + small mirror row (no arcs yet) on top; below, a horizontal number line
0 → 900 (x 260 → 1660) with ticks/chips **26** and **832** (both neutral grey/purple) and a "?" above the middle. L2: both chips get
a small red "trap" tag ("Both are traps"). Keep the full question card up by ~8–10 s (question L1).

**question**: question card: "How many functions f: {1,…,10} → {1,…,10} satisfy" + the two rules (KaTeX, one per row) + choice
row A 26 · B 81 · C 142 · D 312 · E 832 (L4 lights A–C, L5 lights D–E as read). L6 "Hi, I'm Vantee." no new visual.

**asked**: L1 mirror row 1–10 with a single grey arrow from one chip to some chip and the label "each n → one number from 1 to 10"
(use 4 → 9 as the neutral example; don't use 1 → 3). L2 highlight rule one: show n → m → back to n (two arrows, "use f twice =
back home"). L3 highlight rule two; mirror line + nested partner arcs draw in; label "partners add to 11".

**try1**: pause card, `<Countdown seconds={5}>`, question card visible.

**sol1-pairs**: L1 mirror row with dashed mirror line. L2 the five arcs draw one by one as each pair is read, coloured; "5 pairs"
pill on "Five pairs". L3 green arrow 1 → 3 above the row, then its mirror image 10 → 8 draws (same arc, reflected across x = 960),
with a small KaTeX note `f(10) = 11 - f(1) = 11 - 3 = 8`. L4 the row condenses into pair cards; a thick arrow card {1·10} → card
{3·8}; pill "f moves whole pairs".

**sol1-back**: on the mirror row again (or cards with numbers visible): L1 return arrow 3 → 1 below the row + KaTeX
`f(f(1)) = 1 \Rightarrow f(3) = 1`. L2 return arrow 8 → 10 + `f(8) = 10`. L3 switch to the 5 pair cards: two icons side by side:
"stays home" (self-loop on a card) and "swaps with ONE other pair" (double arrow between two cards).

**sol1-ways**: left half: card {1·10} enlarged. L1 just the card. L2 two mini-diagrams: (a) 1 ↺, 10 ↺ "stay put"; (b) 1 ⇄ 10
"flip"; counter "2 ways". Right half: L3 cards {1·10} and {3·8}. L4 two mini-diagrams: (a) 1 → 3, then the forced arrows 10 → 8,
3 → 1, 8 → 10 fade in grey with the tag "forced"; (b) 1 → 8, forced 10 → 3, 8 → 1, 3 → 10. Counter "2 ways".

**sol1-cases**: right: a 3-row table (KaTeX ≥ 48 px, no wrapping, ends before x ≈ 1880):
| 0 swaps | `2^5 = 32` |
| 1 swap  | `10 \cdot 2 \cdot 2^3 = 160` (show `\dfrac{5\cdot4}{2} = 10` on L2 and `2 \cdot 8` grouping on L3/L4) |
| 2 swaps | `5 \cdot 3 \cdot 8 = 120` |
Left: the 5 pair cards illustrate each case: L1 all five with self-loops; L2 two cards (e.g. {2·9} and {4·7}) joined by a double
arrow, others with self-loops; L5 card {5·6} gets a self-loop ("home"), L6 card {1·10} sends three dashed candidate arrows to
{2·9}, {3·8}, {4·7} ("3 ways"), then one is kept and the last two cards pair up automatically; L7 "2 · 2 · 2 = 8"; L8 row result.
L9 red note "3 swaps → 6 pairs ✗ (only 5)".

**sol1-answer**: L1 `32 + 160 + 120` under the table. L2 `= 312` Answer badge, choice D chip turns green (chime at line end).
L3 the intro number line returns: tick 312 drops in; green brace 26 → 312 labelled 286, red brace 312 → 832 labelled 520.

**sol2-idea**: 5 pair cards in a column on the left, the top one ({1·10}) highlighted. Branch tree to the right: L2 branch
"stay home: 2 ways × (count for the other pairs)"; L3 branch "swap: (pick a partner) × 2 × (count for the pairs left)".
Optional summary formula under it (KaTeX): `a_k = 2a_{k-1} + (k-1)\cdot 2\cdot a_{k-2}` with "home" / "swap" labels over the two
terms (labels in words matter more than the symbols).

**sol2-table**: table "pairs | count" (KaTeX). L1 row 1: `2`; row 2: `2\cdot2 + 1\cdot2 = 6`, plus (left, small but ≥ 48 px
digits) the six functions on 1–4 as f(1)f(2)f(3)f(4) strips: 1234, 4231, 1324, 4321 (both home) and 2143, 3412 (swap).
L2 row 3: `2\cdot6 + 2\cdot2\cdot2 = 20`. L3 row 4: `2\cdot20 + 3\cdot2\cdot6 = 76`. L4 row 5: `2\cdot76 + 4\cdot2\cdot20`.
L5 `= 152 + 160 = 312` (green). L6 pill "big set → one quick step per pair".

**traps** (red trap cards, one per line, each shows its sum):
L1 **A 26** = `1 + 10 + 15` with sub-labels under the terms "0 swaps / 1 swap / 2 swaps" and the tag "no choices inside".
L2 **B 81** = `1 + 10\cdot2 + 15\cdot2\cdot2 = 1 + 20 + 60` (tag "home pairs ×1 ✗").
L3 **C 142** = `32 + 10\cdot8 + 15\cdot2 = 32 + 80 + 30` (tag "swaps ×1 ✗").
L4 **E 832** = `2^5 \cdot 26 = 32 \cdot 26`. L5 under it: two swapped cards with "2 ways, not 2 × 2 = 4".

**variant**: mirror row 1–8, chips x = 400 + 160·(n − 1) (1 → 400 … 8 → 1520), mirror line at x = 960, arcs {1,8} {2,7} {3,6}
{4,5}; rules strip: `f(f(n)) = n`, `f(9-n) = 9-f(n)` (L1), then `f(n) \ne n` added on L2 in purple.
**try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
**variant-ans**: L1 a home pair: "stay put" mini-diagram crossed out red, "flip" kept → "1 way". L2 row `0 swaps: 1`,
`1 swap: 6 \cdot 2 = 12`. L3 row `2 swaps: 3 \cdot 2 \cdot 2 = 12`. L4 `1 + 12 + 12 = 25` answer badge (chime at line end).

**recap**: L1 key-idea card "First: what does f do to the pairs?" (pair cards with one home loop and one swap). L2 "Then: choices
inside each pair (2) and between swapped pairs (2)". L3 SignOff "Now go try the variant again without me!".

SFX: copy the two sfx files + `FREESOUND-CREDITS.md` into `public/2026-12-15-mirror-pair-functions/sfx/`; chime on the two answer
reveals (end of line), quiet tick per countdown second.
