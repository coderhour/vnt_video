# Builder brief: 2026-12-21-hundredth-powers-mod-37

Question `amc_practice_amc10_number_theory_template:c1-419` (AMC 10, level 5): remainder of
1^100 + 2^100 + … + 36^100 divided by 37. Choices A 0, B 1, C 18, D 35, E 36. Answer **0 (choice A)**.
Variant: 1^50 + 2^50 + … + 14^50 divided by 13 → **1**. `verify.py` asserts every number below (run it).
Contract: `narration.json` (60 lines, 15 scenes, 7 chapters). App-first: `meta.json` has `"mp4": "pending"`.
Hook pattern: **surprise** (true fact: 1000 = 27 × 37 + 1). Sign-off `SignOff text="See you at the next one!"`.
Title "36 Giant Powers, One Remainder | AMC 10 Number Theory"; **thumb hook "What's Left Over?"** (no shared words).
Title pairs considered: (1) chosen / "What's Left Over?"; (2) "Why 1000 Cracks This Sum | AMC 10 Remainders" / "÷ 37 = ?";
(3) "Think It's 36? Not With Power 100 | …" / "All Ones?" (rejected: kills a choice); (4) "1^100 + … + 36^100 ÷ 37" (too long,
symbols); (5) "The 999 Trick for Huge Powers | AMC 10 Remainders" / "156 Digits Each?". (1) beat (5): concrete numbers + the
word "remainder" a parent searches, while "999 trick" means nothing before watching.

## Global rules
- The answer "0" as the result (green badge, choice A highlighted, "remainder = 0") never appears before s1-sum line 5.
  Before that, "111 = 3 × 37" (s1-sum L3) and "multiple of 37" are fine.
- Notation on screen: use `\equiv` with a small "same remainder (÷37)" label, or arrows "→ leaves 1". The voice never says
  "mod"/"congruent", so prefer a "leaves" label: e.g. `10^{100}` → "leaves 10". Never write `\pmod` without a label.
- Never show the remainder of 36^100 (or any single k^100) as a number other than what the voice says.
- Choice values 18 / 35 / 36 must not appear as results anywhere before the traps scene (only in the choice row).
- KaTeX ≥ 48 px, `\cdots` for "and so on". Stage above y ≈ 860.
- Colors: primary #0cc281 for "leaves 1" / the thousand fact, purple #7b61ff for the multiplier 10 (and 3 in the variant),
  red #ef4343 for traps, green #21c45d for the answer.

## Core figure A: the sum strip
`1^{100} + 2^{100} + 3^{100} + \cdots + 36^{100}` big across the top (y ≈ 200), with "÷ 37 → remainder ?" under it.
Used in intro / question / asked and as a small header later.

## Core figure B: the 12 groups (a, 10a, 100a as remainders)
A 4 × 3 grid of group cards (each a rounded box with three number chips), left-to-right, top-to-bottom in this order
(from verify.py):
[1,10,26] [2,20,15] [3,30,4] [5,13,19] / [6,23,8] [7,33,34] [9,16,12] [11,36,27] / [14,29,31] [17,22,35] [18,32,24] [21,25,28]
Layout: 4 per row × 3 rows. Each chip: first = a (neutral), second = 10a (purple), third = 100a (teal).
Every number 1–36 appears exactly once (asserted). Optional: a small 1–36 tray above that greys out numbers as they
are used, to show "no number is used twice".

## Scenes
**intro** (≤ 8 s, figure A on screen from frame 0). L0: big "1000 = 999 + 1" and "999 = 27 × 37" pop (37 in teal).
L1: the sum strip pulses; a "156 digits" tag next to 36^100 is OK.

**question**: full question card + choice row (A 0, B 1, C 18, D 35, E 36), all neutral, up by ~8 s. L0 the strip, L1
"remainder ÷ 37?", L2 choices appear one by one, L3 name line (no visual change).

**asked**: L0 highlight "36 terms" bracket under the strip and the exponent 100 on each term. L1: show 36^100 written out
as a long digit ribbon (real digits, 156 of them, wrapped in 2–3 rows at ~28 px; it's decoration, label "156 digits" at
≥ 48 px). L2: everything fades except "remainder ÷ 37".

**try1**: PauseCard, Countdown seconds=5, question strip visible.

**s1-thousand** (chapter "Solution 1: Groups of three"). L1: `37 \times 27 = 999`. L2: `1000 = 999 + 1` → "leaves 1".
L3: `1000^{n}` → "leaves 1" (e.g. 1000² = 1,000,000 = 999,999 + 1 as a small check; 999999 = 37 × 27027, true).

