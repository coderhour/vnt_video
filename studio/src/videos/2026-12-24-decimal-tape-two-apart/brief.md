# Builder brief: 2026-12-24-decimal-tape-two-apart

Question `amc_practice_amc10_number_theory_template:c1-936` (AMC 10, level 4): for how many integers n, 1 ≤ n ≤ 1000, is 1/n + 1/(n+2) a terminating decimal?
Choices A 1, B 2, C 3, D 4, E 5. Answer **B, 2** (n = 2 and 8). Variant (1/n + 1/(n+4)): **3** (n = 1, 4, 16).
`verify.py` asserts the numbers below. 59 lines, about 840 words. If the timeline passes 7:00, cut holds, not maths.
Hook pattern: real-world setup (a printer printing a decimal on a paper tape), as assigned. Sign-off: "Happy solving!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.
Nearest earlier videos: `2026-12-24-one-digit-then-loop` and `2026-11-17-terminating-three-digits` (one fraction 1/n, different questions). Not duplicates.

## Global rules
- Running figure: the **decimal tape**, a small receipt printer (rounded box) with a white paper strip coming out to the right, digits printed on it. A sum that stops: the strip ends with a clean torn edge and a green check. A sum that runs forever: the strip runs off the right frame edge, no end. No printer sounds.
- Colours: twos = purple `#7b61ff`, fives = amber, bad primes (3, 7, 11, 13, 31) = red `#ef4343`, friendly / correct = green `#0cc281`.
- Before sol1-list L4 never highlight (2, 4) or (8, 10), or show n = 2, n = 8, 0.75 or 0.225. Never highlight B or write "answer 2" before sol1-answer L2. Neutral choice row is fine.
- Never show 1, 4, 16 or "3" as variant results before variant-answer. In that scene each pair appears on its own line; "3" only on L3.
- Expression always `\dfrac{1}{n}+\dfrac{1}{n+2}` (never `1/n+2` without brackets in plain text). `\dfrac`, digits ≥ 48 px, doubled backslashes in JS, rows end before x ≈ 1880, stage above y ≈ 860.
- L0 = first line of a scene.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: printer at left (box about x 160–520, y 330–610), `\dfrac13+\dfrac15` on the printer's display, tape already showing "0.5". L0: digits print one by one: 0.5333. L1: the tape keeps growing toward the right edge, big "stop?" / "forever?" pills of equal weight.

**question** (hold 0.5). L0: display changes to `\dfrac1n+\dfrac1{n+2}`, tape blank with "?"; card moves to the top centre. L1: `1 \le n \le 1000`, "n is a whole number". L2: "How many n give a terminating decimal?", side note "terminating = the digits stop". L3: choice row 1, 2, 3, 4, 5. L4: no change.

**asked** (hold 0.5). L0: `n=3:\ \dfrac13+\dfrac15=\dfrac{5+3}{15}=\dfrac8{15}`. L1: tape prints 0.53333… and runs off the edge; red "n = 3 ✗ never stops".

**try1** pause: expression, range, choice row + `<Countdown seconds={5}>`.

**sol1-stop** (chapter "Solution 1: Friendly numbers"). L0: tape with a torn end and "stops when?". L1: `\dfrac{?}{10},\ \dfrac{?}{100},\ \dfrac{?}{1000},\ \dots`. L2: 10 = 2×5, 100 = 2×2×5×5, 1000 = 2×2×2×5×5×5 as coloured tiles. L3: example `\dfrac7{20}=\dfrac{7\times5}{20\times5}=\dfrac{35}{100}=0.35`, 20 = 2×2×5: this is WHY twos and fives are enough (top up until twos and fives match). L4: red tiles 3 and 7 beside 10, 100, 1000: "3 and 7 never divide these".

**sol1-surprise**. L0: two tapes, `\dfrac13` = 0.333… and `\dfrac16` = 0.1666…, both off the edge. L1: they merge: `\dfrac13+\dfrac16=\dfrac26+\dfrac16=\dfrac36=\dfrac12`, one short tape "0.5" with a torn end; the red 3 fades. L2: our expression returns with a red "3 ?" in its bottom.

**sol1-stuck** (the key proof; give it room). L0: `\dfrac1n+\dfrac1{n+2}=\dfrac{n+(n+2)}{n\times(n+2)}`. L1: number strip 12–18; "n or n + 2" tag, red 3 tile lands on ONE bottom factor. L2: on the strip multiples of 3 (12, 15, 18) are red dots, spaced 3; a green bracket of width 2 slides by whole steps (12–14, 13–15, 14–16, 15–17) and never holds two red dots at its two ends. L3: `\text{top}=n+(n+2)`: "multiple of 3" (red) + "not a multiple of 3" (grey) → "not a multiple of 3"; example `n=4:\ \dfrac14+\dfrac16=\dfrac{4+6}{4\times6}=\dfrac{10}{24}=\dfrac5{12}`, 3 still in 12. L4: lock icon on the red 3, tape rolls off the edge. L5: tiles 7, 11, 13, … get the same lock, note "further apart than 2".
The proof is about general n; label the n = 4 row "example".

