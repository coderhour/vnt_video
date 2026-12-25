# Builder brief: 2026-12-25-robot-dog-ten-walks

Question: `amc_practice_amc10_algebra_template:c1-895` (AMC 10-style, level 4)
Prompt: Let \(f(x) = \big|\,|x| - 1\,\big|\). Apply \(f\) to a real number \(x\) ten times in a row. For how many real numbers \(x\) is the final result \(0\)?
Core trick: work backward from 0; each step back turns distance t into t+1 or t-1, giving every even integer from -10 to 10.

Choices A 10 | **B 11** (correct) | C 12 | D 20 | E 1024. Variant (`||x| − 2|`, five times): **6**. `verify.py` asserts every number.
Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup** (a robot dog that walks exactly one block toward home).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Related, not duplicates: `2026-12-24-photo-filter-twice`, `2026-12-15-slide-line-w-hits` (nested functions / absolute values, counted from graphs).

Title + thumb pairs considered:
1. **"One Block, Ten Walks: Who Gets Home? | AMC 10 Absolute Value" + "Think it's 1024?"** (chosen)
2. "Ten Steps Back From Zero | AMC 10 Functions" + "Not 1024!"
3. "The Dog That Walks Past Home | AMC 10 Functions" + "Where Did It Start?"
4. "Same Function, Ten Times, Zero | AMC 10 Algebra" + "How Many Starts?"
5. "The Start That Hides at Home | AMC 10 Functions" + "10 or 11?" (shows the answer: rejected)
Chosen over #2: the story reads on its own in 36 characters, and "absolute value" is what a parent types.

## Global rules
- Never show 11, a total, or highlight B before `sol1-answer[2]`. Never show the full row of ten-walk starts before `sol1-answer[0]`. No "n walks → n + 1 starts" formula anywhere: the voice never says it.
- Never show that 0 is a start before `sol1-two[2]`. In `asked` and the hook, home is only the target.
- Never show variant distances or 6 before their lines in `variant-sol`.
- The dog moves exactly one block per walk, in one smooth move that may pass home (it never pauses there). f(x) is its DISTANCE after the walk, not its signed position. From exactly home it walks one block right (either way is fine).
- In backward scenes nothing walks backwards: show arrows from the old spots to the spots that lead there, labelled "one walk earlier".
- Spots that work are filled green `#0cc281`; spots that don't are hollow grey; distances and arrows purple `#7b61ff`; traps `#ef4343`; the answer `#21c45d`. The dog = a small rounded robot dog built from simple SVG shapes; home = a small house at 0.
- Maths in KaTeX, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures
**Street** (intro, question, asked, sol2): horizontal line at y = 560, P(x) = 960 + 75x, x −11…11 (135–1785). Ticks at every integer, number labels only on even integers (48 px, below the line). House above 0. Block length 75 px everywhere.
**Dot ladder** (all sol1 scenes): P(x) = 1040 + 70x (−10 → 340, 10 → 1740); row n (= n walks) at y = 120 + 58n (row 1 = 178 … row 10 = 700); axis at y = 745, even labels centred at y = 790. Row label "1 walk", "2 walks", … at x 60–290. Dot radius 16. Rows fill only when their line says so. For sol1-one/two/three the equation rows go in the empty area y 370–690, and fade before `sol1-rule`.
Row n holds the integers from −n to n with the same parity as n.
**Variant ladder** (`variant-sol`): distances only, five columns "1 step back" … "5 steps back" left to right, x = 260 + 350(i − 1), i = 1…5; y = 700 − 50·distance (0 → 700, 10 → 200). Dots: {2}, {0, 4}, {2, 6}, {0, 4, 8}, {2, 6, 10}. Arrows join a dot to the next column's dots 2 above and 2 below (0 has only an arrow up). Label each dot with its number, 48 px, right of the dot.

