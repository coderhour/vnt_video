# Build brief: 2026-12-01-raise-then-sale

App-first AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-057` (difficulty 5). Answer **4**
(choice B, index 1). Variant (raise 1–100%, then 25% off; $60 coat, $40 hat) answer **5**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map ($ and % forms, fractions). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates: px on 1920×1080 (y down), stage above y ≈ 860.

**No geometric figure** (the bank has no SVG). Visuals = two price tags, arrow chains (×, raise, sale), equation rows,
a 1–100 strip of percents. Nothing is a length or area, so there is no off-scale concern; still, never draw bars whose
heights encode prices before sol1-reveal L5.

Bank prompt (verbatim on the question card): "A store raises every price by the same whole number percent, from \(1\%\)
to \(100\%\). Then a sale takes \(20\%\) off every new price. After both changes, a \(50\)-dollar jacket and a
\(35\)-dollar shirt each cost a whole number of dollars. How many percents are possible?"
Choices (in order, lettered A–E): 2, 4, 5, 20, 25.

Hook pattern: **trap-first**, via the assigned character Clara ("Clara says twenty different raises work here. Tempting,
but it's wrong!"). The trap 20 (choice D, bank note) is not next to the answer 4 (choice B), so it narrows nothing useful.
Clara appears again in traps L1 ("Clara's twenty…"); she is a name only, no avatar needed (a small name tag on the trap
card is enough).

## Global rules
- Full question card AND the choice row (A 2, B 4, C 5, D 20, E 25) on screen by ~8 s: bring both in at the START of
  question L1 ("Hi, I'm Vantee."), not when spoken. Highlight phrases as they are read.
- Never show 4, "25, 50, 75, 100" as the answer set, "multiple of 25" or a ✓ on choice B before sol1-shirt L3. The ✓ on
  B / the big "4" appear only on sol1-reveal L5 ("Four!"), chime at the end of that line.
- Pre-pause scenes (intro, question, asked, try1): no fractions, no 25, no 125, no 4/5, no "sale first".
- Variant: never show 5, "multiple of 20", 9p/20 or the list 20…100 before variant-answer. variant/try2 show only the
  variant question (no choices). Big "5" + green badge only on variant-answer L5 ("Five!"), chime at line end.
- Shown == said: each line's numbers = the numbers listed below for that line; nothing else new appears.
- No chained false equations. Write `50 × 4/5 = 40` (true) but never `50 − 20% = 40 + 2p/5`-style chains. One idea per
  row. Fractions with `\dfrac` (never `\tfrac`), KaTeX ≥ 56 px, numbers ≥ 48 px. `p` always italic in secondary `#7b61ff`.
- Money with cents only as `$43.75`, `$29.40`, `$33.60` (cents shown in red-ish amber to say "not whole").
- Trap cards red `#ef4343`; correct results green `#21c45d`.

## Shared visual: price tags
Two big tag shapes: **Jacket $50** (left) and **Shirt $35** (right), each with a small icon (jacket/shirt outline, simple
SVG). Under each tag a chain: `× raise p%` → `× (−20%)` → `final $ ?`. Reuse scaled ~0.6 at the top in solution scenes.
Variant tags: **Coat $60**, **Hat $40**, sale `−25%`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: both price tags big, center; a "+p%" sticker then a "−20%" sticker slap onto each. A speech-bubble chip "Clara:
20 raises work" appears, and on "Tempting, but it's wrong!" the 20 in it gets a red wobble/strike of the BUBBLE (not a
false equation). Numbers: 20 (plus 50, 35 on the tags, 20% on the sticker).

### question, 6 lines
Tags slide up/left; prompt card + choice row appear on L1. L2–L3 highlight "same whole number percent", "1% to 100%".
L4 highlight "20% off every new price". L5 highlight "$50 jacket", "$35 shirt", "whole number of dollars". L6 the
choice chips pulse in order as read: 2, 4, 5, 20, 25.

### asked, 2 lines
- L1: row "raise = *p*%"; each tag's chain animates: up by *p*% → down by 20%. Numbers: 20.
- L2: goal pill "count the *p* with BOTH finals whole" and a small "$xx.yy at the end ✗" chip. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible, calm.

### sol1-swap (chapter "Solution 1: the sale first"), 2 lines
- L1: the chain on each tag swaps order with a little card-swap motion: `× 4/5` first, then the raise. Row
  `−20% = × 4/5`. Numbers: 20, 4/5.
- L2: rows `50 × 4/5 = 40` and `35 × 4/5 = 28`; tags update to $40 and $28. Numbers: 20, 50, 40, 35, 28.

### sol1-jacket, 2 lines
- L1: row `gain = 40 × p/100`. Numbers: 40, 100.
- L2: row `40 × p/100 = 2p/5` (the 40/100 cancels to 2/5 visibly), then pill "*p* = multiple of 5" (jacket colour).
  Numbers: 2, 5.

