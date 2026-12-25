# Builder brief: 2026-12-25-magic-beans-boxes-of-77

Question id: `amc_practice_amc10_mixed_template:c2-037` (AMC 10, level 4)
Prompt: What is the remainder when \(2^{\left(2^{2026}\right)}\) is divided by \(77\)?
Choices: A 2, B 4, C 5, D 9, **E 16 (correct)**. Variant: \(2^{\left(2^{2027}\right)}\) divided by 77 → **25**.
Core trick: split 77 = 7 · 11, shrink the giant exponent by each loop length (3 and 10), then find the one number below 77 with both remainders.
Related, not duplicates: `2026-11-15-power-tower-mod-7` (same tower, but one prime and no clue matching), `2026-12-24-power-hundred-mod-1001` (clue matching, but a plain exponent; its brief has the same loop wheel).

App-first: meta.json has `"mp4": "pending"`; do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
`verify.py` asserts every number below. Contract: `narration.json` (56 lines, 15 scenes, 6 chapters). Line refs are 0-based (L0 = first line).
Hook pattern: **real-world setup** (assigned): one magic bean doubles daily, then boxes of 77. One bean at the start gives exactly 2^N beans after N days, so the story is the question itself.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Global rules
- Never highlight 16, or show it outside the neutral choice row, before s1-match L1. In particular, when the 11-wheel reaches step 4 show `8 + 8 − 11 = 5`, NOT 16 = 11 + 5.
- 25 never appears before variant-sol L3. No landing highlight on the wheels in `variant` or `try2`.
- The choice row (A–E) is neutral until s1-match L4. Color E green there.
- Voice says "leaves"; on screen use "→ leaves 2" or a chip "÷7 → 2". No \equiv, no "mod", and never write 2^30 = 1.
- Colors: 7 = teal #0cc281, 11 = purple #7b61ff, 30 / the big loop = orange #f59e0b with dark text. Red #ef4343 only for a fail (✗), green #21c45d only for a pass or the answer (✓).
- The tower is `2^{\left(2^{2026}\right)}`; always keep the parentheses. Nested exponents shrink to about half size, so set its base at ≥ 110 px to keep 2026 readable. From `asked` on, use `2^N` with the pinned tag `N = 2^{2026}`.
- Other KaTeX ≥ 48 px. Stage above y ≈ 860 (captions own the bottom).

## Core figure A: beans and boxes
Bean row: 1, 2, 4, 8 beans in four groups with "×2" arrows, labels "start, day 1, day 2, day 3", then "…". Group centers x = 260, 560, 900, 1300, y ≈ 330.
Box: rounded rectangle labelled 77 (never draw a countable number of beans inside; use a plain fill). Three closed boxes, "…", then an open tray with "?" at x ≈ 1560, y ≈ 640.

## Core figure B: loop wheel
n nodes evenly spaced, step 1 at the top, clockwise, "×2" arrows, and an arrow from the last node back to step 1. Center (600, 470), radius 250, node radius 46, remainder at 48 px; small step number outside at radius 325 (≥ 28 px).
Step k of n: x = 600 + 250·sin(2π(k−1)/n), y = 470 − 250·cos(2π(k−1)/n).
- ÷7, 3 nodes: 2, 4, 1
- ÷11, 10 nodes: 2, 4, 8, 5, 10, 9, 7, 3, 6, 1
Right panel x from 1040 to 1840: title, workings, a mini strip for N's own loop. Finished clue chips dock top right at y ≈ 110: "÷7 → 2", "÷11 → 5".

## Scenes
**intro** (≤ 8 s; figure A from frame 0). L0 beans double 1 → 2 → 4 → 8 → "…". L1 boxes labelled 77 slide in, tray "?" pulses.

**question** Full question card up by about 8 s. L0 the tower builds: base 2, then the exponent 2^{2026} lights up. L1 "÷ 77 → remainder ?". L2 choices A–E enter on their words. L3 no change (name line).

**asked** L0 bracket the exponent, tag `N = 2^{2026}` = "days of doubling"; tower becomes `2^N`. L1 chip "N has 610 digits". L2 bar 0 … 76 labelled "leftover" with "?" and no marker position.

**try1** PauseCard, `<Countdown seconds={5}>`, question and choices visible.

**s1-split** L0 77 block splits into 7 (teal) and 11 (purple), `77 = 7 × 11`. L1 one box drawn as an 11 × 7 dot grid: first outline 11 columns of 7 in teal, then 7 rows of 11 in purple (both exact). L2 `2^N − 77 − 77 − …` → "our leftover", with chips "÷7: same" and "÷11: same".

**s1-seven** L0 title "÷7: double, keep the remainder". L1 wheel nodes appear on their words; at the third show `8 = 7 + 1 → 1`; return arrow with `1 + 1 = 2`. L2 "3 steps", panel "N ÷ 3 → ?". L3 strip with columns labelled `2^1, 2^2, 2^3, 2^4` (as powers, never the value 16) and "÷3 → 2, 1, 2, 1". L4 even columns glow, `2^{2026}`: "even → 1", wheel step 1 highlights. L5 chip "÷7 → 2" docks.