**s1-powers**: right-side equation stack. L0 `10^{99} = 1000^{33}` → leaves 1. L1 `10^{100} = 10^{99} \times 10` → leaves **10**
(purple box). L2 `100^{100} = 10^{200}`. L3 `10^{198} = 1000^{66}` → leaves 1. L4 `100^{100} = 10^{198} \times 100` → leaves **100**
(teal box). Keep these two boxed facts ("10^100 leaves 10", "100^100 leaves 100") pinned in a corner for s1-sum and s2.

**s1-groups**: L0 rule card: "a number and its remainder → powers leave the same remainder" (e.g. 100 and 26: 100^100 and
26^100 leave the same remainder). L1: template card [a | 10a | 100a]. L2: first card fills 1, 10, 100 → 100 morphs to 26
(show "100 = 2 × 37 + 26"). L3: second card 2, 20, 200 → 15 ("200 = 5 × 37 + 15"). L4: the other 10 cards fill one at a time
(stagger ~4 frames each, never all at once), tray greys out; label "12 groups, 36 numbers".

**s1-sum**: one group in focus. L0 `a^{100} + (10a)^{100} + (100a)^{100}`. L1 `(10a)^{100} = 10^{100} \cdot a^{100}` (and the
100a one) with the pinned facts sliding in → 10, 100. L2 `\to a^{100}(1 + 10 + 100)`. L3 `1 + 10 + 100 = 111 = 3 \times 37` (the aha:
one strong motion beat). L4: all 12 cards get a green "× 37" tick. L5: answer reveal "remainder = 0", choice A green,
chime at the END of the line.

**s2-shuffle** (chapter "Solution 2: The shuffle trick"). Two rows of 36 chips (two rows of 18 each per side if needed):
top 1..36, bottom = 10k mod 37 below each k, arrows from k to its slot. L1 header "× 10, keep the remainder". L2 highlight
1→10, 2→20, 4→40→3 (show "40 − 37 = 3"). L3 sort the bottom row into 1..36 ("same 36 numbers, shuffled"). Shuffled row
from verify: 10,20,30,3,13,23,33,6,16,26,36,9,19,29,2,12,22,32,5,15,25,35,8,18,28,1,11,21,31,4,14,24,34,7,17,27.
L4: "× 100 undoes × 10" with `10 \times 100 = 1000` → leaves 1.

**s2-solve**: L0 "new sum → r". L1 `(10k)^{100} = 10^{100} k^{100}` → new sum leaves the same as `10r`. L2 `10r - r = 9r`
= multiple of 37. L3 "37 is prime, 37 ∤ 9 → 37 | r" (write "37 divides r"). L4 "0 ≤ r ≤ 36 → r = 0" green, "Same answer!".
L5 small "when: × shuffles the terms" card.

**traps** (chapter "Common traps"): one red trap card per choice, in voiced order.
L0 B 1: `1^{100} = 1` with the other 35 terms greyed/struck. L1 E 36: `1 + 1 + \cdots + 1` (36 ones) = 36, red ✗.
L2 side note: `k^{36}` → leaves 1 (true for k = 1..36, asserted), "but our power is 100". L3 D 35: "36 − 1 = 35", red ✗.
L4 C 18: pairs (1, 36), (2, 35), … , (18, 19) bracketed → "18 pairs × 1 = 18" red ✗. L5: `k^{100}` and `(37-k)^{100}` leave
the same remainder (even power) ✓, but "pair = 1 + 1, not 1" e.g. 1^100 + 36^100 leaves 2.

**variant** (chapter "Your turn: a variant"): card `1^{50} + 2^{50} + \cdots + 14^{50}`, "÷ 13 → remainder ?". L2 hint
`3^3 = 27 = 2 \times 13 + 1`. **try2**: PauseCard seconds=5 with the variant card.

**variant-sol**: L0 4 group cards [1,3,9] [2,6,5] [4,12,10] [7,8,11] (purple = 3a, teal = 9a). L1 `3^{48} = 27^{16}` → leaves 1,
`3^{50}` → leaves 9. L2 `9^{50} = 3^{100}` → leaves 3. L3 `a^{50}(1 + 9 + 3)`, `1 + 9 + 3 = 13`. L4 the 4 cards get "× 13" ticks,
plus `13^{50}` ✓. L5 `14 = 13 + 1` → `14^{50}` leaves 1; answer "remainder = 1" green, chime at line end.
Never show "1" as the variant answer before L5.

**recap** (chapter "Recap"): L0 card "a multiplier with a friendly power: 1000 = 27 × 37 + 1". L1 "shuffle → r and 10r same
remainder → r = 0". L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "What's Left Over?" at 96 px (dark text, "Left Over" in purple, no red needed). Figure: the sum
strip `1^{100} + 2^{100} + \cdots + 36^{100}` very large (≥ 110 px), under it a long-division style "÷ 37" with a dashed
"?" remainder box. No answer, no choices, no 999 hint.
