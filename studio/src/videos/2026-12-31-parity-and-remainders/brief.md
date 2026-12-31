# Builder brief: 2026-12-31-parity-and-remainders (AMC 10 Core Strategies #9: Parity and remainders)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow math-explainer
steps 4–7. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a line only when TTS
mishears it, and list every reworded line. The `last-answer` / `challenge` scenes come from `challenges.py`, never by hand.
Structure, captions, SignOff, Thumb and PauseCard: copy from a built AMC 8 strategy video (`2026-11-24-parity`).

Voice: default. The equation lines have `captions` overrides; if you reword such a line, move its override to the new text.
Listen for "d", "p", "two k" and "four d". Only "Hi, I'm Vantee." says the name.

79 lines, about 8 min. All coordinates are 1920×1080 pixels, y down, content between y = 130 and y = 860. Line numbers start at 0 in each scene.

## Visual language

- **Remainder bead** = a round bead (radius 30) under a number, showing its remainder. One colour per remainder, everywhere:
  **0 blue `#3b82f6`, 1 amber `#f59e0b`, 2 purple `#7b61ff`, 4 pink `#ec4899`, 5 and 6 teal `#14b8a6`**; 3 and 7 neutral ink.
  Never use these colours for anything else. Green `#21c45d` = passed the test / right, red `#ef4343` = crossed out / wrong.
- **Signature motion, the sieve**: a horizontal bar (y = 560, x from 260 to 1660, height 70) with a dark label "÷ 4" (or 3, 8, 9) at its left end
  and one round hole per ALLOWED remainder, tinted in that remainder's colour. Number cards drop from above (y = 300), their bead pops
  out, then each card slides over a hole of its colour and falls through (lands at y = 740), or finds none, bounces once and turns grey with a red strike.
  About 20 frames per card, one after another. Use it in `intro` 3, `steps` 1–3, `demo` 4–5, `ex2-solve` 7.
- **Test stamp**: below the sieve a card is only "maybe" (grey outline). A test turns it green (✓) or red (✗). Never colour a survivor green before its test.
- Equations in KaTeX, each step its own row; finished rows dim to 45 % but stay.
- On screen "leaves 2" is written as the bead, or as "remainder 2".

## Scenes

- **intro**: frame 0 = nine digit tiles 1–9 in a shuffled row, 110 px wide, centres x = 400 + 140·k (k = 0…8), y = 460, a big "prime?" under them at y = 680.
  Line 0: the tiles swap places three times (seeded; end on 583947261). Line 1: a big "÷ ?" stamp at (960, 780). Do not reveal the 9 or "never". Line 2: name line.
  Line 3: title card "Parity and remainders", subtitle "used as a filter"; an empty sieve bar with "÷ ?" and unlabelled grey cards: many drop, two fall through.
- **signals**: three question-snippet cards, trigger phrase highlighted (Mark sweep): 0 "…is a **perfect square**", "…a **cube**", "…is also **prime**";
  1 "the **sum of its digits**…", "**rearrange the digits**…"; 2 "How many **positive whole numbers**…" with a long grey column of cases running off the screen.
- **steps**: line 0: "odd / even" = `÷ 2`, beads 0 and 1; then the 2 on the dial turns to "?" ("you choose"). Lines 1–3: numbered rows
  ① Pick a divisor with few remainders ② Cross out wrong remainders ③ Test the survivors; a small sieve on the right acts out each one.
- **demo**: four cards at y = 250: 1126 (x = 420), 1146 (x = 780), 1156 (x = 1140), 1176 (x = 1500), each last digit 6 underlined on line 0.
  Line 1: row `(2k)² = 4k²`, bead 0. Line 2: `(2k + 1)² = 4k² + 4k + 1`, a bracket under `4k² + 4k` "multiple of 4", bead 1.
  Line 3: the sieve "÷ 4" with holes 0 and 1; beads 2 and 3 shown crossed out. Line 4: `100 = 4 × 25`, the digits 26 and 46 light up, beads 2, both cards bounce off.
  Line 5: 56 and 76, beads 0, both fall through as "maybe". Line 6: `34² = 1156`, green ✓. Line 7: `35² = 1225`, a mini number line 1156 – 1176 – 1225 with 34² and 35² at the ends;
  1176 sits between two neighboring squares, red ✗, label "passed the filter, not a square".
