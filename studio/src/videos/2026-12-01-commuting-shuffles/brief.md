# Builder brief: 2026-12-01-commuting-shuffles

Question `amc_practice_amc10_counting_template:c2-039`: S = the 24 one-to-one functions {1,2,3,4}→{1,2,3,4}. How many ordered pairs (σ,τ) with σ(τ(x)) = τ(σ(x)) for all x?
Choices A 96, B 105, **C 120** (correct_index 2), D 144, E 576. `verify.py` passes (brute force 120; shape table; renaming fact; variant on 5 numbers = 840).
59 narration lines, `caption_digits: true`. Hook pattern: **surprise** (as assigned: a swap and a 4-step cycle don't commute: 1 ends at 3 one way, at 1 the other way).
Sign-off: "Happy solving!" (`<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />` on recap L3). No bank figure.
Duplicate check: no existing video uses this problem or the commuting-pairs/cycle-shape trick (closest: `2026-11-30-three-share-a-cycle`, a cycle-probability problem, different question).

## Visual language
- "Arrow picture" = numbers as round chips (r ≈ 44, number ≥ 48 px) with arrows to σ(x); a fixed point = a small loop arrow on the chip.
- Colours: σ arrows primary green #0cc281; τ / renaming secondary purple #7b61ff; traps red #ef4343; correct green #21c45d.
- Standard 4-dot layout (used in intro, sol1-arrows, 4-cycle): centre (960, 450), radius 190: 1 top (960,260), 2 right (1150,450), 3 bottom (960,640), 4 left (770,450). Clockwise 1→2→3→4.
- Write σ, τ in KaTeX (`\sigma`, `\tau`), ≥ 56 px. Stage above y ≈ 860; rows end before x ≈ 1880.

## Scenes
**intro** (L1–2, ≤ 8 s, figure from frame 0): two copies of the 4-dot circle side by side (centres x≈560 and x≈1360, radius 150, y≈430).
L1: left copy labelled "swap, then step": a token starts on 1, hops to 2 (swap 1↔2 arrow, purple), then steps 2→3 (green step arrow); ends on **3**.
Steps go dot to dot (no smooth path through empty space). L2: right copy "step, then swap": token 1 → 2 (step) → 1 (swap); ends on **1**. Big "≠" between the two end chips (3 vs 1).
(Check: σ = swap, τ = step; swap∘step(1) = 1, step∘swap(1) = 3. verify.py asserts both.)
**question** (L3–9): full question card by ~8 s: L3 "24 one-to-one functions {1,2,3,4} → {1,2,3,4}"; L4 small example shuffle drawn as a 2-row mapping
1 2 3 4 → 2 1 4 3 ("no repeats"); L5 "How many ordered pairs (σ, τ)…"; L6 `\sigma(\tau(x)) = \tau(\sigma(x))` for every x (Mark-sweep it);
L7–8 choice row A 96 · B 105 · C 120 · D 144 · E 576, highlight each as read. L9 name line, no change.
**asked** (L10–11): L10 two slot chips `σ` and `τ` with "order matters" and "may be equal"; L11 two mini flow rows: `x →τ→ →σ→` and `x →σ→ →τ→` with `=` between.
**try1** (L12): pause card, `<Countdown seconds={5}>`, question + choices visible.

**sol1-arrows** (chapter "Solution 1: arrow pictures", L13–17): L13 draw σ = 1→2→3→1, 4 loop (3-cycle) on the 4-dot layout as an example arrow picture
(arrows grow one at a time). L14 highlight one arrow a→b (1→2) and show chips `a`, `b`. L15 right panel rows:
`\sigma(\tau(a)) = \tau(\sigma(a))`, then `= \tau(b)` (two rows, don't skip). L16 row `\sigma:\ \tau(a) \to \tau(b)`; the arrow a→b gets a purple twin τ(a)→τ(b).
L17 demo: rename by τ = turn one step (1→2, 2→3, 3→1, 4→4): the number labels slide to their new chips, the arrows stay — picture identical, green ✓ "same picture".
(This τ is a rotation of the 3-cycle, a real keeper.) Keep a small card "τ works ⇔ renamed picture = same picture" pinned top-right from L17 into sol1-keepers.
**sol1-shapes** (L18–24): build a 5-row table on the left (x 120–1000), one row per shape, mini arrow-picture icon + label + count column:
do nothing (4 loops) | one swap | two swaps | three-cycle | four-cycle. L19: row 1 count `1`. L20: `\binom{4}{2} = 6` written as "pick the pair: 6". L21 `3` (1's partner: 2, 3 or 4).
L22 `4 \times 2 = 8`. L23 `3! = 6` written "3 × 2 × 1 = 6". L24 sum row `1+6+3+8+6 = 24` with green ✓.
**sol1-keepers** (L25–33): add a second column "renamings that keep it" to the same table, filled row by row; each row's big picture shown on the right (x 1100–1840):
L26 four loops → `24`. L27–28 swap 1↔2 + loops 3, 4: highlight the pair {1,2} (τ keeps it or flips it: ×2) and the loops {3,4} (stay or trade: ×2) → `2 × 2 = 4`.
L29–30 swaps 1↔2, 3↔4: show "keep pairs / trade pairs: 2", then "flip inside each: 2 × 2" → `2 × 4 = 8`.
L31–32 triangle 1→2→3 (positions (960,280), (1130,580), (790,580)) + loop at 4 to the side (1300,430): show the three rotations as ghosts → `3`; L32 end: a flip shown in red with
the arrows reversed and a red ✗. L33 square 1→2→3→4: four rotations → `4`; a flip ghost in red ✗ ("arrows reverse").
**sol1-total** (L34–37): third column "shuffles × renamings": L35 fill `1×24`, `6×4`, `3×8`, `8×3`, `6×4`, one per phrase; L36 each product becomes `24`
(five 24s, green), row `24 \times 5 = 120`. Don't show 120 before L36. L37 `<Answer>` C 120, chime at END of L37.

**sol2** (chapter "Solution 2: every row is 24", L38–44): L38 the five `24`s glow. L39 the swap 1↔2 picture centre; 24 τ chips in a 4×6 grid fly out. L40–41 they land
in 6 columns, one per swap picture ({1,2}, {1,3}, {1,4}, {2,3}, {2,4}, {3,4}), 4 chips per column (fill column by column, not all at once).
L42 row `6 \times 4 = 24`, then "same for every shape: shuffles × keepers = 24". L43 row `5 \text{ shapes} \times 24 = 120`. L44 tip card "Lots of shuffles? Count the shapes."
**traps** (chapter "Common traps", L45–50): one red card per wrong choice, with its sum, highlight the choice chip being discussed:
E 576: `24 \times 24 = 576` "no rule". D 144 (L46–47): `24+24+24+24+\mathbf{48} = 144`, with `6 \times 4 \to 6 \times 8` and a square flip with reversed arrows ✗.
A 96: `24 \times 4 = 96` "a shape left out (e.g. do nothing)". B 105 (L49–50): `(\sigma,\tau)` ↔ `(\tau,\sigma)` pairing arrows; `\text{pairs in twos} + 24 = \text{even}`, "105 is odd ✗".
**variant-q** (chapter "Your turn: a variant", L51–52): `\{1,2,3,4,5\} \to \{1,2,3,4,5\}`, "120 shuffles", "How many ordered pairs commute?" (no choices).
**try2** (L53): pause card, `<Countdown seconds={5}>`.
**variant-a** (L54–56): list the 7 shapes as rows `5`, `4+1`, `3+2`, `3+1+1`, `2+2+1`, `2+1+1+1`, `1+1+1+1+1` (two columns, appear as spoken);
L56 `7 \times 120 = 840`, green answer badge 840, chime at END of L56.
**recap** (chapter "Recap", L57–59): L57 card: arrow picture + "τ commutes with σ ⇔ renaming by τ keeps σ's picture"; L58 card "each shape → 24 pairs (n! in general) → count the shapes"; L59 SignOff "Happy solving!".

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook (96 px): **"Same Either Way?"** (shares no key word with the title "24 Shuffles: Which Pairs Commute? | AMC 10 Counting").
- Figure, big: the intro's two 4-dot circles (radius ≈ 150) labelled `\sigma\tau` and `\tau\sigma` with a big purple "=?" between. No answer, no choices, no counts.
