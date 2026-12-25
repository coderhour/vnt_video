# Builder brief: 2026-12-24-ten-coins-flip-three

Question `amc_practice_amc10_mock_test_template:c1-989` (AMC 10, level 4): ten coins in a circle, all heads; a move flips
three neighbours; fewest moves to get all tails? Answer **10 (choice E)**. Choices A 4 · B 5 · C 6 · D 8 · E 10.
Variant: 12 coins → **4**. `verify.py` checks both by BFS over real move sequences and asserts every move/coin list below.
59 narration lines, `caption_digits: true`. App-first (`"mp4": "pending"`): no full render.

Hook pattern: **guess first** (assigned). Sign-off: `<SignOff start={at('recap', 3, 0.1)} text="You have got this!" />`.
Title: "10 Coins in a Circle, Flip 3 at a Time | AMC 10 Parity" (54 chars). **Thumb hook: "Is 4 Enough?"**
Pairs considered: (1) chosen; (2) "Turn All 10 Coins to Tails | AMC 10 Logic Puzzle" / "How Few Moves?";
(3) "Flip 3 Neighbors, Again and Again | AMC 10 Parity" / "Guess First!"; (4) "The Coin Circle That Fights Back | AMC 10
Puzzle" / "All Tails?"; (5) "Think 4 Moves Will Do It? | AMC 10 Parity" / "One Stubborn Coin". Chosen beats (2): the title
states the whole puzzle in search words (coins, circle, flip) and the thumb carries the real trap (choice A).
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py.

## Global look
Line numbers are 0-based, as in `at(scene, i, t)`.
- One reusable **Ring** component (props: n, face of each coin, used moves, highlighted coins, number labels on/off).
  Centre (520, 470), coin centres on radius 250, coin r = 54. Coin k is at angle −90° + (k−1)·360/n (screen, clockwise), so
  **coin 1 is at the top**, numbers go clockwise and coin 10 is just left of the top. Positions for n = 10:
  1 (520,220) · 2 (667,268) · 3 (758,393) · 4 (758,547) · 5 (667,672) · 6 (520,720) · 7 (373,672) · 8 (282,547) · 9 (282,393) · 10 (373,268).
  Same geometry for n = 12 (neighbour spacing 129 > 108, no overlap).
- Coin faces: heads = gold `#ffd23f` with "H"; tails = slate blue-grey `#7d8fa9` with white "T" (48 px letters, so colour is
  never the only cue). A flip = quick horizontal squash (scaleX 1 → 0 → 1), face changes at 0. Always show the true face after each step.
- Coin numbers: 48 px, dark grey, INSIDE the ring at radius 155. Appear from `asked` line 2 on (not in intro/question).
- **Move token** = purple `#7b61ff` dot (r 20) OUTSIDE the ring at radius 340, at the angle of its middle coin, plus a purple arc on
  radius 318 spanning exactly its three coins (±(360/n) degrees; extend 8° past the outer coins). Used = solid purple. Skipped = hollow
  grey ring. Undecided = nothing or faint "?". Overlapping arcs: alternate radii 312/326 so both can be seen. When all ten
  moves are used, show tokens only (ten arcs are a tangle); flash one arc at a time.
- Flip-count badges: small "×1/×2/×3" beside a coin only where named (green `#21c45d` when odd, red `#ef4343` when even).
- Right panel x 1000–1880 for text / rows / tables. Everything above y ≈ 860 (captions). Maths ≥ 48 px.

## Never show X before Y
- Never show the answer 10 as a move count, all ten tokens lit, or an all-tails ring before **sol1-all line 1** (tokens fill) /
  **line 2** (all tails). "10 moves" + badge E only on sol1-all line 3. Choice chips stay neutral until then.
- Intro must not show a finished four-move plan or an all-tails end state. The word "4" never gets a tick.
- In `sol1-rule` don't resolve any start. Don't draw the jump-by-three star before sol2 line 5.
- Variant: no "4", no star, and no used tokens before variant-sol. try2 shows only the question and the plain heads ring.

## Scenes
- **intro**: ring of 10 heads from frame 0, centred at (960, 450). Line 0: a purple arc sweeps coins 1–3 and they flip to T, then
  the arc moves to coins 3–5: coin 3 goes back to H, 4 and 5 become T (quietly shows the fight). Line 1: freeze, big "?" in the ring centre, pill "Guess now!".
- **question**: ring slides to its home (520, 470), reset to all H. Right panel: full question text by line 0's start.
  Line 1: one arc, three coins flip, then back to all H before line 2. Line 2: underline "fewest moves" and "all ten tails". Lines 3–4: `Choices`
  A 4 · B 5 · C 6 · D 8 · E 10, each chip as it's named. Line 5: name line, no extra visual.
- **asked**: line 0: one enlarged coin H → T → H, "2 flips = back to heads", card "each coin: ODD number of flips". Line 1: the same
  arc applied twice, three coins H → T → H; card "each move: USE once or SKIP". Line 2: coin numbers fade in; token 3 with
  arc on coins 2, 3, 4; label "move 3 → coins 2, 3, 4".
