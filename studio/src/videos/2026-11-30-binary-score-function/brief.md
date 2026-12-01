# Build brief: 2026-11-30-binary-score-function

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c6-082` (difficulty 5). Answer **29**
(Choice C, index 2). Variant (same f, n < 256, how many have f(n) = 0?) answer **49**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.
App-first: `meta.json` has `"mp4": "pending"`; no full render unless the orchestrator says so.
`meta.json` description has a `CHAPTERS` placeholder line: replace it with the chapter lines from `tts.py`.

Hook pattern: **real-world setup** (a number game: double = win a point, double plus one = lose a point).
Sign-off: "See you at the next one!" -> `<SignOff text="See you at the next one!" />` on recap L3.

Bank prompt (verbatim on the question card, KaTeX): "A function is defined on the positive integers by f(1)=1,
f(2n)=f(n)+1 and f(2n+1)=f(n)-1 for every n >= 1. For how many positive integers n < 256 is f(n)=1?"
Choices A-E in this order: 20, 28, 29, 36, 64.

**No bank figure.** Core visual objects (keep consistent in every scene):
- **Number node**: circle r=54, white fill, 4 px grey `#333` border, number in Nunito 900 ~56 px.
- **Win step** (x2, +1 point): arrow in primary green `#0cc281`, label chip "×2  +1" (>=48 px).
- **Lose step** (x2+1, -1 point): arrow in secondary purple `#7b61ff`, label chip "×2+1  −1". Do NOT use red `#ef4343` for
  lose steps (red is reserved for traps).
- **Score chip** under a node: small pill "score 2" (or just the number in a rounded badge), Nunito 800, 48 px.
- **Step letters**: W (green tile) / L (purple tile), tiles 90x90, for step strings like W L L W.
- **Binary digit tiles**: 100x120 tiles, leading 1 grey, then each trailing 0 tile green-tinted (win) and each 1 tile
  purple-tinted (lose) — same colour code as the steps (that is the "aha").

## Global rules
- Full question card AND choice row by ~8 s (card appears during question L2 at the latest; choices on L5).
- Never show 29, a ✓ on C, or the 1/2/6/20 group counts before sol1-count. 29 first appears on sol1-count L7
  (green ✓ on choice C then; chime at END of that line).
- Never show 49 before variant-answer L6 (chime at END of L6). Variant + try2 cards show only the variant question.
- Shown == said: every number spoken is on screen at that moment.
- The intro/asked scenes may show f(2)=2, f(3)=0 only. No list of score-1 numbers before the pause.

## Scenes

### intro (chapter "The question", ≤ 8 s)
Figure on screen from frame 0: a small game board — node **1** at (960, 300) with score chip "1"; two arrows down to
node **2** (720, 560, green arrow, chip "×2 +1") and node **3** (1200, 560, purple arrow, chip "×2+1 −1"). Score chips
under 2 and 3 stay as "?" (no values yet).
- L1: "double to win" -> green arrow pulses; "double plus one to lose" -> purple arrow pulses.
- L2: big text top-right "n < 256 ... score = 1 ?" (KaTeX `n<256`, `f(n)=1\,?`).

### question
- L1 "Hi, I'm Vantee." keep the board, small.
- L2-L3: question card slides in (left ~60% of frame): f(1)=1 on L2, then `f(2n)=f(n)+1` and `f(2n+1)=f(n)-1` written on
  L3 (highlight each as it is said).
- L4: "n < 256", "f(n)=1" highlighted with Mark sweep.
- L5: choice row A-E: 20 · 28 · 29 · 36 · 64 (each lights as spoken).

### asked
Right panel, equation rows:
- L1: "score of n comes from a smaller number" arrow from small node to bigger node.
- L2: two rule rows coloured: green `f(2n)=f(n)+1` "doubling: +1", purple `f(2n+1)=f(n)-1` "doubling plus one: −1".
- L3: row `2 = 1\times 2 \;\Rightarrow\; f(2)=1+1=2` ; score chip under node 2 fills "2".
- L4: row `3 = 1\times2+1 \;\Rightarrow\; f(3)=1-1=0` ; chip under 3 fills "0".
- L5: goal pill: "n = 1, 2, …, 255 with f(n) = 1".

### try1 (pause, hold 5)
`<Countdown seconds={5}>`; question card + choices still visible.

### sol1-path (chapter "Solution 1: walk the steps")
Path strip built RIGHT to LEFT (working backwards), nodes on y=360 at x = 260 (1), 620 (2), 980 (5), 1340 (11), 1700 (22).
- L1: node 22 appears at x=1700.
- L2: "22 = 11 × 2" row under the strip; node 11 appears; green arrow 11 -> 22 labelled W "×2".
- L3: "11 = 2 × 5 + 1"; node 5; purple arrow 5 -> 11 labelled L "×2+1".
- L4: "5 = 2 × 2 + 1" (purple arrow 2 -> 5), then "2 = 1 × 2" (green arrow 1 -> 2).
- L5: now replay forwards: a highlight dot travels 1 -> 2 -> 5 -> 11 -> 22, step letters W L L W light up under the arrows
  in order.
- L6: score chips fill in under the nodes as said: 1, 2, 1, 0, 1 (row `1+1-1-1+1=1`); chip under 22 turns green "f(22)=1".
- L7: side note: "halve, drop the remainder: 22 → 11 → 5 → 2 → 1" with small "÷2" arrows going left. Message: one path back.