### sol1-shirt, 4 lines
- L1: row `gain = 28 × p/100`. Numbers: 28, 100.
- L2: row `28 × p/100 = 7p/25`; then small row "7 and 25 share no factor". Numbers: 7, 25.
- L3: pill "*p* = multiple of 25" (shirt colour, the aha beat). Numbers: 25.
- L4: arrow from the 25-pill to the 5-pill "→ also a multiple of 5", jacket tag gets a green check. Numbers: 25, 5.

### sol1-reveal, 5 lines
- L1: a 1–100 strip (ticks every 5, labels only 1 and 100 at first); 25, 50, 75, 100 light up green one by one as said.
  Numbers: 1, 100, 25, 50, 75.
- L2: shirt chain for 25%: `35 × 1.25` is NOT shown as a decimal; show `$35 → +25% → $43.75` (43.75 amber). Numbers: 25, 43.75.
- L3: `$43.75 → −20% → $35` with green check. Numbers: 35 (and 20 on the arrow).
- L4: lead-in only: "number of percents = ?" (no 4 yet).
- L5: big "4", choice B gets ✓ (strong motion beat, chime at line end). Optional small table of finals is NOT needed.

### sol2 (chapter "Solution 2: one combined fraction"), 6 lines
- L1: title row "one fraction". No numbers.
- L2: rows `raise: × (100 + p)/100` and `sale: × 4/5`. Numbers: 100, 4/5.
- L3: row `(100 + p)/100 × 4/5 = (100 + p)/125`. Numbers: 100, 125.
- L4: row `shirt = 35 × (100 + p)/125`; under it `35 = 5 × 7` and `125 = 5 × 5 × 5` with one 5 cancelling. Numbers:
  35, 5, 125, 3 (show "three 5s" label).
- L5: rows `100 + p = 125, 150, 175, 200` (each lights as said, matching *p* = 25, 50, 75, 100 shown faint beside).
  Numbers: 100, 25, 125, 150, 175, 200.
- L6: "When to use it" pill: "changes stack up → merge into one fraction". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (20, Clara): card "20 = multiples of 5 (5, 10, …, 100)". Numbers: 20, 5, 25.
- L2: jacket ✓, shirt ✗; row `$35 → +5% → −20% → $29.40` (29.40 red). Numbers: 5, 29.40.
- L3 (5): card "checked right after the raise". Numbers: 5.
- L4: strip with 20, 40, 60, 80, 100 lit (red-ish), "5 values". Numbers: 20, 40, 60, 80, 100, 5.
- L5: row `$35 → +20% → −20% → $33.60` (red); then 25 lights up green on the strip with "left out!". Numbers: 20, 33.60, 25.
- L6 (25): card "25 = the step, not the count": strip 25, 50, 75, 100 with gap brackets labelled 25. Numbers: 25.
- L7 (2): card "only 50% and 100%"; then 25 and 75 light green. Numbers: 2, 50, 100, 25, 75.

### variant (chapter "Your turn: a bigger sale"), 3 lines
Variant tags Coat $60 / Hat $40. L1 "raise 1% to 100%"; L2 "−25%" sticker; L3 highlight "both whole" + "How many?".
Numbers: 1, 100, 25, 60, 40.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Bigger sale: the answer"), 5 lines
- L1: rows `60 × 3/4 = 45`, `40 × 3/4 = 30` (say "25% off" = × 3/4 shown as a label). Numbers: 25, 60, 45, 40, 30.
- L2: row `45 × p/100 = 9p/20` → pill "*p* = multiple of 20". Numbers: 45, 100, 9, 20.
- L3: row `30 × p/100 = 3p/10` → "multiple of 10", arrow "multiples of 20 ✓". Numbers: 30, 100, 3, 10, 20.
- L4: strip lights 20, 40, 60, 80, 100. Lead-in "number of percents = ?". Numbers: 20, 40, 60, 80, 100.
- L5: big "5" + green badge, chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Write each final price using the raise → find which raises keep it whole." No numbers.
- L2: card "Cents in the middle: OK. Final price: whole." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the bargains!" />`.

## Title + thumb pairs (picked #1)
1. `Think It's 20? Raise Then 20% Off | AMC 8 Percent Problem` (57) + thumb **"No Cents Allowed!"** ← picked: trap-first,
   matches the hook, the thumb adds the whole-dollar twist without repeating title words.
2. `$50 Jacket, $35 Shirt: Which Raises Work? | AMC 8 Percents` (58) + "Still Whole?"
3. `Raise Prices, Then 20% Off: Still Whole? | AMC 8 Percent` (56) + "Count the Percents"
4. `Up p%, Then 20% Off: Whole Dollars? | AMC 8 Percent Problem` (59) + "Jacket and Shirt?"
5. `Raise Then 20% Off: How Many Percents? | AMC 8 Percents` (55) + "Any Cents Left?"
Runner-up #2 lost: names numbers but no trap, weaker click promise.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"No Cents Allowed!"**. Figure: the two price tags big (Jacket $50, Shirt $35) with
"+p%" and "−20%" stickers and a "$?" final tag. Never 4, no choice row, no 25.

## meta.json
Written at `videos/2026-12-01-raise-then-sale/meta.json` (title #1, description without chapters: add chapter lines from
tts.py after the kid lines, then "Sound effects: Freesound (CC0)." if SFX are used).
