# Builder brief: 2026-12-01-copy-or-add-champions

Question `amc_practice_amc10_mock_test_template:c2-034`: f(1)=1, f(2n)=f(n), f(2n+1)=f(n)+f(n+1). Largest f(n) for 1 ≤ n ≤ 100?
Choices A 13, B 17, C 19, **D 21** (correct_index 3), E 34. `verify.py` passes (brute force: max 21, only at n = 85; variant n ≤ 200: 34 at n = 171).
59 narration lines, `caption_digits: true`. Hook pattern: **real-world setup** (as assigned: Maya filling a number list, even spots copy, odd spots add).
Sign-off: "Happy solving!" at the end of recap L3 (`<SignOff start={at(scene, 2, 0.55)} text="Happy solving!" />`, after "fits the range").
No bank figure. Duplicate check: closest existing is `2026-11-30-binary-score-function` (f(2n)=f(n)+1, f(2n+1)=f(n)−1, a counting question): different rule and trick, not a duplicate.

## Visual language
- Number tiles: rounded squares ~92 px wide, spot number small above (grey, 32 px), value big inside (≥ 52 px). Even spots tinted green #0cc281 ("copy"), odd spots purple #7b61ff ("add").
- Copy arrow (even spot ← spot n): dashed green curve. Add arrows (odd spot ← n and n+1): two solid purple curves meeting at the tile.
- Champions: gold ring/crown (#f5b301-ish) around the tile; Fibonacci values in a chip row. Traps red #ef4343, correct green #21c45d.
- Stage above y ≈ 860. KaTeX ≥ 52 px, one idea per row, ends before x ≈ 1880.

## Values used on screen (all verified)
n:    1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16
f(n): 1 1 2 1 3 2 3 1 4 3  5  2  5  3  4  1
Champion chain: spots 1, 3, 5, 11, 21, 43, 85, (171) with values 1, 2, 3, 5, 8, 13, 21, (34). Rule: 1→3 (×2+1), 3→5 (×2−1), 5→11 (+1), 11→21 (−1), 21→43 (+1), 43→85 (−1), 85→171 (+1).
Block champions: {1}: 1; 2–3: 2; 4–7: 3; 8–15: 5; 16–31: 8; 32–63: 13; 64–127: 21. (Blocks 4–7 and 8–15 have TWO champion spots, 5 and 7, 11 and 13: ring both, but the chain uses 5 and 11.)

## Scenes
**intro** (L1–2, ≤ 8 s, figure from frame 0): a row of 8 tiles (spots 1–8, x 260–1660, y ≈ 380) already showing 1,1,2,1,3,2,3,1, plus a 9th tile "…" and a far-right tile "100" with "?" in it.
L1: on "even spots copy" flash the dashed copy arrows into tiles 2, 4, 6, 8 (from tiles 1, 2, 3, 4); on "odd spots add" the paired purple arrows into 3, 5, 7. L2: the "100 ?" tile pulses; a big "max = ?" chip.
**question** (L3–9): question card by ~8 s. L3 `f(1)=1`; L4 Rule 1 row `f(2n)=f(n)` (label "even spot: copy"); L5 Rule 2 row `f(2n+1)=f(n)+f(n+1)` (label "odd spot: add");
L6 `\max f(n),\; 1 \le n \le 100` ; L7–8 choice row A 13 · B 17 · C 19 · D 21 · E 34 (≥ 48 px), highlight each as read. L9 name line, no change.
**asked** (L10–11): L10 Mark-sweep "largest value" and draw a red strike over a small chip `f(100)` ("not this"). L11: tiles 1–8 again; the even tiles dim, the odd tiles glow ("new values only at odd spots").
**try1** (L12): pause card, `<Countdown seconds={5}>`, question + choices visible.

**sol1-table** (chapter "Solution 1: find the champions", L13–16): two rows of 8 tiles (row A spots 1–8 at y ≈ 300, row B spots 9–16 at y ≈ 520; x from 200, step 190).
L13 fill tile 1 = 1, tile 2 = 1 with copy arrow from 1. L14 tile 3 = 2, add arrows from 1 and 2, side row `1 + 1 = 2`. L15 tile 4 = 1 (copy from 2), tile 5 = 3 (add from 2 and 3), side row `1 + 2 = 3`.
L16 fill tiles 6–16 one by one (stepping, ~6 frames each) with the values above.
**sol1-blocks** (L17–22): L17–18 regroup the 16 tiles into blocks with coloured brackets: [1], [2–3], [4–7], [8–15] (16 starts the next block: grey it). Label each bracket "1", "2–3", "4–7", "8–15" on L18 as said.
L19 gold rings on each block's max: tile 1 (1), tile 3 (2), tiles 5 and 7 (3), tiles 11 and 13 (5). L20 champion chip row `1, 2, 3, 5` + label "Fibonacci!".
L21 spot chip row `1, 3, 5, 11` (gold). L22 under it, hop arrows labelled `×2+1`, `×2−1`, `×2+1` (1→3, 3→5, 5→11).
**sol1-chain** (L23–30): a horizontal chain of champion chips (spot over value): 1/1, 3/2, 5/3, 11/5 already there (top, y ≈ 260), extending right as each is computed.
L23 `11 \times 2 - 1 = 21` → new chip spot 21. L24 rows `f(21) = f(10) + f(11)`, `f(10) = f(5) = 3`, `= 3 + 5 = 8` (value 8 fills in).
L25 `43 = 21 \times 2 + 1`, `f(43) = f(21) + f(22) = f(21) + f(11) = 8 + 5 = 13` (show f(22)=f(11) as its own step). L26 `85 = 43 \times 2 - 1`, `f(85) = f(42) + f(43) = f(21) + f(43) = 8 + 13 = 21` (f(42)=f(21) as its own step).
Do NOT fill the 21 in the chip or say/show "21" before L26 says it. L27 highlight pairs of adjacent values adding (5+8=13, 8+13=21) with small "+" brackets.
L28 ghost chip spot `171` with red ✗ and a number line note `171 > 100`. L29 block bracket "64–127" around the 85 chip, gold ring. L30 `<Answer>` D 21, chime at END of L30.

**sol2-pairs** (chapter "Solution 2: neighbor pairs", L31–35): L31 "Prove: f(n) ≤ 21 for n ≤ 100". L32 two linked tiles `n`, `n+1` with values `x`, `y` (centre, y ≈ 300).
L33 below-left: tiles `2n`, `2n+1` with `x`, `x+y` (arrows from the parent pair). L34 below-right: tiles `2n+1`, `2n+2` with `x+y`, `y`. L35 caption chip "keep one, make one sum" with `x` / `y` (kept) green and `x+y` purple.
**sol2-limits** (L36–42): a ladder table, columns "block" | "bigger ≤" | "smaller ≤": L36 rule rows `\text{new bigger} = x + y`, L37 `\text{new smaller} \in \{x, y\}`.
L38 first row: block `1` (pair f(1), f(2) = 1, 1): 1 | 1. L39 rows fill down: 2–3: 2 | 1; 4–7: 3 | 2; 8–15: 5 | 3; 16–31: 8 | 5; 32–63: 13 | 8; 64–127: 21 | 13 (each "bigger" = previous bigger + previous smaller; draw a small + arrow). The "bigger ≤" column glows as the Fibonacci list.
L40 number line 1…128 (x 200–1700) with tick at 100 and bracket "n ≤ 100 < 128 → first 7 blocks". L41 `f(n) \le 21` boxed + `f(85) = 21` ✓. L42 tip card "Pattern looks right? Prove it."
(Check: the limits are true for every pair, verified in verify.py for n < 512.)

**traps** (chapter "Common traps", L43–49): one red card per wrong choice, with its source:
A 13 (L43–44): `f(43) = 13`, "max for n ≤ 64", "stopped one block early". B 17 (L45): `f(77) = 17`, "real value, not the biggest" (`17 < 21`). C 19 (L46–47): `f(83) = 19`, "near 85, but 85 itself gives 21".
E 34 (L48): `f(171) = 34`, `171 > 100` with red strike. L49 extra card (grey, not a choice): `f(100) = f(50) = f(25) = 7`. Highlight the choice chip each card talks about.
**variant-q** (chapter "Your turn: a variant", L50–51): rule cards again; L51 `\max f(n),\; 1 \le n \le 200` (no choices).
**try2** (L52): pause card, `<Countdown seconds={5}>`.
**variant-a** (L53–56): L53 chain chips … 43/13, 85/21, then `85 \times 2 + 1 = 171` new chip. L54 `171 \le 200` ✓, `f(171) = f(85) + f(86)`. L55 `f(86) = f(43) = 13`, `21 + 13 = 34`.
L56 ladder row "128–255: bigger ≤ 34", green answer badge 34 (chime at END of L56). (Nice callback: choice E's 34 is the right answer here; no extra narration needed.)
**recap** (chapter "Recap", L57–59): L57 card "Even spots copy → champions at odd spots". L58 card "spots: ×2 ± 1 · values: Fibonacci". L59 card "check the range!" then SignOff "Happy solving!" at `at(scene, 2, 0.55)`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook (96 px): **"Which Spot Wins?"** (no shared key word with the title "f(2n) = f(n): Largest Value Up to 100? | AMC 10 Recursion").
- Figure, big: two rows of the green/purple spot tiles (spots 1–8 with values, copy/add arrows visible on 2 rows), and a final big tile "≤100" with a gold crown and "?" inside. Never show 21 or 85.
- Title choice: 5 pairs considered ("Even Spots Copy, Odd Spots Add: How Big?" / "Max Before 100?"; "Biggest f(n) Up to 100? Not f(100)!" / "Copy or Add?";
  "Hidden Fibonacci in f(2n+1)" (gives away the method); "Think It's 34? Check the Range!" / "Too Far?"; chosen "f(2n) = f(n): Largest Value Up to 100? | AMC 10 Recursion" / "Which Spot Wins?").
  It beat "Biggest f(n) Up to 100? Not f(100)!": the recursion is searchable as typed, "Recursion" matches parent queries ("AMC 10 recursion problem", "largest value recursive sequence"), and it hints at no wrong route.