**s1-eleven** L0 10-node wheel fills one node at a time, last node 1 rings, "10 steps". L1 "N ÷ 10 → last digit of N". L2 strip of endings `…2, …4, …8, …6` with a return arrow, labelled 1st to 4th (endings only, do not write 16). L3 `2026 = 506 × 4 + 2`, 2nd ending glows: "N ends in 4". L4 a pointer steps 2 → 4 → 8 → 5 on the words, with `8 + 8 − 11 = 5` at the last hop. L5 chip "÷11 → 5" docks.

**s1-match** L0 both chips enlarge; card 5: "÷11 → 5 ✓", "÷7 → 5 ✗ (want 2)". L1 "+11" arc to a card that is blank until the spoken number, then 16, "÷11 → 5 ✓". L2 `16 = 2 × 7 + 2`, "÷7 → 2 ✓". L3 `+77 = 7 × 11`, arc to 93 greyed "too big, over 76" (93 is on screen only). L4 "remainder 16", choice E green, chime at line END.

**s2-loop** (chapter "Solution 2: One big loop") Step track 0 to 30, x = 200 + 50·k, y ≈ 420. L0 "÷77: one loop?". L1 teal ticks at 3, 6, …, 30 and purple ticks at 10, 20, 30, on their sentences. L2 both land on 30, "÷7 → 1", "÷11 → 1". L3 `2^{30} − 1`: "÷7 ✓, ÷11 ✓, so ÷77 ✓". L4 "2^{30} → leaves 1" in orange.

**s2-shrink** L0 "N − 30 − 30 − …" → "?". L1 strip `2, 4, 8, 16` for powers 1 to 4, return arrow `32 = 30 + 2 → 2`. L2 "4 steps", `2026 = 506 × 4 + 2`, 2nd entry (4) glows, `N = 30 + 30 + … + 30 + 4`. L3 `2^N = 2^{30} × … × 2^{30} × 2^4`, with "leaves 1" under each 2^{30}. L4 `2^4 = 16`, E ✓, soft chime at line end. L5 tip card "3 steps and 10 steps meet at 30".

**traps** Table: choice, ÷7 (need 2), ÷11 (need 5), side note. One row per choice, on its line.
- L0 A 2: ÷7 → 2 ✓, ÷11 → 2 ✗. L1 C 5: ÷7 → 5 ✗, ÷11 → 5 ✓.
- L2 B 4: note "N leaves 4 → still need 2^4" (cells 4 ✗, 4 ✗).
- L3 D 9: note `2026 = 67 × 30 + 16`. L4 `2^{16} = 65536 = 851 × 77 + 9`; cells ÷7 → 2 ✓, ÷11 → 9 ✗; arrows: "− 30s from 2026 ✗", "− 30s from N ✓".
B and D are "what you'd get if" stories; don't call them common mistakes.

**variant** L0 tower with 2026 → 2027 rolling over, 2027 highlighted. L1 "÷ 77 → remainder ?". **try2** PauseCard seconds=5, variant card visible.

**variant-sol** L0 the 2, 4, 8, 16 strip, `2027 = 506 × 4 + 3`. L1 3rd entry 8 glows, `N = 30s + 8`. L2 `2^8 = 256`. L3 `3 × 77 = 231`, then `256 − 231 = 25` on the spoken number, green, chime at line END; small check "÷7 → 4, ÷11 → 3" (steps 2 and 8 of the wheels).

**recap** L0 mini wheel plus "power ÷ loop length". L1 chips "÷7 → 2" + "÷11 → 5" → 16. L2 SignOff.

## Title and Thumb (`ThumbFrame`)
Title + thumb pairs: (1) CHOSEN "2^(2^2026) ÷ 77: What's Left Over? | AMC 10 Number Theory" / **"Tame This Tower!"**;
(2) "A Bean Doubles 2^2026 Days | AMC 10 Remainders" / "Boxes of 77?"; (3) "Can You Shrink a 610-Digit Exponent? | AMC 10" / "÷ 77 = ?";
(4) "9 or 16? A Power Tower Remainder | AMC 10" / "Pick One!"; (5) "Two Small Clues Crack 2^(2^2026) | AMC 10" / "Too Big To Write?".
(1) beats (2): it holds the exact expression a parent or kid types, and the thumb adds a new word instead of repeating it.
Chip "AMC 10 Practice". Hook "Tame This Tower!" at 96 px, last word red. Figure: `2^{\left(2^{2026}\right)}` huge (base ≥ 260 px so 2026 survives at feed size) over a "÷ 77" pill and a dashed "?" box.
Never 16, no choices, no 7 · 11 split, no wheels. Check at scale 0.25.