**sol1-list** (hold 0.8). L0: "friendly = only 2s and 5s"; both n and n + 2 must have the badge. L1–L2: table, rows start 1 | 5 | 25 | 125 | 625, arrows "×2" across, up to 1002 (n + 2 can be 1002):
1, 2, 4, 8, 16, 32, 64, 128, 256, 512 / 5, 10, 20, 40, 80, 160, 320, 640 / 25, 50, 100, 200, 400, 800 / 125, 250, 500, 1000 / 625. Row 1 fills on L1 (all neutral), the others on L2.
L3: the 29 numbers fly into one sorted list, two or three rows: 1, 2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 50, 64, 80, 100, 125, 128, 160, 200, 250, 256, 320, 400, 500, 512, 625, 640, 800, 1000. L4: green arcs "+2" join 2 and 4, then 8 and 10 (the arc 2–4 has no number between; 8–10 are neighbours in the list). L5: a scan sweeps from 10 on, gap labels 6, 4, 5, 7, 8, …; stop on 125 → 128, "gap 3, just misses".

**sol1-answer** (hold 1). L0: `\dfrac12+\dfrac14=\dfrac34=0.75`, tape stops. L1: `\dfrac18+\dfrac1{10}=\dfrac{5+4}{40}=\dfrac9{40}=0.225`, tape stops. L2: Answer badge B, 2; choice B turns green, chime at END of line; the one strong motion beat.

**sol2-odd** (chapter "Solution 2: Odd or even"). L0: two lanes "n odd" / "n even". L1: odd lane, n and n + 2 both "odd", the tile 2 struck out. L2: only `1, 5, 25, 125, 625`. L3: gap labels 4, 20, 100, 500 between them, "never 2" → odd lane: 0.

**sol2-even** (hold 1). L0: `n,\ n+2` → ÷2 → m and m + 1, as two house doors side by side. L1: one door "odd": 1, 5, 25, 125. L2: 625 struck out, note `1002\div2=501`. L3: row "1: neighbour 2 ✓" ; row "5: 4 ✓, 6 = 2×3 ✗". L4: "25: 24 = 8×3 ✗, 26 = 2×13 ✗". L5: "125: 124 = 4×31 ✗, 126 = 18×7 ✗". (1's other neighbour is 0: the doors start at 1, don't draw it.) L6: `(1,2)\times2\to(2,4)`, `(4,5)\times2\to(8,10)`: "n = 2, n = 8" + B badge, soft chime at end. L7: pills "short list → write it out", "huge range → odd or even".

**traps** (chapter "Common traps"). One card per line, red ✗.
A 1: "n = 2 ✓, stopped", with n = 8 ✓ appearing as the missed one. C 3: "n = 1, 2, 8"; `n=1:\ \dfrac11+\dfrac13=1.333\ldots` ✗. D 4: pairs (2, 4) ✓, (8, 10) ✓, (1, 2) ✗ gap 1, (4, 5) ✗ gap 1; sum 2 + 2 = 4. E 5: 1, 2, 4, 5, 8 with n + 2 beneath: 3 ✗, 4 ✓, 6 ✗, 7 ✗, 10 ✓. Word the cards "you'd get this if…", never as a fact about what people do.

**variant** (chapter "Your turn: a variant"). L0: `\dfrac1n+\dfrac1{n+4}`, the 4 pulses. L1: `1 \le n \le 1000`, "How many n?". No choices.
**try2** pause: same card + `<Countdown seconds={5}>`.

**variant-answer** (chapter "Variant: the answer", hold 1). L0: `\dfrac{n+(n+4)}{n\times(n+4)}`, locks on 3, 7, 11; "gap 4 = 2×2, only 2 can divide both". L1: 1, 5, 25, 125, 625 with arc 1–5 "+4"; `1+\dfrac15=1.2`. L2: even lane ÷2 → pairs (2, 4), (8, 10) from before. L3: ×2 → (4, 8), (16, 20); `\dfrac14+\dfrac18=0.375`, `\dfrac1{16}+\dfrac1{20}=0.1125`; "n = 1, 4, 16 → 3", green badge, chime at end.

**recap** (chapter "Recap", hold 1). L0: tape torn = bottom of 2s and 5s only; tape rolling = 3 in the bottom. L1: `\dfrac13+\dfrac16=\dfrac12` ("cancelled") beside `\dfrac14+\dfrac16=\dfrac5{12}` ("stuck").
L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook, 96 px: **"Will It Stop?"** ("Stop?" in red). Figure, big: the printer with `\dfrac1n+\dfrac1{n+2}` on its display and the tape "0.5333333…" running off the right edge. No answer, no choices, no n = 2 or 8.
Title: "When Does 1/n + 1/(n + 2) End? | AMC 10 Terminating Decimals" (60 chars, no word shared with the hook).
Pairs considered: (1) the title above + "Will It Stop?" (chosen: shows the actual problem, carries the search words, and hook + tape read in a second);
(2) "This Printer Never Stops… Or Does It?" + "0.5333…?" (runner-up: more playful, but the title says nothing searchable up front);
(3) "1/3 + 1/6 Stops. So Why Not 1/4 + 1/6?" + "Where's the 3?" (great surprise, but a different question from the video's);
(4) "Terminating Decimals, Two Apart" + "Stuck Prime?" (jargon); (5) "1000 Decimal Sums: How Many End?" + "Only One?" (hook sits too near the answer).