- **try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.
- **sol1-rule**: line 0: coin 2 highlighted; tokens 1, 2, 3 pulse one after another, each arc covering coin 2. Line 1: panel shows
  the allowed patterns for moves 1, 2, 3: `use skip skip`, `skip use skip`, `skip skip use`, `use use use` (filled/hollow dots). Line 2: tokens 1 and 2 as
  "decide", token 3 with a lock "forced". Line 3: arrow chain travels round: coin 3 → move 4, coin 4 → move 5, … up to move 10 (locks, no used/skipped
  state). Line 4: 2 × 2 table of starts (move 1, move 2): 1 = use, skip · 2 = skip, use · 3 = skip, skip · 4 = use, use, result column empty.
- **sol1-starts** (ring resets to all H at each start; panel table keeps results):
  Line 0: token 1 used (coins 10, 1, 2 flip), token 2 hollow; coin 2 badge ×1; token 3 hollow. Line 1: coin 3 badge ×0, token 4 used (coins
  3, 4, 5 flip); panel strip `use skip skip | use skip skip | …`. Line 2: tokens 7 (coins 6, 7, 8) then 10 (coins 9, 10, 1); zoom ring on the
  seam between coins 10 and 1. Line 3: arcs 10 and 1 overlap on coins 10 and 1, badges ×2 red, both show H; table row 1 gets ✗ "10 and 1: heads".
  Line 4: tokens 2, 5, 8 used, others hollow. Line 5: coins 1–9 are T, coin 10 H with badge ×0 red; row 2 ✗. Line 6: tokens 1, 2 hollow, then 3, 6, 9 used.
  Line 7: coins 2–10 T, coin 1 H, ×0 red; row 3 ✗.
- **sol1-all**: line 0: tokens 1 and 2 used, coin 2 badge ×2 (red) → token 3 used, badge ×3 (green). Line 1: tokens 4 … 10 fill in turn clockwise.
  Line 2: ×3 green badge on every coin, all T. Line 3: row 4 ✓, "10 moves", Answer badge **E 10**, chime at END of line.
- **sol2**: ring all H, no tokens. Line 1: two panel rows with dots: `coin 2: moves 1 2 3`, `coin 3: moves 2 3 4` (align 2 and 3 in the same columns). Line 2: 2 and 3
  boxed grey "shared"; 1 and 4 glow orange `#ff9f1c`. Line 3: `move 1 = move 4`, with both-used / both-skipped dot pairs. Line 4: the link chord
  1–4 drawn on the token circle, rotates once round to show it holds everywhere (faint, leaves no trace). Line 5: orange chords 1 → 4 → 7 → 10 drawn as spoken
  between token positions (radius 340 through the ring interior; dim coins to 35%). Line 6: 10 → 3 (small label "10 + 3 = 13 → 3"), 3 → 6 → 9 → 2
  → 5 → 8 → 1: closes the ten-point star. Line 7: count "10 of 10 moves visited"; cards "all used" / "all skipped". Line 8: "all skipped" crossed (ring all H); "all used" ✓, `10`.
  Line 9: "When to pick it" card: "the pattern wraps around a circle".
- **traps** (red cards on the panel, ring on the left shows the try):
  A 4: line 0 `3 × 3 = 9 coins`, `+ 1 more move`; ring shows moves 1, 4, 7 (coins 10, 1, …, 8 → nine coins) then 10. Line 1: coins 10 and 1 ×2 red, H.
  B 5: line 2 `5 × 3 = 15 flips → odd`. Line 3: `odd + odd + … (10 of them) = even`, pair the ten odds into five pairs, each "even". `15 ✗`.
  C 6 / D 8: line 4 `6 × 3 = 18 even`, `8 × 3 = 24 even`, tag "passes, but…". Line 5 (D card): tokens 1, 2 hollow, other eight used; coins 3 and 10 H
  with ×2, rest T. Line 6 (C card): tokens 1, 2, 4, 5 hollow, used 3, 6, 7, 8, 9, 10; coins 6 and 10 H with ×2, rest T. Line 7: "fewer than 10 → at least one coin stays heads".
- **variant**: ring n = 12, all H, numbers on, question card.
- **try2**: pause card, variant question visible, `<Countdown seconds={5}>`.
- **variant-sol**: line 0: chords 1 → 4 → 7 → 10 → 1 close as a square (label "10 + 3 = 13 → 1"). Line 1: loop's four tokens orange; the other eight
  hollow. Line 2: arcs 1 (coins 12, 1, 2), 4 (3, 4, 5), 7 (6, 7, 8), 10 (9, 10, 11) sit side by side; make the 8° extension 0 here so arcs don't touch.
  Line 3: all 12 flip to T, ×1 green. Line 4: `3 moves × 3 = 9 < 12`, green badge **4 moves**, chime at the end.
- **recap**: three cards, one per line: "twice = nothing: use or skip", "every coin odd → moves 3 apart match", "jump by 3" with small star (n = 10)
  and square (n = 12) side by side. SignOff on line 3.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Is 4 Enough?"** at 96 px, "4" in red `#ef4343`. Figure: big ring of ten coins with one purple arc over three
neighbours (coins 2, 3, 4) showing T, the other seven H (true state after one move). No coin numbers, no token star, no "10" anywhere
except the chip, no choice row. Check at 0.25 scale.