- **safe**: line 0: two cards with beads 2 and 0, a "≠" between them. Line 1: 1156 and 1176, both bead 0, "same remainder ≠ same number", "maybe".
  Line 2: boxes `a + b` and `a × b`; a and b each flip to a bead; label "same final remainder". No example numbers here.
- **ex1**: question at the top: `p prime, p² + 20 prime: how many p?`. Line 1: "÷ 2": odd p → `odd + 20 = odd`, "crosses out nothing", the dial 2 turns red.
  Line 2: "÷ 3": a strip of the primes 5, 7, 11, 13, 17, 19 with beads 2, 1, 2, 1, 2, 1. Line 3: `1² = 1` bead 1; `2² = 4` bead 1; all six beads flip to 1, label "p²".
  Line 4: 20 with bead 2; `1 + 2 = 3`, bead 0: "multiple of 3". Line 5: "> 3" tag, the whole strip is struck out, "all p > 3: out".
  Line 6: cards p = 2, p = 3; `2² + 20 = 24` red ✗. Line 7: `3² + 20 = 29` green ✓, answer box "1 prime: p = 3" (chime).
- **ex2 / try2**: big `n + 3 × (digit sum of n) = 2034`, below it "How many n?". Choices A 1, B 2, C 3, D 4, E 28. PauseCard with `<Countdown seconds={5}>`.
- **ex2-solve**: line 0: "÷ 9". Line 1: `10 = 9 + 1`, `100 = 99 + 1`, `1000 = 999 + 1`. Line 2: a generic place-value row `a·1000 + b·100 + c·10 + e` splits into a grey block "multiple of 9" and
  `a + b + c + e` "digit sum" (letters only, no sample number). Line 3: `n + 3d` → `d + 3d = 4d` ("same remainder ÷ 9"). Line 4: `2 + 0 + 3 + 4 = 9`, 2034 bead 0, so `4d` bead 0.
  Line 5: "4 and 9: no common factor except 1" → `d` bead 0. Line 6: `1999: 1 + 9 + 9 + 9 = 28`, "d is at most 28". Line 7: a row of 28 small tiles d = 1…28
  (x = 150 + 60·(d − 1), y = 300) goes through the sieve "÷ 9" with one hole, 0: only 9, 18, 27 fall through; counter "28 → 3".
  Lines 8–10: three columns at x = 480, 960, 1440, each: d, `2034 − 3d`, digit sum, stamp:
  `9: 2034 − 27 = 2007`, digit sum 9 ✓ · `18: 2034 − 54 = 1980`, digit sum 18 ✓ · `27: 2034 − 81 = 1953`, digit sum 18 ≠ 27 ✗. Line 11: choice B green (chime).
- **ex2-check**: line 0: A red "stopped after 2007"; C red "no test". Line 1: D red "d = 36 > 28"; E red "no filter". Line 2: the intro tiles come back, `1 + 2 + ⋯ + 9 = 45 = 9 × 5`,
  bead 0 under the row while it keeps shuffling; "prime?" gets a red strike, "never".
