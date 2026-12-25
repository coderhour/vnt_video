# Builder brief: 2026-12-25-fibonacci-fractions-forever

Question id: `amc_practice_amc10_algebra_template:c6-086` (AMC 10, level 4)
Prompt: The Fibonacci numbers are \(F_1=F_2=1\) and \(F_{n+1}=F_n+F_{n-1}\) for \(n\ge2\). What is \[\sum_{n=3}^{\infty}\frac{F_n}{F_{n-1}F_{n+1}}=\frac{2}{1\cdot3}+\frac{3}{2\cdot5}+\frac{5}{3\cdot8}+\cdots?\]
Choices: A 1/2, B 5/4, **C 3/2 (correct)**, D 5/3, E 5/2.
Core trick: F_n = F_{n+1} − F_{n−1}, so each term is 1/F_{n−1} − 1/F_{n+1}; the sum telescopes with a gap of two rows and leaves 1 + 1/2.
Solution 1: add five fractions as money and bound the rest (only 3/2 fits). Solution 2: split and cancel (exact).
Variant: same adding rule, list 1, 3, 4, 7, 11, 18, … → **4/3**.

Hook pattern: **trap-first** (as assigned): 5/4 is the choice nearest to the total after four fractions (≈ 1.298). Paid off in `sol1-cents` line 4 and `traps` line 1. Sign-off: `<SignOff text="Keep exploring!" />`.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here.
Duplicate check: no other video or sibling sums Fibonacci fractions (`2026-12-25-fibonacci-stairs-gcd` is a gcd, `2026-10-30-fibonacci-2024` a remainder question).

## Look
All algebra, no figure to scale except the money bar. `\dfrac` everywhere, digits ≥ 48 px. One idea per row; each row appears on its own line of voice.
Fixed colors: the number before = purple #7b61ff, the top ("this one") = orange, the number after = green #0cc281. Red only for traps.

LIST (reused): tiles `1 1 2 3 5 8 13 21 34 …` in one row. A sliding three-tile window marks before / this / after in purple / orange / green.

BAR (Solution 1): horizontal money line from $0 to $2, x = 200 + 760·dollars px (so $2 is at x = 1720). Five blocks laid end to end with the exact widths 0.667, 0.300, 0.208, 0.123, 0.077, ending at 0.667, 0.967, 1.175, 1.298, 1.376. Choice ticks above the line: 1/2 at 0.50, 5/4 at 1.25, 3/2 at 1.50, 5/3 at 1.667; 5/2 is off the end (small arrow "5/2 →"). Ticks carry only the fraction; dollar labels come when spoken.

ROWS (Solution 2), four columns so that a minus piece lines up with the equal plus piece two rows down:
```
2/(1·3)  =  1   − 1/3
3/(2·5)  = 1/2  − 1/5
5/(3·8)  = 1/3  − 1/8
8/(5·13) = 1/5  − 1/13
   ⋮
```
The minus piece of a row and the plus piece two rows down are struck TOGETHER, in the same tint (1/3 pair one tint, 1/5 pair another), joined by a thin arc. −1/8 and −1/13 stay unstruck but dim, with "cancels in row 5" / "row 6" as small notes.

## Never show X before line Y
- 3/2 as the answer / choice C highlighted: not before `sol1-answer` line 3 (it is a plain choice and a plain tick until then). The dollar label $1.50 also only there.
- The split "1 − 1/3" and the word "neighbors' difference": not before `sol2-split`. In `asked` only the positions (before / after) are shown.
- 1 + 1/2 together: not before `sol2-cancel` line 5.
- Variant: 4/3 only on `variant-sol` line 5; no split pieces in `variant` or `try2`.
- Money values are rounded: always "≈" on screen except 3/10 = 30¢, which is exact.

