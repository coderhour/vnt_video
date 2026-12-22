# Builder brief: 2026-12-21-diagonal-step-paths

Question `amc_practice_amc10_mock_test_template:c4-086` (AMC 10, level 5). Answer **394 (choice D)**.
Choices on screen: A 42, B 197, C 325, D 394, E 1683. Variant (to (4, 4), same steps, puddle at (2, 2)) answer **54**.
Contract: `narration.json` (60 lines, `caption_digits: true`, coordinate captions in `captions`) + `verify.py`
(brute force over all 1683 step sequences; asserts every number below). Don't change maths or meaning.
`meta.json` has `"mp4": "pending"`: app-first, do NOT render video.mp4. Replace its `CHAPTERS` placeholder line with tts.py's chapter list.
Hook pattern: which is bigger / guess first ("double, or way more?"; resolved on L29: 394 is more than nine times 42).
Sign-off: "You have got this!" (`<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`).
Related older video: `2026-11-19-paths-under-diagonal` (AMC 8, right/up only = 42). Its grid/table code is a good base
(counting table, dashed line, zero cells); this one adds the diagonal neighbour.

Title: "42 Paths. Now Add a Diagonal Step! | AMC 10 Counting" (52 chars). **Thumb hook: "Double, or More?"**
(no word shared with the title). Pairs considered:
1. "Add a Diagonal Step: How Many Paths? | AMC 10 Counting" / "Double, or More?"
2. **"42 Paths. Now Add a Diagonal Step! | AMC 10 Counting" / "Double, or More?"** (chosen)
3. "Stay Under y = x With 3 Kinds of Steps | AMC 10 Counting" / "Count Them All?"
4. "Think It's 42? Diagonal Steps Change It | AMC 10 Counting" / "Under the Line!"
5. "One Shortcut Step, Way More Paths | AMC 10 Counting" / "How Many Now?"
Chosen over #1 because a number from the problem leads and it is exactly the intro's guess-first hook.

## Global rules
- L-numbers are 1-based over the whole narration (L1 = intro first line … L60 = "You have got this!").
- Never show **394** before L28 (except as plain choice D in the choice row from L5). The corner (5, 5) stays "?" until L28.
- Never show **1683** as a count before L45, **197** as "half" / the banned-diagonal count before L47 (plain choices only).
- Never show **54** before L57 (the variant corner stays "?" until then; 90, the no-puddle count, is never shown in the variant).
- Grid: maths coordinates, y UP. Suggested plane: origin at screen (300, 790), 1 unit = 105 px, so (5, 5) is at (825, 265).
  Right panel x ≈ 980–1880 for sums/cards. Stage stays above y ≈ 860 (captions).
- The line y = x: dashed, from (0, 0) to about (5.4, 5.4). The region above it: faint red tint (`#ef4343` at ~8%), labelled
  "off limits" from L15. Lattice points above the line are drawn as small grey dots; they get a red "0" from L15.
- Step colours used everywhere: right = primary green `#0cc281`, up = secondary purple `#7b61ff`, diagonal = orange/amber
  (any clearly distinct colour; NOT red, red = traps). Arrow legend "→ ↑ ↗" at top right of the grid from L4.
- Paths animate step by step from lattice point to lattice point (never a smooth tween through off-grid points).
- Table numbers sit in small rounded tags centred on lattice points, ≥ 48 px; 3-digit numbers must fit the 105 px spacing.
- Each sum: when the voice says it, draw three short arrows into the target point from its left (x−1, y), below (x, y−1)
  and lower-left (x−1, y−1) neighbours, with the summed tags pulsing; show the equation on the right panel
  ("4 + 2 = 6", grey "0 +" for an above-line left neighbour), then the target tag pops in.

## Scenes
**intro (L1–L2, ≤ 8 s, figure from frame 0)**: the grid with the dashed line and red-tint region; a right/up staircase path
drawn on it, and a big "42 paths" tag (right/up only) on L1. L2: a diagonal arrow ↗ pops into the legend; the "42" tag
morphs to "42 → ?" with "double? or more?" (two chips). No other numbers.

**question (L3–L6)**: full question card on the right (KaTeX prompt as in the bank) + choice row A–E (42, 197, 325, 394, 1683)
by ~8–10 s. L3: mark (0, 0) "start" and (5, 5) "end". L4: the three step arrows drawn at (0, 0) (→ green, ↑ purple, ↗ amber),
labelled "right", "up", "diagonal". L5: the line pulses, "y = x" label; the red region flashes. L6 name line, no new visual.

**asked (L7–L10)**: L7: one ↗ arrow shown as its two halves (→ then ↑) merging into one move.
L8: path 1 = R R D U R U D U: points (0,0) (1,0) (2,0) (3,1) (3,2) (4,2) (4,3) (5,4) (5,5), green check;
then path 2 = D D D D D along the line (draw it on top of the dashed line in amber, thicker), green check.
L9: bad path starts U to (0, 1): red step into the red region, red X (draw only the first 2–3 steps then fade).
L10: goal pill "count paths on or below y = x".

**try1 (L11)**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-rule (L12–L16)**: L12: a "?" tag on one sample point, e.g. (3, 2). L13: three arrows into (3, 2) from (2, 2) "left",
(3, 1) "below", (2, 1) "lower left". L14: rule card "number = left + below + lower-left". L15: zeros on all lattice points above
the line. L16: bottom row (0,0)…(5,0) all "1", with a single → path along it.