- **ex3 / try3**: `a² + b² + c² + d² = 1920` as four empty square tiles (side 170, centres x = 510, 810, 1110, 1410, y = 420) with plus signs and "= 1920"; line 1: under the tiles `? + ? + ? + ? = ?`
  (never the letter d: it is Example 2's digit sum; draw empty boxes, not letters). Choices A 10, B 20, C 40, D 80, E 160. PauseCard.
- **ex3-solve**: the four tiles stay at the top (y = 260, side 130), work below.
  Line 0: "÷ 4": 1920 bead 0; a tile can hold bead 0 or 1. Line 1: two rows: `0 + 0 + 0 + 0` ✓ "all even"; `1 + 1 + 1 + 1 = 4`, bead 0, ✓ "all odd"; a small grey note "a mix fails" is allowed.
  Line 2: "÷ 8"; 1, 9, 25, 49 as nested odd squares or cards in a row. Line 3: arrows between them +8, +16, +24; then bead 1 under each.
  Line 4: "all odd": `1 + 1 + 1 + 1 = 4`, bead 4 pink; `1920 = 8 × 240`, bead 0; the "all odd" row is struck out.
  Line 5: all tiles shrink to half their side (one quarter of the area, ~30 frames; the strongest beat), `1920 ÷ 4 = 480`. Line 6: `480 = 8 × 60`, halve, `480 ÷ 4 = 120`; `120 = 8 × 15`, halve, `120 ÷ 4 = 30`. Keep a "halved ×1, ×2, ×3" counter.
  Line 7: `30 = 8 × 3 + 6`, bead 6; "even squares: 0 or 4", "odd squares: 1". Line 8: `1 + 1 + 4 + 0 = 6` as four beads. Line 9: the cards 1, 4, 9, 16, 25 with beads 1, 4, 1, 0, 1:
  16 and 4 are picked; `30 − 16 − 4 = 10 = 1 + 9`. Line 10: `1 + 2 + 3 + 4 = 10`. Line 11: the counter runs backwards: `10 → 20 → 40 → 80`, choice D green (chime, confetti).
- **ex3-check**: line 0: A, B, C red "too few doublings"; E red "one doubling too many". Line 1: `8, 16, 24, 32`; `64 + 256 + 576 + 1024 = 1920` ✓.
- **traps** (red cards): line 0: "÷ 6", primes 5, 7, 11, 13 with beads 5, 1, 5, 1. Line 1: 35 with bead 5 falls through the sieve, then `35 = 5 × 7` ✗. Line 2: Example 1's strip struck out, 2 and 3 outside the strike; 3 glows green.
  Line 3: a sieve "÷ 2" with holes 0 and 1: every card falls through; the dial moves on. Line 4: `2¹⁰⁰ ÷ 7: remainder?` (don't show the answer).
  Line 5: "no cases → no filter", label "Core Formula: Modular arithmetic".
- **tips**: line 0: a table "squares: 3, 4, 8", "cubes: 7, 9"; line 1 adds "digits: 9", "primes above 3: 6". Line 2: 1176, `÷ 4` ✓ "passed", `1 + 1 + 7 + 6 = 15`.
  Line 3: "multiple of 3 ✓, multiple of 9 ✗", "a square with a factor 3 has two of them", struck out. Line 4: `p, p + 2, p + 4`, three beads with remainders ÷ 3 taking all three values 0, 2, 1 in turn.
- **summary** (screenshot frame): title "Parity and remainders"; SIGNALS: squares, cubes, primes · digits · too many cases; STEPS: 1 pick a divisor with few remainders 2 cross out 3 test the survivors;
  DIVISORS: squares 3, 4, 8 · cubes 7, 9 · digits 9 · primes above 3: 6; hook "A filter says no. Only a test says yes." Then `SignOff` on the last line, text "Happy hunting!".

Every number said is on screen on its line; add no others besides those written here.

## As built (app preview, Dec 31): where the scenes differ from the plan above

- Cards drop to the sieve first, then slide along it, so they never cross the waiting row. Sizes and heights were adjusted so nothing sits below y = 845.
- `ex2-solve` 7: the 28 tiles are two rows of 14 (numbers stay readable); 9, 18, 27 rest at x = 480, 720, 960 and spread to the three columns on line 8.
- `safe` 2: the beads carry sample remainders 1 and 2 (sum 3, product 2). `ex1`: the question reads "How many primes p make p² + 20 prime?".
- `ex3-solve`: "fits" is grey text, not a green tick; the tiles move to 200 px only while they are halved. A grey "a mix leaves 1, 2 or 3: no".
- Thumb hook: "Shuffle 1 to 9: Ever Prime?" (the opening question in full).

## Thumbnail (`Thumb`)

Chip "AMC 10 Strategy", hook "Ever Prime?" (big), the nine shuffled digit tiles in a 3 × 3 heap, a few tilted, with two curved shuffle arrows. No 45, no "÷ 9", no "never".

## Short (`short/`, math-short + math-formula "Short" + math-strategy differences)

Chip "Core Strategy", 30–40 s: `hook`: "Math strategy! Shuffle the digits one to nine. Can the number ever be prime?" with the nine tiles → `steps`: a number and its digit sum leave the same remainder
by nine; `1 + 2 + ⋯ + 9 = 45`; the tiles keep shuffling over a blue 0 bead, so never prime (the strongest motion) → `use`: the demo's four numbers through the sieve "÷ 4", then 1156 = 34² ✓ and 1176 ✗ →
`reveal` (written by `challenges.py`: the four squares). Last frame = frame 0's tiles in the same order.

## Neutral content

The video and short never name a contest: `badge="Core Strategy"`, "Core Formula: <name>" labels. AMC 10 only in title, description, tags and the thumbnail chip.
