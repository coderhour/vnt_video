# Builder brief: 2026-12-25-coach-shares-cookies

Question `amc_practice_amc10_number_theory_template:c1-309` (AMC 10-style, level 4)
Prompt: For how many integers \(k\) with \(1 \le k \le 1000\) are there exactly \(4\) positive integers \(n\) for which \(\dfrac{n^2+k}{n+1}\) is an integer?
Choices A 2 | B 3 | C 4 | D 5 | E 6. Answer **B, 3** (k = 15, 80, 624). Variant (exactly 2 values of n, k from 1 to 200): **6**.
Core trick: n² + k = (n + 1)(n − 1) + (k + 1), so n + 1 divides k + 1. Exactly 4 divisors ≥ 2 means k + 1 has 5 divisors, so it is prime⁴.
`narration.json` (59 lines) + `verify.py` are the contract. L0 = first line of a scene. Captions use digits, with overrides in `captions` (keys are the exact line texts: update the key if TTS forces a reword).

Hook pattern: **real-world setup** (a team and its coach share cookies).
Title: "When Does n + 1 Divide n² + k? | AMC 10 Number Theory". **Thumb hook: "Fair Share?"** It beat the runner-up because the title carries the exact maths a kid would search and the thumb carries the story.
Other pairs considered: "1,000 Values of k, 4 Fair Shares | AMC 10 Divisors" + "Test Them All?" (runner-up; the title doesn't say what the problem is); "Exactly 4 Teams Can Share | AMC 10 Number Theory" + "Any Crumbs?"; "Can the Coach Share n² + k? | AMC 10 Number Theory" + "Split It Even?"; "Think You Need 4 Divisors? | AMC 10 Number Theory" + "Off By One" (gives the trap away).
Sign-off: "Happy solving!". meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Colours: baked cookies = warm tan with ink outline; the cookies handed over and the coach = purple `#7b61ff`; the ONE extra cookie = orange `#f59e0b`; `k + 1` = orange; working divisors / answers = green `#0cc281`; traps and crossed-out items red `#ef4343`.
- The extra cookie is always orange, from the moment it is found, and the "+1" inside `k + 1` has the same orange. That link is the whole lesson.
- k's bag stays CLOSED with only the label "k" (never a countable number of cookies), except in sol1-left L2–L4, where k = 7 on purpose.
- Never show 16, 81, 625, 15, 80 or 624 before `sol1-answer`. Never show "5 divisors" before `sol1-left` L5, or `n + 1` divides `k + 1` before `sol1-left` L1. Never highlight choice B before `sol1-answer` L3.
- In the variant, never show "3 divisors", any square or 6 before `variant-answer`. State no choices for it.
- All maths ≥ 48 px, `\dfrac` for fractions, stage above y = 860.

## The cookie figure (reused)
Three kid rows. Row r (0, 1, 2) at y = 250 + 150r: kid avatar circle (radius 44, plain face, label "kid") at x = 260; three cookies (radius 46) at x = 440, 560, 680.
Coach row at y = 700, purple cap: avatar at x = 260, empty slots (dashed circles) at x = 440, 560, 680.
Bag labelled "k" at x = 900, y = 700. Right panel for text and equations: x from 1040 to 1840.
In the hand-over, the cookies of the LAST column (x = 680) travel down to the coach's slots at 440, 560, 680. The four rows then read 2, 2, 2, 3, and the coach's cookie at x = 680 is the orange one. All travel is along clear paths, one cookie at a time.
The drawing has 3 kids. When the voice says "n kids", keep it and relabel (don't draw more rows): brackets "n rows", "n in each row", tag "same move for any n".

## Scenes
**intro**: from frame 0, the 3 kid rows of 3 and the empty coach row. L0 the closed bag "k" drops in beside the coach. L1 dashed outline round all four people, "?" beside it. No equation yet.
**question**: full card up by ~8 s: "For how many integers k with 1 ≤ k ≤ 1000 are there exactly 4 positive integers n for which `\dfrac{n^2+k}{n+1}` is an integer?" plus the choices row. L0 Mark "how many integers k", then "exactly 4 positive integers n". L1 Mark the fraction, then "is an integer". L2 name line, no wordmark.
**asked**: cookie figure left, fraction big on the right. L0 brackets "n kids", "n each"; `n²` in the fraction lights up. L1 bag lights with `+ k` in the numerator; then the four people light with `n + 1` below: tag "n kids + 1 coach". L2 goal chip "Count each k with exactly 4 team sizes n", tag "nothing left over = integer".
**try1**: pause card with the full question visible, `<Countdown seconds={5}>`.

**sol1-share** (chapter "Solution 1: Share the cookies"): bag parked at the edge, dimmed.
 L0 rows of 3 light one by one, `3 × 3 = 9`. L1 the last column turns purple and travels to the coach. L2 row counts 2, 2, 2, 3; the coach's third cookie turns orange, "1 left over"; `9 = 4 × 2 + 1`. L3 relabel: row bracket "n", handed cookie "1", kept bracket "n − 1". L4 coach bracket "n = (n − 1) + 1"; then `n^2 = (n+1)(n-1) + 1` with the orange 1; pulse "always 1 left".
**sol1-left**: 
 L0 orange cookie slides next to the k bag, joint label `k + 1` ("still to share"). L1 `n + 1` people under it, then rule card "n + 1 is a divisor of k + 1". L2 chip "Test: k = 7", 8 cookies (7 tan + 1 orange), list `8: 1, 2, 4, 8`. L3 the 1 is struck in red, tag "group of 1 = 0 kids". L4 the 8 cookies regroup into 2 groups of 4, 4 groups of 2, 8 groups of 1; small table "group n + 1: 2, 4, 8 / kids n: 1, 3, 7"; "3 team sizes". L5 "4 divisors − 1 = 3" beside "**5** divisors − 1 = 4", the 5 pulsing.
 On L4 the number of GROUPS of cookies is not the group size: label the piles as "2 people: 4 each", "4 people: 2 each", "8 people: 1 each".
**sol1-five**: five slots in a line, X = 360, 660, 960, 1260, 1560, y = 420, boxes 160 wide.
 L0 empty slots; arcs join slots 1–5 and 2–4, tag "partners multiply to the number". L1 the middle slot loops to itself, gets `m`, and `m × m = m²`. L2 fill 1, p, m, q, m² in turn; bracket over p "only p between 1 and m". L3 side row "divisors of m: from this list → 1, p?, m"; then "if m is prime: m² has only 1, m, m²" struck in red (3 slots, not 5). L4 side row becomes `m: 1, p, m`, arc from p to itself, `m = p × p`. L5 empty gap between 1 and p pulses, "nothing here → p is prime"; then `m² = (p × p)² = p⁴`, badge "exactly 5 divisors → prime⁴".
**sol1-answer**: 
 L0 `k + 1 = p⁴ ≤ 1001`. L1 rows `2⁴ = 16`, `3⁴ = 81`, `5⁴ = 625`, each on its words. L2 `7⁴ = 2401` in red, struck, "> 1001". L3 a "− 1" column turns the rows into `k = 15`, `k = 80`, `k = 624`; badge "B  3", chime at the END of the line.

**sol2-divide** (chapter "Solution 2: Algebra and exponents"): equations only, one row per line, rows at y = 200, 350, 510, 690.
 L0 `n² − 1 = (n+1)(n−1)`. L1 `n² + k = (n² − 1) + (k + 1)`, −1 and +1 pulse together ("take 1 away, add 1 back"). L2 the row `\dfrac{(n+1)(n-1)}{n+1} + \dfrac{k+1}{n+1}` with both (n + 1) factors in the FIRST fraction cancelled, then `= (n − 1) + \dfrac{k+1}{n+1}`. L3 tag "integer" under n − 1, "must be an integer" under the fraction, orange k + 1.
**sol2-count**:
 L0 small reminder "4 values of n + the divisor 1 = 5"; formula chip "each exponent + 1, then multiply". L1 `p^t`: exponents list `0, 1, …, t`, tag "t + 1 choices". L2 `(t + 1) = 5`, tag "5 is prime: 5 = 5 × 1 only". L3 `t = 4`, `p⁴: 16, 81, 625`. L4 chip "k = 15", table header "n: 1, 3, 7, 15" with `\dfrac{n^2+15}{n+1}`. L5 `16/2 = 8`, `24/4 = 6`, `64/8 = 8`, `240/16 = 15` as `\dfrac`s, each on its number, green checks. L6 two cards: "algebra = speed", "cookies = why".
**traps** (chapter "Common traps"): choice cards left, working right.
 L0 "4 divisors?" red; the k = 7 case returns: `8: 1̶, 2, 4, 8 → only 3 values of n`. L1 row of tiles `1⁴ = 1, 2⁴ = 16, 3⁴ = 81, 4⁴ = 256, 5⁴ = 625`, count 5, card D. L2 the `1⁴` tile turns red: `k + 1 = 1 → k = 0`, "k starts at 1". L3 the `4⁴` tile turns red: `256 = 2⁸ → 8 + 1 = 9 divisors`. L4 card C: tiles 16, 81, 256, 625, count 4, with 256 red. L5 card A: tiles 81, 625 only, a dashed gap at 16, "2 is prime!". L6 card E: a sixth tile `6⁴ = 1296`, "> 1001", red.
**variant** (chapter "Your turn"): card with the fraction, "1 ≤ k ≤ 200", "exactly 2 positive integers n", "How many k?". L0 the 200 pulses. L1 the 2 pulses.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `2 + 1 = 3 divisors of k + 1`. L1 three slots `1, p, p²`, the middle one loops to itself, "p prime". L2 tiles `2² = 4, 3² = 9, 5² = 25, 7² = 49`. L3 `11² = 121, 13² = 169`; then `17² = 289 > 201` struck in red. L4 k row `3, 8, 24, 48, 120, 168`, badge "6 values of k", chime at line end.
**recap** (chapter "Recap"): L0 `\dfrac{n^2+k}{n+1} = (n-1) + \dfrac{k+1}{n+1}`, orange leftover pulses. L1 "n + 1 divides k + 1", then the divisor list `1̶, p, p², p³, p⁴` with "4 allowed". L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Fair" / "Share?" at 96 px ("Share?" in red `#ef4343`), left side. Figure on the right, about 620 × 560: 3 rows of 3 big cookies, below them a closed bag with a big "k", and four hands or avatars (3 kids + the coach in the purple cap) round them with one "?" at the centre. No answer, no "+1 left over", no divisor list, no choices.