**sol1-fill (L17–L29)**: fill row by row exactly as spoken (verify.py `rows`):
- row 1: (1,1)=0+1+1=2 (L17); (2,1)=2+1+1=4, then (3,1)=6, (4,1)=8, (5,1)=10 (L18; show "+2" hops).
- row 2: (2,2)=0+4+2=6 (L19, the left neighbour (1,2) is a red 0); (3,2)=6+6+4=16, (4,2)=16+8+6=30 (L20); (5,2)=30+10+8=48 (L21).
- row 3: (3,3)=0+16+6=22 (L22); (4,3)=22+30+16=68 (L23); (5,3)=68+48+30=146 (L24).
- row 4: (4,4)=0+68+22=90 (L25); (5,4)=90+146+68=304 (L26).
- L27: corner (5,5): arrows from (5,4)=304 and (4,4)=90 (left (4,5) is a red 0); "304 + 90 = ?".
- L28: the answer beat: corner tag "394", choice D highlighted green, chime at END of the line.
- L29: side-by-side bars or tags "42" vs "394", label "more than 9 × 42" (394 / 42 ≈ 9.4; don't show a decimal).
  Optional: highlight the line values 1, 2, 6, 22, 90, 394 (not spoken; fine to leave out).

**sol2-idea (L30–L35)**: L30: title "sort by number of diagonal steps", six empty group slots: 5, 4, 3, 2, 1, 0 diagonals.
L31: on path 1 (R R D U R U D U) show the "distance below the line" (x − y) as a small number at each point; the D steps
leave it unchanged (highlight those two).
L32: remove the two D steps from path 1 → R R U R U U, drawn as its own small path to (3, 3) on a mini grid, still under its line.
L33: slide the two ↗ steps back in at different spots, still under the line (2 placements, step by step).
L34–L35: small two-neighbour table (right/up only, mini grid 0–5) with its line values 1, 1, 2, 5, 14, 42 highlighted in
purple, laid out as a strip "1 · 1 · 2 · 5 · 14 · 42" that stays on screen for the next scene. (verify.py `T2`: those are the
values at (k, k); fill the mini table fast or just show it filled, but the line values must be readable.)

**sol2-groups (L36–L43)**: a 6-row ledger on the right, one row per line, each with the formula in KaTeX:
- 5 diag: 1 (path straight up the line, D D D D D drawn on the grid)
- 4 diag: 6 steps (4 D + 1 R + 1 U), `\binom{6}{4} = 15` × 1 = 15
- 3 diag: 7 steps, `\binom{7}{3} = 35` × 2 = 70 (point at "2" in the strip)
- 2 diag: 8 steps, `\binom{8}{2} = 28` × 5 = 140
- 1 diag: 9 steps, 9 × 14 = 126
- 0 diag: 42 (point at "42" in the strip; ties back to the hook)
L42: total row "1 + 15 + 70 + 140 + 126 + 42 = 394" (green box). L43: pill "pick it when you know the right/up counts".
Show "where from" for 15 and 35 small: `\dfrac{6\cdot5}{2\cdot1}` and `\dfrac{7\cdot6\cdot5}{3\cdot2\cdot1}` (use `\dfrac`, ≥ 48 px).

**traps (L44–L49)**: one red trap card per choice:
- A 42 (L44): card "no diagonal steps" + the 0-diagonal ledger row highlighted.
- E 1683 (L45–L46): the table again with NO zeros (red region un-tinted), top row 1, 11, 61, 231, 681, 1683 (verify.py `FULL`);
  card "line ignored"; on L46 a path poking above the line in red.
- B 197 (L47–L48): card "diagonals along the line banned"; on the grid the D steps lying ON y = x get a red X; L48 the X's turn
  into green checks ("touching is allowed"). Optional small "394 ÷ 2 = 197" note (true; not spoken, fine to omit).
- C 325 (L49): card "325 < 394: too small" + "check every sum" with the table corner pulsing.

**variant (L50–L51)**: new 4×4 grid (same style, same colours), end (4, 4), puddle = blue blob on (2, 2) from L51; corner "?".
**try2 (L52)**: pause card `<Countdown seconds={5}>`, variant still visible.
**variant-answer (L53–L57)** (verify.py `V`): L53 puddle "0", row 0 all 1s, row 1 = 2, 4, 6, 8.
L54: (2,2)=0 (puddle), (3,2)=0+6+4=10 (left = puddle 0). L55: (4,2)=10+8+6=24.
L56: (3,3)=0+10+0=10 (left above-line 0, below 10, lower-left = puddle 0: show both zeros), then (4,3)=10+24+10=44.
L57: (4,4)=0+44+10=54, green box, chime at line end.

**recap (L58–L60)**: L58 rule card "each point = sum of the points one step back; blocked points = 0" with the three arrows icon.
L59: the x − y counter under a ↗ step, unchanged. L60: `SignOff` "You have got this!".

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Double, or More?" at 96 px. Figure: the 5×5 grid, dashed y = x line with the red-tinted
region above, path 1 (R R D U R U D U) drawn thick with the two ↗ steps in amber, start/end dots, and the "→ ↑ ↗" legend big.
A small "42 → ?" tag near the end corner is fine. No table numbers, no 394, no choices, no captions.
