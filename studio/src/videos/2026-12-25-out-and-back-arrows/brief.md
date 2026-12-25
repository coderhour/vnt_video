# Builder brief: 2026-12-25-out-and-back-arrows

Question `amc_practice_amc10_mock_test_template:c1-668` (AMC 10, level 4, no figure in the bank). Answer **7/4 (choice D)**. Variant ({1..5}) answer **9/5**.
Prompt: A function f from {1, 2, 3, 4} to {1, 2, 3, 4} is chosen at random, with all 256 such functions equally likely. What is the expected number of x in {1, 2, 3, 4} with f(f(x)) = x?
Choices: A 1, B 5/4, C 3/2, D 7/4, E 2.
Core trick: linearity of expectation; one x is good by f(x) = x (1/4) or a two-way swap (3/4 · 1/4), so 4 · 7/16 = 7/4.
Hook pattern: **trap-first** (choice A). `caption_digits: true` with overrides in `captions` (a reworded line needs its caption key updated too).
Contract: `narration.json` + `verify.py` (asserts every number below). Line numbers are 0-based (L0 = first line).
Closest relatives, not the same problem: `2026-12-15-random-arrow-loopers` (same random functions, but loops of ANY length, 71/32) and
`2026-12-22-boxes-find-own-card` (a shuffle, no shared targets, answer 2). Don't reuse their layouts.

## Global figure: four discs on a square, left side
- Discs r = 54, numbers 60 px: 1 (260,240), 2 (700,240), 3 (700,660), 4 (260,660). Examples only use the square's sides; never draw 1-3 and 2-4 arrows together (they cross).
- Arrow x -> f(x): disc edge to disc edge, arrowhead at f(x). A swap = two arrows bowed apart by about 40 px. Self-arrow = small loop on the OUTER corner of the disc
  (keep loops of 3 and 4 above y = 800). Exactly ONE outgoing arrow per disc once a whole function is drawn.
- Neutral disc: white, grey stroke. Good number: #0cc281 fill/ring. Not home: #ef4343 ring. Self-arrow way = #0cc281; swap way = #7b61ff.
- Token = small dot hopping along arrows, counter "jump 1, 2". Never slide it off an arrow.
- Right panel x 1000-1880 for maths (KaTeX >= 48 px, `\dfrac`). Stage above y = 860. Every spoken fraction is on screen on its line.
- On-screen words: "good number", "swap", "average"; not "linearity", "permutation" or "cycle".

## Never show X before Y
- 7/4 as a result, or choice D highlighted: not before sol1-sum L3. 7/16 not before sol1-square L3. 448 not before sol2-swap L4.
- The sample picture has 3 good numbers: label it "one of the 256", never "expected". Don't show it before asked L1.
- 9/25 not before variant-ans L2; 9/5 not before variant-ans L3.