### sol1-rule
- L1: big formula row: `f(n) = 1 + (\text{wins}) - (\text{losses})` (wins green, losses purple).
- L2: balance-scale or two equal bars: "wins = losses" -> f(n)=1.
- L3: "steps = wins + losses = even" chip.
- L4: "each step at least doubles": row `1 \to 2 \to 4 \to \cdots` with "≥ ×2" tag.
- L5: all-lose chain shown left to right as small nodes: 1, 3, 7, 15, 31, 63, 127, 255 (each with a purple arrow);
  255 gets a green "✓ < 256".
- L6: an 8th step: row "8 steps ≥ 2^8 = 256" in red-outlined box with "too big"; result chip "at most 7 steps".
- L7: four group cards appear, EMPTY counts: "0 steps", "2 steps", "4 steps", "6 steps" (cards at x = 300, 740, 1180,
  1620; y = 640). No numbers inside yet.

### sol1-count
The four group cards stay at the bottom (y ~ 700); fill each as counted.
- L1: card "0 steps" -> "n = 1", count **1**.
- L2: two step strings: W L as mini path `1→2→5`, and L W as `1→3→6`; card "2 steps" count **2**.
- L3: the six step strings for 4 steps, in a 3x2 grid of W/L tile rows: WWLL, WLWL, WLLW, LWWL, LWLW, LLWW. Card count **6**.
- L4: under the 6 strings show the numbers they reach, as said: 19, 21, 22, 25, 26, 28 (exact mapping:
  WWLL→19, WLWL→21, WLLW→22, LWWL→25, LWLW→26, LLWW→28). Circle 22 = our example.
- L5: six blank step slots `_ _ _ _ _ _`; three of them fill with W as "pick three spots" is said.
- L6: row `\dfrac{6\times5\times4}{3\times2\times1}=20`; card "6 steps" count **20**.
- L7: sum row `1+2+6+20=29`; choice row returns, C gets green ✓ (the one strong motion beat). Chime at END of L7.

### sol2 (chapter "Solution 2: think base two")
- L1: title "base 2".
- L2: rows `5 = 101_{\text{two}}` then `5\times2 = 10 = 1010_{\text{two}}`: a green 0 tile slides onto the end.
  Side note "like 37 × 10 = 370" (base ten).
- L3: `5\times2+1 = 11 = 1011_{\text{two}}`: a purple 1 tile slides onto the end of 101.
- L4: 22 = digit tiles **1 0 1 1 0** (leading 1 grey, then 0 green, 1 purple, 1 purple, 0 green).
- L5: the sol1 path strip (1→2→5→11→22 with W L L W) reappears above the tiles; draw thin connectors from each step letter
  to the digit below it: W↔0, L↔1, L↔1, W↔0.
- L6: rule card: "f(n) = 1 ⟺ digits after the leading 1: #0 = #1".
- L7: `256 = 100000000_{\text{two}}` (1 + eight 0 tiles) vs `255 = 11111111_{\text{two}}`; chip "≤ 8 binary digits".
- L8: "≤ 7 digits after the leading 1", even lengths 0, 2, 4, 6.
- L9: Pascal's triangle rows 0..6 (centred, top y~140), the middle entries 1, 2, 6, 20 (rows 0, 2, 4, 6) highlighted green;
  sum `1+2+6+20=29`.
- L10: "2n and 2n+1 → think base 2" tip card.

### traps (chapter "Common traps")
Choice row at top; each trap card red-outlined with the wrong choice in red and its working:
- L1 (A, 20): card "only the 6-step group: 20" — the four group cards with only "6 steps: 20" lit, others greyed out.
- L2 (B, 28): `2+6+20 = 28`, with the missing "n = 1 (0 steps): 1" card flashing back in green.
- L3 (D, 36): `1+2+6+20 = 29 \ne 36`, label "every balanced path is already counted".
- L4 (E, 64): `2^6 = 64` "all 6-step paths", with "balanced or not" struck; contrast "balanced: 20".

### variant (chapter "Your turn: score zero")
Card: "Same f. For how many n < 256 is f(n) = 0?" (no choices).

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer
Four group cards again: "1 step", "3 steps", "5 steps", "7 steps" at x = 300, 740, 1180, 1620.
- L1: row "losses = wins + 1 → steps odd".
- L2: L → node 3 (1 → 3 purple arrow), card "1 step" count **1**.
- L3: strings WLL, LWL, LLW (→ 11, 13, 14; 11 is a callback to the sol1 path), card "3 steps" count **3**.
- L4: `\dfrac{5\times4}{2\times1}=10`, card "5 steps" count **10**.
- L5: `\dfrac{7\times6\times5}{6}=35` (with "3×2×1 = 6" as a small note), card "7 steps" **35**.
- L6: sum row `1+3+10+35=49`, answer badge 49 green. Chime at END of L6.

### recap (chapter "Recap", hold 2)
- L1: key-idea card: "×2 → append 0, ×2+1 → append 1: the rules write base-two digits" with the 22 = 10110 tiles small.
- L2: "number → path → count the paths".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export, lib/Thumb.tsx ThumbFrame)
- Chip "AMC 10 Practice".
- Hook (96 px): **"Secretly Binary?"** (shares no key word with the title "f(2n) = f(n) + 1: How Many n Give 1?").
- Figure, big: the small tree 1 → 2 (green, ×2) and 1 → 3 (purple, ×2+1), next level 2 → 4, 5 and 3 → 6, 7, each node
  with its binary form small under it (1, 10, 11, 100, 101, 110, 111). No score chips, no 29, no choices.

## Figure checks
- Path strip coordinates are evenly spaced (360 px) — nothing implies a scale; arrows straight.
- Tree in the intro/thumb: 1 at (960,300); 2 at (720,560); 3 at (1200,560); (thumb next level 4/5 under 2, 6/7 under 3,
  ±120 px). Nodes are not to scale; no misleading geometry.