## Scenes
- **intro**: street, house and dog from frame 0, the dog at an unmarked spot (no numbers on the street yet). [0] three quick one-block hops toward home, counter chip "10 walks", stop well short of home. [1] the dog fades to a "?" that pulses, house glows.
- **question**: full card with prompt and choices A–E from the first frame, small street above. [0] name line, no wordmark. [1] sweep `f(x) = \big||x| - 1\big|` from the inside out: `|x|`, `− 1`, outer bars. [2] sweep "ten times in a row". [3] sweep "how many real numbers x" and "0".
- **asked**: street with numbers. [0] house at 0; dog at 3, purple bracket `|x| = 3`. [1] dog 3 → 2, `f(3) = 2`; then a dog at 0.5 walks to −0.5, straight past home, `f(0.5) = |0.5 − 1| = 0.5` (distance bracket from −0.5 to 0). [2] arrows from the left and from the right, "10 walks → distance 0"; mark no particular start.
- **try1**: pause card, question still visible.
- **sol1-one**: ladder axis, house at 0. [0] `\big||x| - 1\big| = 0`. [1] `|x| = 1`, `x = 1` or `x = -1`; row 1 dots at ±1, small "2 starts".
- **sol1-two**: [0] strip `x → f → 1 → f → 0`. [1] `|x| - 1 = 1` or `|x| - 1 = -1`. [2] `|x| = 2` or `|x| = 0`. [3] mini check `0 → 1 → 0`, dog out and back. [4] row 2 dots at −2, 0, 2, "3 starts".
- **sol1-three**: [0] strip `x → f → 0 or 2`. [1] `0 ← 1`. [2] `2 ← 3`; the option `|x| = 1 - 2 = -1` appears and is struck in red. [3] row 3 dots at ±3, ±1, "4 starts".
- **sol1-rule**: equations gone. Only true preimage arrows (b with |f(b)| = |a|): [0] outward arrows, row 1 to 2 to 3. [1] ±1 back to 0, zeros ringed, rows 4–9 fill one at a time with their arrows (row 10 stays empty). [2] row labels tint "odd / even / odd", a "2" bracket under row 9. No counts beside rows 4–9.
- **sol1-answer**: [0] row 10 fills; label `-10, -8, …, 8, 10`. [1] brackets "5" left, "5" right, "1" on 0. [2] `5 + 5 + 1 = 11`, badge B, chime at the end of the line.
- **sol2**: street; under it a distance trail of number tiles (y ≈ 740). [0] dog at 10. [1] trail `10, 9, 8, …, 1, 0`, counter "10 walks". [2] dog at 11 → `11, 10, …, 1` after ten walks, "not home yet". [3] `8, 7, …, 0` (counter 8) then `1, 0` (9, 10). [4] loop `0 → 1 → 0 → 1`, pill "walks left over: even ✓". [5] `9, …, 0` (counter 9) then `1` (10). [6] two lists: green `0, 2, 4, 6, 8, 10`; grey `1, 3, 5, 7, 9`.
- **sol2-fractions**: street zoomed to −3…3, 240 px per block. [0] dog at 2.5. [1] trail `2½ → 1½ → ½ → ½ → ½ …` as KaTeX `\dfrac`; the dog alternates 0.5 and −0.5. [2] row "not whole → −1 → still not whole"; 0 is ringed and never touched.
- **sol2-count**: [0] six distance tiles `0, 2, 4, 6, 8, 10`. [1] tile 0 → "1 start"; the other five split left/right → `5 × 2 = 10`. [2] `10 + 1 = 11`. [3] pills "find → backwards" and "check → forwards".
- **traps** (one card at a time, ladder row 10 small on top): [0] A: `5 + 5 = 10`, ring the missed 0. [1] C: `6 × 2 = 12`, 0 drawn with a ghost twin that gets struck. [2] D: `10 × 2 = 20`, all of ±1…±10 in red; on "odd starts" `9 → 8 → … → 0 → 1`, odd dots go hollow. [3] E: `2^{10} = 1024`. [4] small tree: 0 ← ±1, then ±1 ← −2, 0, 2; "doubling says 4", "really 3".
- **variant**: card `g(x) = \big||x| - 2\big|`, "Apply g five times in a row. For how many real x is the final result 0?" Purple dog making two-block moves on an unnumbered street. [1] sweep the formula from the inside out.
- **try2**: pause card, variant card visible.
- **variant-sol** (variant ladder): [0] a "0" goal chip at the far left, y = 700, then column 1. [1] column 2, then column 3. [2] column 4, then column 5. [3] "0" ringed as absent in column 5; each of 2, 6, 10 splits into ±. [4] `3 × 2 = 6`, answer badge, chime at the end of the line.
- **recap**: the finished dot ladder. [0] a glow climbs from row 10 to row 1 and back down, pill "start at the end, step back". [1] row 10: left and right halves glow, then 0 once. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think it's **1024**?" (96 px, "1024" in red; it is a wrong choice). Figure on the right, big: the robot dog on a street of 5 blocks facing a house, one bold "1 block" jump arrow and "×10" beside it. No start dots, no numbers under the street, no 11, no choice row.