## Scenes
- **intro** (frame 0 = four neutral discs + chip `f(f(x)) = x`). L0 card "1 ?" with a red cross at "wrong". L1 one outgoing arrow 1 -> 2 only, with a "?" at 2 (don't draw the way back). Scene <= 8 s.
- **question**: full prompt card up at once, exact text above. L1 Mark on "all 256". L2 Mark on `f(f(x)) = x` and "expected number". L3-L4 choice chips as read. L5 no new visual.
- **asked**: L0 discs; chip "2 jumps → back to the start"; as "one out of each number" is said, grey stubs leave each disc.
  L1 function 1->2, 2->1, 3->3, 4->1, tag "one of the 256". Tokens: 1→2→1 green, 2→1→2 green, 3→3→3 green, 4→1→2 red. L2 tag "3 good here", then "average over all 256 = ?".
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-ways**: L0 discs 2, 3, 4 dim. L1 four faint arrows from 1 (to 1, 2, 3, 4) labelled "4 targets", then the self-arrow turns solid green. L2 `\dfrac14` beside "Way 1: stays home".
  L3 clear; arrow 1 -> 2, then 2 -> 1 (purple). L4 targets 2, 3, 4 pulse as candidates, `\dfrac34` "leaves". L5 four faint arrows from 2 (to 1, 2, 3, 4), only 2 -> 1 solid, `\dfrac14` "comes back".
  L6 `\dfrac34\times\dfrac14=\dfrac3{16}` beside "Way 2: out and back".
- **sol1-square** (aha beat): 4×4 square, side 520, top-left (240,200). Row labels at the left "1 → 1", "1 → 2", "1 → 3", "1 → 4". L0 empty rows, each tagged `\dfrac14`.
  L1 top row fills green as one bar (cell lines faint; NO cell labels in this row: number 1 is already home). L2 rows 2-4: cells labelled with the next arrow's target 1, 2, 3, 4 (left to right); only the "1" cell of each turns purple.
  L3 count: 4 cells, then 3 more, `4+3=7`, `\dfrac7{16}`; panel echo `\dfrac14+\dfrac3{16}=\dfrac7{16}`.
- **sol1-sum**: L0 all four discs, each gets a `\dfrac7{16}` tag. L1 small "good = 1 point, not good = 0". L2 `4\times\dfrac7{16}=\dfrac{28}{16}`, then "÷4" on top and bottom.
  L3 `=\dfrac74`, choice D chip green, chime at END.
- **sol2-self**: L0 discs with the 1-2 swap, both glow, link icon and "?". L1 wall of 256 tiny tiles (16×16, plain squares, no fake arrows inside), counter "good numbers: 0". L2 discs: self-arrow on 1 with a padlock.
  L3 discs 2, 3, 4 each show "4 choices"; `4\times4\times4=64`. L4 `4\times64=256`, counter 256, tag "pointing to itself".
- **sol2-swap**: L0 four discs, no arrows. L1 list builds: 12, 13, 14 | 23, 24 | 34 with the pair's two discs lighting; "6 pairs". L2 swap 1-2 with padlocks, 3 and 4 show "4 choices", `4\times4=16`.
  L3 both discs glow "2 good numbers"; `6\times16\times2=192`, tag "in a swap". L4 `256+192=448`, `\dfrac{448}{256}`. L5 "÷64" top and bottom, `=\dfrac74`, green check, chime at END; link icon from sol2-self gets a check.
  L6 two cards: "One number: quick" / "Count all: double check".
- **traps** (one red card per choice, sum on each):
  L0 A: `4\times\dfrac14=1`, "swaps missing". L1 B: `4\left(\dfrac14+\dfrac14\cdot\dfrac14\right)=\dfrac54`, partner 2 lit, 3 and 4 dim, then all three lit. L2 C: `4\left(\dfrac14+\dfrac24\cdot\dfrac14\right)=\dfrac32`, partners 2 and 3 lit.
  L3 E: two arrows 1 -> 2 and 3 -> 2 with "not allowed?". L4 `4\left(\dfrac14+\dfrac34\cdot\dfrac13\right)=2`, the `\dfrac13` struck and `\dfrac14` beside it; the shared target gets a green check.
- **variant**: five neutral discs, regular pentagon, centre (480,450), radius 260, r = 48, 1 on top, clockwise. `f(f(x)) = x`, "{1, 2, 3, 4, 5}: expected number of x?".
- **try2**: pause card, `<Countdown seconds={5}>`, variant visible.
- **variant-ans**: L0 self-arrow on 1, `\dfrac15`. L1 1 -> 2 and back, `\dfrac45\times\dfrac15=\dfrac4{25}`. L2 `\dfrac5{25}+\dfrac4{25}=\dfrac9{25}`. L3 `5\times\dfrac9{25}=\dfrac{45}{25}=\dfrac95`, chime at END.
- **recap**: L0 two steps "1. each item's chance" "2. add them up", with `4\times\dfrac7{16}=\dfrac74`. L1 the 1-2 swap, both green, link icon with a check. L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />` (check it fits the card).

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Who Gets Home?"** ("Home?" in red). Figure: the four discs, big, with 1 -> 2 solid and one dashed "?" arrow leaving 2 toward empty space (not back to 1: that is the method); `f(f(x)) = x` beneath. No 7/4, no choice row.

## Title / thumb pairs considered
1. **"When Does f(f(x)) = x by Luck? | AMC 10 Expected Value" + "Who Gets Home?"** (chosen)
2. "256 Random Functions, 2 Jumps | AMC 10 Expected Value" + "Who Gets Home?"
3. "1 or 7/4? Count the x That Return | AMC 10 Probability" + "Two Jumps Later" (shows the answer as one of two)
4. "Two Random Jumps: Back to Start? | AMC 10 Probability" + "Lucky Arrows" (close to `2026-12-25-three-jumps-back-home`)
5. "The Swap Trap: f(f(x)) = x | AMC 10 Probability" + "Count Them All" (gives the method away)
#1 beats #2: it leads with the exact expression people search for, and asks a question.
