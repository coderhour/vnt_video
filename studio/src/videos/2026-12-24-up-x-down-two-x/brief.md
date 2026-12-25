# Build brief: 2026-12-24-up-x-down-two-x
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-247` (level 4). Answer **10** (choice C, index 2). Variant (final 52%): **30**.
Nearest `2026-11-29-leaving-lifts-mean` is unrelated (NEAR). For price visuals see `2026-12-01-up-down-one-dollar` (price tags, arrows).
Prompt (verbatim): "A price goes up by \(x\)%. Then the new price goes down by \(2x\)%. The final price is 88% of the original price. What is \(x\)?"
Choices A-E: 4, 6, 10, 12, 20.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860 on 1920x1080.

## Core figure: three price tags
original -> (up x%) -> raised -> (down 2x%) -> final. Raise = green arrow, cut = violet arrow. In sol1 each tag becomes a dollar bar: a 100 block plus an "x" block.
Before both pauses the bars are OFF-scale and carry no dollar amounts (raise step drawn about 1/4 of the bar, "NOT TO SCALE" tag): nothing may be measured to give x.

## Not on screen before
- 100 dollars, 12 lost: `sol1-pieces` L1, L2. `x(x + 50) = 600`: `sol1-solve` L3. 10 as answer / tick on C, and 60: `sol1-solve` L5 and L6. 110, 22: `sol2` L4-L5.
- Variant: 48 at `variant-answer` L1, 2400 at L2, 30 at L4, 80 not before L4.

## Scenes
- **intro**: one price tag rides up a ramp then slides down, a "? %" badge on it.
- **question**: L1 card in. L2 tag 1 -> tag 2, "up x%". L3 tag 2 -> tag 3, "down 2x%". L4 chip "final = 88% of original", highlight "x". L5 choice row pulses.
- **asked**: L1 both x's glow. L2 the cut arrow hooks onto the raised tag; the words "new price" underlined. **try1**: PauseCard, countdown 5.
- **sol1-pieces**: L1 tag 1 = $100. L2 tag 3 = $88, chip `100 - 88 = 12` lost. L3 an "x" block sits on the 100 block, `1% of $100 = $1`. L4 cut on the 100 block: `2x`. L5 cut on the x block: small amber piece "2x% of x".
  L6 `x + (2x% of x) = 12`: +x and one of the two x's of the cut cancel.
- **sol1-solve**: L1 `2x% of x = 2*x*x/100 = x*x/50` as two rows. L2 `50x + x*x = 600` ("times 50" tag on every term, 12 -> 600). L3 `x * (x + 50) = 600`. L4 two empty boxes "50 apart", product 600.
  L5 **x = 10**, tick on C, chime at line end. L6 `10 * 60 = 600`.
- **sol2**: L1 choice row returns. L2 lost = x block + amber extra piece; both grow as x grows, the end price sinks. L3 the middle chip is lifted, arrows "too high -> bigger x", "too low -> smaller x". L4 $110. L5 `110/10 = 11`, `2 * 11 = 22`. L6 `110 - 22 = 88`, tick. L7 pill "Friendly choices? Plug in".
- **traps** (red cards): L1-L2 D: "+x - 2x = -x ?" then the amber extra piece appears. L3 E: 2x = 20. L4-L5 A: `12 / 3 = 4`, arrows shown pointing opposite ways. L6 B: `2x = 12`, raise arrow greyed out.
  Optional end-price chips per choice: 4 -> about $96, 6 -> about $93, 12 -> about $85, 20 -> $72.
- **variant** / **try2**: same three tags, chip "final = 52%". Countdown 5.
- **variant-answer**: L1 `100 - 52 = 48`. L2 `x * (x + 50) = 2400`. L3 empty boxes 50 apart. L4 **30**, chime at line end. L5 130, `60% of 130 = 78`, `130 - 78 = 52`.
- **recap**: L1 "$100" tag. L2 "percent of what?" with the second arrow on the new price. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy shopping!" />`.

## Traps, one line each
A 4 = 12 / (1 + 2) | B 6 = 12 / 2, raise forgotten | D 12 = net drop | E 20 = 2x.

## Thumb
Chip "AMC 8 Practice", hook **"Which Percent?"** (last word red). One price tag with a green up arrow "x%" and a violet down arrow "2x%". No 88-dollar bar, no 10, no choice row.