## Scenes
- intro: frame 0 shows "2/(1·3) + 3/(2·5) + 5/(3·8) + …" big, with "= 5/4 ?" in red. Line 1: red ✗ lands on 5/4 on "trap". Line 2: the "…" slides on with 8/(5·13), 13/(8·21) fading in at the right.
- question: the full question card (prompt exactly as above, sigma form included) and five choices are up from the scene's first frame. Line 1 the "F₁ = F₂ = 1" part glows; line 2 the rule glows; lines 3–4 the fractions as read (including + ⋯); lines 5–6 the choices as read; line 7 calm.
- asked: line 1 LIST tiles pop in one by one, as read. Line 2 the window sits on 1, 2, 3 (the SECOND 1) and copies fly into 2/(1·3); then it steps to 2, 3, 5 → 3/(2·5) and to 3, 5, 8 → 5/(3·8).
- try1: question card and choices stay, `<Countdown seconds={5}>`.
- sol1-cents: BAR. Line 1 the empty line with the choice ticks. Line 2 blocks "2/3 ≈ 67¢", "3/10 = 30¢". Line 3 "5/24 ≈ 21¢", "8/65 ≈ 12¢" with "8/(5·13)" above it. Line 4 "≈ $1.30" at the bar's end, ticks 1/2 and 5/4 turn gray and are crossed out. Line 5 "13/168 ≈ 8¢" with "13/(8·21)" above it.
- sol1-jump: line 1 "≈ $1.38" at the bar's end and "+ the rest = ?", then the bar shrinks to the top. Line 2 LIST, an arc from 5 to 13, "13 = 8 + 5 = 5 + 5 + 3" (show the 8 breaking into 5 + 3), with the two 5s orange and the 3 purple. Line 3 "3 is at least half of 5" with "5 = 3 + 2, and 3 is the bigger part", then "2 is exactly half: 2, 1" as a small second example: 5 = 2 + 2 + 1. Line 4 arcs with "2 → 5: ×2.5", "3 → 8: ×2.67", "5 → 13: ×2.6", then the box "2.5 ≤ jump < 3".
- sol1-tail: line 1 "8/(5·13)" beside "21/(13·34)" (two places later), arrow on the top "< ×3". Line 2 arrows on both bottom numbers "≥ ×2.5" each, then "2.5 × 2.5 = 6.25 > 6". Line 3 "< 3/6 = 1/2", then "each fraction < 1/2 of the one two places before". Line 4 "12¢ + 8¢ ≈ 20¢", then "next two: < 1/2 of 20¢", "next two: < 1/4 of 20¢", … Line 5 a unit square filled by 1/2, 1/4, 1/8, … (never past full), then "the rest < about 20¢".
- sol1-answer: BAR back full size. Line 1 a tinted window from 1.37 to 1.58 with both labels (true limits: more than 1.3755, less than 1.5760). Line 2 the 5/3 tick gets "≈ $1.67" and is crossed out; "5/2 = $2.50" is crossed out too. Line 3 the 3/2 tick glows with "$1.50", Answer C, chime at the line's end.
- sol2-split: line 1 the bar and choices leave the stage. Line 2 "2/(1·3) = (3 − 1)/(1·3)". Line 3 "3/(1·3) − 1/(1·3)", the 3s struck in the first and the 1s in the second → "1/1 − 1/3". Line 4 "2/3 = 1 − 1/3" with a tick.
- sol2-why: line 1 LIST window: "before + this = after" (2 + 3 = 5 beneath). Line 2 "this = after − before", then the general row "F_n = F_{n+1} − F_{n−1}" small. Line 3 "3/(2·5) = (5 − 2)/(2·5) = 1/2 − 1/5". Line 4 "5/(3·8) = (8 − 3)/(3·8) = 1/3 − 1/8".
- sol2-cancel: ROWS. Line 1 rows 1–3, the 1/3 pair struck. Line 2 row 4 slides in with "8 = 13 − 5" small, the 1/5 pair struck, then the dots. Line 3 1 and 1/2 glow; two empty dashed boxes appear above row 1, labelled "no rows here". Line 4 a cut-off line under row 4: the pieces −1/8 and −1/13 glow, "3/2" is NOT shown; they then become −1/21, −1/34, … and fade toward "→ 0". Line 5 "1 + 1/2 = 3/2", Answer C, chime at the end. Line 6 two pills: "Squeeze: choices far apart" and "Split: exact sum".
- traps (red cards, one per line): B "after 4 fractions ≈ 1.30, near 5/4 = 1.25" with a dotted bar growing past it; A "1 + 1/2" with the 1 faded and "lost!"; E "1 + 1 + 1/2 = 5/2" with the extra 1 struck, and the LIST's two 1s circled ("only the second 1 is a 'number before'"); D "5/3 ≈ 1.67 > 1.58".
- variant / try2: the card. Line 1 tiles 1, 3 and "add the last two". Line 2 tiles 1 3 4 7 11 18 …. Line 3 "3/(1·4) + 4/(3·7) + 7/(4·11) + ⋯ = ?". Countdown 5 in try2, card stays.
- variant-sol: ROWS layout. Line 1 "3/(1·4) = 1 − 1/4". Line 2 "4/(3·7) = 1/3 − 1/7", "7/(4·11) = 1/4 − 1/11". Line 3 the 1/4 pair (rows 1 and 3) struck, then row 4 "11/(7·18) = 1/7 − 1/18" slides in and the 1/7 pair (rows 2 and 4) is struck, dots. Line 4 1 and 1/3 glow. Line 5 "1 + 1/3 = 4/3", chime.
- recap: line 1 "(after − before)/(before · after) = 1/before − 1/after". Line 2 the main ROWS small, with 1 and 1/2 glowing. Line 3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Stopped too soon?" ("too soon?" in red). Figure, big: "2/(1·3) + 3/(2·5) + 5/(3·8) + …" in the three colors, the "…" oversized and running off the right edge. No 3/2, no choices.

Title / thumb pairs considered:
1. "Fibonacci Fractions, Forever: Is It 5/4? | AMC 10 Algebra" / "Stopped too soon?" (chosen)
2. "Fibonacci Sum Forever: Think It's 5/4? | AMC 10 Series" / "Where does it land?"
3. "1, 1, 2, 3, 5, 8 in an Endless Sum | AMC 10 Algebra" / "Who has no partner?"
4. "This Fibonacci Sum Never Ends | AMC 10 Infinite Series" / "But it lands!"
5. "Add Fibonacci Fractions Forever | AMC 10 Telescoping" / "Watch them cancel!"
Pair 1 beats pair 2: its thumb names the actual slip behind 5/4, so title and thumb complete each other.
