# Builder brief: 2026-12-21-binary-bulbs-apart

Question `amc_practice_amc10_number_theory_template:c1-839` (AMC 10, level 5): how many integers from 1 to 1000 have no two 1s
next to each other in base 2? Choices A 88, B 142, **C 143 (correct)**, D 144, E 232. Variant: 1 to 100 → **33**.
`verify.py` asserts every number below. 57 lines. Hook pattern: real-world setup (a binary light panel whose fuse blows when two
lit bulbs touch). Sign-off: "Keep that pencil moving!" (`<SignOff text="Keep that pencil moving!" />` on recap line 3).
`caption_digits: true`. Meta: `"mp4": "pending"` (app-first), description ends with a `CHAPTERS` placeholder line: replace it
with the chapter lines from `tts.py`.

Note for the orchestrator: older videos share the Fibonacci "no two adjacent" recursion (`2026-12-01-ones-side-by-side`,
`2026-11-18-coin-no-two-heads`, `2026-11-29-lea-shelf-books`), but this one is a different problem: binary representation,
the leading 1, summing over lengths and the 1000 boundary check. Not a numbers-changed duplicate.

## Packaging
Title: `Binary 1s Can't Touch: Count to 1000 | AMC 10 Number Theory` (59 chars).
Pairs considered:
1. "Binary 1s Can't Touch: Count to 1000 | AMC 10 Number Theory" / thumb "Think It's 144?" (chosen)
2. "Think It's 144? Binary 1s Can't Touch | AMC 10 Counting" / thumb "No Touching!"
3. "No Two 1s Touching in Binary, 1 to 1000 | AMC 10 Number Theory" (62 chars, too long) / "Blown Fuse?"
4. "Fibonacci Hiding in Binary? | AMC 10 Number Theory" / "1 to 1000" (gives the method away)
5. "1 to 1000 in Base 2: No 1s Side by Side | AMC 10 Binary" / "Count the Safe Ones"
(1) beat (2): it names the rule a searcher types ("binary 1s", "1000") and leaves the real trap number, 144 (counting zero), for the thumb.
**Thumb hook: "Think It's 144?"** (144 in red), chip "AMC 10 Practice". Figure: a row of 10 round bulbs, lit = green glow with a "1"
under it, off = grey with "0": pattern 1 0 1 0 0 1 0 1 0 0 (= 660, safe, not a choice value; never show 143). Optional: one small red
crossed-out pair of adjacent lit bulbs to the right ("1 1" with a red ✕). No other text. Shares no word with the title.

## Global rules
- Visual language: a **bulb row** = binary digit tiles drawn as round bulbs (lit: `#0cc281` fill + soft glow, digit "1" below;
  off: light grey, digit "0" below), monospace aligned so places line up across rows. Plain binary strings elsewhere as digit tiles
  with a small subscript ₂. Touching lit pair = red `#ef4343` outline + small fuse spark (static, no game sounds).
- Never show **143** (other than as choice C) before sol1-count line 7 ("That's one hundred forty-three..."). The running total must NOT count up through
  88 / 142 / 143 / 144 during sol1-count; show the sum as a static KaTeX row `1+1+2+3+5+8+13+21+34+55` until line 7, then `= 143`.
- Never show **144** (other than as choice D) before sol2-count line 4; never show **682** before sol1-count line 5.
- Never show **33** before variant-sol line 5; never show **85** before variant-sol line 3.
- Choice chips: KaTeX ≥ 48 px. All digit strings ≥ 48 px.
- Lines below are 1-based within each scene.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Figure up from frame 0: a panel with 10 bulbs, small place-value labels 512…1 above
(24-px-ish is too small: use ≥ 40 px; or omit them here). L1: bulbs light to show 0000000101 (5), label "= 5" right of the row.
L2: two adjacent bulbs light (e.g. 0000000110 = 6), red outline + spark on the touching pair, panel flickers once; text "Which numbers are safe?".

**question**: full question card by ~8 s: "How many integers from 1 to 1000 have no two 1s next to each other when written in base 2?"
L3 choice row A 88 · B 142 · C 143 · D 144 · E 232, each chip highlights as read. L4 name line, no extra visuals.

**asked**: place-value header `512 256 128 64 32 16 8 4 2 1` (L1, the values pop in from the right as they double:
1, 2, 4, 8, …). L2: `5 = 101₂`, the 4 and 1 columns lit, "4 + 1", green check "safe". L3: `6 = 110₂`, 4 and 2
lit, the touching pair red, red ✕ "out".

**try1**: pause card, `<Countdown seconds={5}>`, question text + choices still visible.

