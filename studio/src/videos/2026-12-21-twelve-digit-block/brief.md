# Builder brief: 2026-12-21-twelve-digit-block

Question `amc_practice_amc10_number_theory_template:c2-041` (AMC 10, level 5). Answer **707 (choice A)**. Variant answer **451**.
`verify.py` asserts every number below. 59 lines. Hook pattern: **surprise** (true fact: 1/9901 has a 12-digit block, and a much smaller n does too).
Sign-off: `<SignOff text="Happy solving!" />` on recap line 2.

Packaging: title "12-Digit Repeat: Smallest n? | AMC 10 Repeating Decimals"; **thumb hook "Beat 9901?"**.
Pairs considered: (1) chosen; (2) "1/n With a 12-Digit Block: Smallest n? | AMC 10 Decimals" / "Under 9901?";
(3) "Smallest n With a 12-Digit Repeat? | AMC 10 Number Theory" / "Twelve Nines Trick"; (4) "1/9901 Repeats 12 Digits. Go Smaller!" (too long with
search words); (5) "Twelve Repeating Digits: How Small Can n Be? | AMC 10" / "Beat 9901?" (drops "Decimals"). (1) beat (2) because it keeps the
exact search phrase "Repeating Decimals" in 56 chars and the hook reads alone.

## Global rules
- Never mark 707 as the answer (green, check, glow) before `sol1-pick` line 2. In `sol1-lights` show the example as **7 × 101 only, never "= 707"** until `sol1-pick` line 2.
- Never show 451 (or "11 × 41 =") before `variant-answer` line 2; during `variant` / `try2` show only the hint factorization.
- Strip/decimal style: monospace-ish Nunito digits in boxes; the repeating block tinted (primary `#0cc281` for 1/n blocks, secondary `#7b61ff` for the second copy), a brace under one block labelled with its length. Digits ≥ 48 px.
- Keep a "block length" table once built (sol1-table) as a compact left-panel reference through sol1-lights / sol1-pick: rows `3 → 1`, `9 → 1`, `11 → 2`, `27 → 3`, `37 → 3`, `7 → 6`, `13 → 6`, `101 → 4`, `9901 → 12`. Colour by length: 4/12 = purple (the "four" pieces), 3/6 = orange-ish accent (the "three" pieces), 1/2 = grey.
- Spoken numbers written out in narration; on screen use digits (707, 9901, 999999 etc.). Twelve nines on screen = `999 999 999 999` (thin spaces), six nines `999 999`, one million and one `1 000 001`.

## Scenes
**intro** (figure from frame 0): big strip `1/9901 = 0.000100999899 000100999899 …`, first 12-digit block boxed, brace "12 digits" (line 0). Line 1: a smaller card `1/n` with `n = ?` and a "much smaller" arrow pointing down from 9901. Don't show 707.

**question**: question card (full prompt text, KaTeX `\dfrac{1}{n}`) by line 0; choices row A 707 · B 1313 · C 2727 · D 3737 · E 9901 appear chip by chip on lines 2–4 (A,B on 2; C on 3; D,E on 4). Line 5 name line: no new visual.

**asked**: line 0 highlight "shortest" / "exactly 12" in the prompt (Mark sweep). Line 1: strip `1/11 = 0.0909 09…`; box "09" as the block (brace "2 digits"), faint dashed box around "0909" crossed out (also repeats, not shortest). Line 2: goal pill "smallest n · shortest block = 12".

**try1**: PauseCard, `Countdown seconds={5}`, question + choices visible.

**sol1-strip**: line 0 rule card "2s and 5s only delay the start". Line 1: two strips stacked: `1/7 = 0.142857 142857…` and `1/14 = 0.0 714285 714285…`, both blocks boxed with brace "6"; the 1/14 strip's first digit "0" greyed with label "delay". Line 2: "no 2s, no 5s in n" pill.

**sol1-nines**: line 0: `0.\overline{B} = \dfrac{B}{999\,999\,999\,999}` with B = a 12-box block. Line 1: `\dfrac{1}{n} = \dfrac{B}{999\,999\,999\,999}` → row `n × B = 999 999 999 999` → "n divides twelve nines" (green box). Line 2: `999\,999\,999\,999 = 999\,999 × 1\,000\,001`. Line 3: under 999 999 a branch `27 × 37 × 7 × 11 × 13`. Line 4: under 1 000 001 a branch `101 × 9901`. Keep the factor tree; it feeds the table.