**sol1-lists** (chapter "Solution 1: count by number of digits"): a table, one column per length, header "1 digit, 2 digits, …"
L2: a template `1 0 _ _ _` with the forced 0 highlighted purple, arrow "a 1 must be followed by 0".
L3: column 1: `1`; column 2: `10` (= 2). count chips "1", "1" under them.
L4: column 3: `100`, `101`; chip "2". L5: column 4: `1000, 1001, 1010` chip "3"; column 5: `10000, 10001, 10010, 10100, 10101` chip "5".
L6: the count chips row `1, 1, 2, 3, 5` glows.

**sol1-why**: L1 keep the 5-digit column center. L2: the ends-in-0 group `10000, 10010, 10100` (green); trailing 0 slides off/fades
→ leaves `1000, 1001, 1010` (= the 4-digit column, connector line to it). L3–L4: ends-in-01 group `10001, 10101` (purple);
trailing "01" fades → leaves `100, 101` (= the 3-digit column). L5: equation `5 = 3 + 2` with 3 green, 2 purple.
L6: `aₖ = aₖ₋₁ + aₖ₋₂` and label "Fibonacci!" (aₖ = count with k digits; define on screen "aₖ = safe numbers with k digits").

**sol1-count**: L1: the count row extends `1, 1, 2, 3, 5, 8, 13, 21, 34, 55` under headers k = 1…10 (each new one = sum of the two
before, small "+" arcs). L2: 55 highlighted. L3: `1000 = 1111101000₂` (10 digits, bracket "10 digits"); `1024 = 10000000000₂`
(11 digits) with red "too big". L4: question mark over the 55. L5: `1010101010₂ = 682`, `682 ≤ 1000` green check.
L6: static row `1+1+2+3+5+8+13+21+34+55`. L7: `= 143`, Answer badge "C · 143" (chime at END of line).

**sol2-pad** (chapter "Solution 2: ten light bulbs"): L1: 10-bulb panel. L2: `5` → `0000000101`, the 7 leading zeros dim grey,
caption-side note "leading zeros never touch". L3: label "0 → 0000000000 … 1023 → 1111111111", "2¹⁰ = 1024 rows, one per number".

**sol2-count**: L1: 1 bulb: off / on → "2". L2: 2 bulbs: off off, off on, on off → "3" (on on shown crossed out in red).
L3: a long row; split into "…off" (green) and "…off, on" (purple), `sₙ = sₙ₋₁ + sₙ₋₂`. L4: row `2, 3, 5, 8, 13, 21, 34, 55, 89, 144`
under n = 1…10, 144 highlighted. L5: all-off row `0000000000 = 0` struck out red. L6: `144 − 1 = 143` (Answer badge, chime at end).
L7: `1010101010₂ = 682 ≤ 1000` green check (already known), then card "Same number of slots → pad with zeros".
(Optional small note visible in L6: `1+1+2+…+55 = 144 − 1` linking both solutions; text only, no narration needed.)

**traps** (chapter "Common traps"): one red trap card per choice, each with its sum:
- A 88: `1+1+2+3+5+8+13+21+34 = 88`, with the missing `+55` (10-digit numbers, e.g. `512 = 1000000000₂`) in red (L1–L2).
- D 144: `143 + 1` where the +1 is `0000000000 = 0`, "0 is not from 1 to 1000" (L3).
- E 232: `143 + 89 = 232`, "89 = 11-digit safe numbers, all ≥ 1024 > 1000" (L4–L5).
- B 142: `143 − 1 = 142`, "threw out 1 too"; then `1 = 1₂` with a green check "no neighbor: safe" (L6–L7).
Order on screen = narration order A, D, E, B.

**variant** (chapter "Your turn: a variant"): card "How many integers from 1 to 100 have no two 1s next to each other in base 2?"
**try2**: pause card, `<Countdown seconds={5}>`, the variant still visible.
**variant-sol**: L1: `100 = 1100100₂`, bracket "7 digits". L2: `128 = 10000000₂` red "too big". L3: `1010101₂ = 85 ≤ 100` green.
L4: row `1+1+2+3+5+8+13`. L5: `= 33`; second row `34 − 1 = 33` (7 bulbs: 34 safe rows minus all-off). Answer badge "33", chime at end.

**recap** (chapter "Recap"): L1: card "No touching 1s → counts grow like Fibonacci: each adds the two before" with `1, 1, 2, 3, 5, 8, …`.
L2: two checklist items "drop 0" and "nothing past the limit". L3: SignOff "Keep that pencil moving!".