**sol1-table**: pieces fly from the factor tree into the table (left panel). Line 0: `1/7 = 0.142857…`, row `7 → 6`. Line 1: rows `13 → 6`, `27 → 3`, `37 → 3`, `11 → 2` (show tiny strips: 1/13 = 0.076923…, 1/27 = 0.037…, 1/37 = 0.027…, 1/11 = 0.09…). Line 2: rows `3 → 1`, `9 → 1`; strip `1/101 = 0.0099 0099…`, brace "4", row `101 → 4` in purple. Line 3: row `9901 → 12` in purple.

**sol1-lights** (the aha, one strong motion beat): line 0: `7 × 101` (NO product value). Line 1: "divides k nines ⟺ 7 does AND 101 does". Line 2: two number lines k = 1…12 (ticks): top "7" lights at 6, 12 (also "18…" label at end); bottom "101" lights at 4, 8, 12. Line 3: two blinking lamps (every 6 s / every 4 s), first both-on at 12 → big "12" flash + soft chime at end of line. Line 4: rule card `block(a × b) = \operatorname{lcm}(block a, block b)` with note "a, b share no factor".

**sol1-pick**: line 0: highlight purple rows 101 and 9901 ("brings a 4"). Line 1: highlight rows 7, 13, 27, 37 ("brings a 3"), listed as partner chips `7, 13, 27, 37` sorted. Line 2: chip 7 glows "smallest"; `101 × 7 = 707`. Line 3: `\operatorname{lcm}(4, 6) = 12`. Line 4: Answer badge "707 · A" + chime at end of line, choice A chip turns green.

**sol2** (ladder, bottom to top, rungs = multiples of 101; one rung per beat, no smooth tween through values): line 1: "n < 9901 ⇒ the 4 must come from 101". Line 2: ladder outline appears. Line 3: rungs `101 → 4`, `202 = 2 × 101 → 4`. Line 4: `303 = 3 × 101 → lcm(4,1) = 4`. Line 5: `404 = 4 × 101`, `505 = 5 × 101`, `606 = 6 × 101`, each `→ 4` (grey). Line 6: rung `707 = 7 × 101 → lcm(4,6) = 12` green. Line 7: "first rung that works" tag on 707.

**traps**: five trap cards, one per choice, each with a green "12 ✓ works" and a red "but bigger" tag (the trap is "not smallest"):
B `1313 = 101 × 13 → lcm(4,6) = 12` (line 1); C `2727 = 101 × 27 → lcm(4,3) = 12` and D `3737 = 101 × 37 → lcm(4,3) = 12` (line 2), line 3 "both > 707";
E `9901 → 12 on its own`, "biggest" (line 4). Line 5: red card `101 × 3 = 303 ?`; line 6: `1/3 = 0.3…` block 1, `lcm(4,1) = 4`, so 303 → 4 digits, red ✗.

**variant**: line 0 prompt card "smallest n with a block of exactly 10 digits". Lines 1–2: hint `9\,999\,999\,999 = 9 × 41 × 271 × 11 × 9091` built in two halves (9 × 41 × 271 on line 1, × 11 × 9091 on line 2).

**try2**: PauseCard `Countdown seconds={5}`, variant + hint visible.

**variant-answer**: line 0 table `41 → 5`, `271 → 5` (strips 1/41 = 0.02439…, 1/271 = 0.00369…), `11 → 2`. Line 1: "10 = lcm(5, 2)": cheapest 5 = 41, cheapest 2 = 11. Line 2: `41 × 11 = 451`. Line 3: row `9091 → 10` (bigger), Answer badge "451" + chime at end of line.

**recap**: line 0 card "Strip 2s and 5s → block = fewest nines the rest divides". Line 1 card `block(a × b) = lcm` (pieces share no factor). Line 2 `SignOff text="Happy solving!"`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook **"Beat 9901?"** at 96 px (primary/purple, not red). Figure: big strip `1/9901 = 0.000100999899 000100999899 …` with the first 12-digit block boxed purple, second green, brace under the first (no "digits" word), and a small `1/n` card with `n = ?` and a down arrow. Never 707, no choices, no captions.
