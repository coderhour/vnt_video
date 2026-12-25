# Builder brief: 2026-12-25-one-rope-ahead-by-one
Question `amc_practice_amc10_algebra_template:c6-094` (AMC 10, level 4).
Prompt: What is the sum of all real numbers \(x\) with \(\sqrt{x^2-2x+6}-\sqrt{x^2+x+4}=1\)?
Choices A −3, B −1, C 1, D 2, E 3. **Answer −1 (B).**
Core trick: p − q is known and p² − q² is linear, so get p + q; then throw out the fake root that squaring added (x = 3, where the difference is −1).
Variant: √(x²+20) − √(x²−6x+24) = 2 → **4** (fake: −4).

APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below. Line refs are `scene[line]`, 0-based.
Hook pattern: **real-world setup** (as assigned): two ropes whose lengths depend on a dial. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

## Global rules
- Colours: first rope / p = green `#0cc281`; second rope / q = purple `#7b61ff`. Red `#ef4343` only for fakes and traps. Ropes also carry text labels ("first", "second"; "p", "q" from `sol1-move[0]`), so colour is never the only cue.
- Letters are lower-case p and q on purpose: A and B would clash with the choice letters.
- Equation `\sqrt{x^2-2x+6}-\sqrt{x^2+x+4}=1`: ≥ 64 px on cards; pinned at the top (≥ 48 px) in every sol1 and sol2 scene.
- Never show the numbers 3 or −1 as values of x before `sol1-square[6]`; no "fake" mark on 3 before `sol1-check[2]`; no highlight on choice B before `sol1-check[5]`. No p, q before `sol1-move[0]`. Variant: no ±4 before `variant-sol[4]`, no answer badge before `variant-sol[5]`.
- No live readout of x, the lengths or the difference while the dial moves (it passes through choice values). Fade the ropes, move the dial, stop, then draw the ropes and show the numbers.
- **Ropes(x, unit)** = one reusable component, driven by the real formulas: two horizontal ropes with the same left end x = 260 px; first at y = 420, second at y = 560, 260 px per unit. A dashed vertical line drops from the end of the shorter rope to show the difference. The dial sits at the right (centre (1600, 480), radius 130) with a "x" label; its value appears only when a line says it.
  Lengths in px (first, second): x = 0 → 637, 520; x = 1 → 581, 637; x = 2 → 637, 822; x = 3 → 780, 1040; x = −1 → 780, 520. Variant at 150 px per unit: x = 4 → 900, 600; x = −4 → 900, 1200.
- One row per "=" step; `\dfrac` never needed. All maths ≥ 48 px.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: both ropes at x = 0 with the dial, label "x = ?". [0] the dial turns 0 → 2 → 0 and both lengths follow (no numbers; never turn it to the negative side here). [1] dashed line at the end of the second rope, a bracket on the extra piece of the first rope, tag "exactly 1 m longer?". The rope is NOT 1 longer at x = 0, so keep the question mark.

**question** (hold 0.5). The full question card (sentence + equation) is up from the first frame, ropes small below it. [0] `\sqrt{x^2-2x+6}` turns green and sits on the first rope. [1] `\sqrt{x^2+x+4}` turns purple, on the second rope. [2] "= 1", "sum" and "all real numbers x" highlighted. [3] choice row A −3, B −1, C 1, D 2, E 3 pops on the words, neutral. [4] name line, no change.

**asked** [0]: plain number line with arrows both ways, tag "x: any number on this line"; goal pill "Add up every x that works". No marked points.

**try1** pause: question card + choices, `<Countdown seconds={5}>`.

**sol1-move** (chapter "Solution 1: Move and square", hold 0.5).
[0] labels p and q land on the ropes and over the two roots; `p-q=1`, then `p=q+1`. [1] `p^2=(q+1)^2`, side check `(q+1)(q+1)=q^2+q+q+1`, then `p^2=q^2+2q+1`.
[2] p² and q² flip into their insides: `x^2-2x+6=(x^2+x+4)+2q+1`. [3] strike x² on both sides: `-2x+6=x+5+2q`; then `1-3x=2q` (boxed, stays for sol1-why). Show "subtract x and 5 from both sides".

**sol1-square** (hold 0.5). `1-3x=2q` at the top.
[0] `(1-3x)^2=(2q)^2=4q^2`. [1] left: `1-6x+9x^2`, side check `(1-3x)(1-3x)=1-3x-3x+9x^2`. [2] right: `4(x^2+x+4)=4x^2+4x+16`; full row `1-6x+9x^2=4x^2+4x+16`.
[3] `5x^2-10x-15=0`, with small tags `9x^2-4x^2`, `-6x-4x`, `1-16`. [4] "÷ 5" → `x^2-2x-3=0`. [5] `-3\times1=-3`, `-3+1=-2`, then `(x-3)(x+1)=0`.
[6] `x=3` and `x=-1` as two equal grey cards, each with a "?" (no tick, no cross).

**sol1-check** (hold 1). Ropes big, the original equation pinned, the two grey cards at the right under the dial.
[0] tag "test in the ORIGINAL equation". [1] dial stops at 3; ropes 780 and 1040 px; `\sqrt{9-6+6}=\sqrt9=3`, `\sqrt{9+3+4}=\sqrt{16}=4`. [2] `3-4=-1` in red, "first is shorter", card x = 3 gets a red ✗ and "fake".
[3] dial to −1; ropes 780 and 520 px; `\sqrt{1+2+6}=\sqrt9=3`, `\sqrt{1-1+4}=\sqrt4=2`. [4] bracket on the extra 1; `3-2=1` ✓, card x = −1 turns green. [5] "sum = −1", Answer badge "B · −1", chime at the END of the line.

**sol1-why** (hold 0.5). [0] boxed `2q=1-3x`; at x = 3: `1-9=-8`, red. [1] second rope at x = 3 labelled `q=4`, `2q=8`; so `8\ne-8`. [2] `8^2=64` and `(-8)^2=64` side by side, arrows from 8 and −8 meeting at 64.

**sol2-sum** (chapter "Solution 2: Find the sum", hold 0.5).
[0] `p^2-q^2=(p-q)(p+q)`, side check `p^2+pq-pq-q^2` with ±pq struck. [1] `(x^2-2x+6)-(x^2+x+4)=2-3x`, strike both x². [2] `1\cdot(p+q)=2-3x`, then `p+q=2-3x` (boxed, stays for sol2-w).
[3] stack `p-q=1` over `p+q=2-3x`, strike −q and +q, line under, `2p=3-3x`. [4] `4p^2=(3-3x)^2=9(1-x)^2`, then `4p^2=9(x^2-2x+1)`.

**sol2-w** (hold 0.5).
[0] `p^2=x^2-2x+6` above `4p^2=9(x^2-2x+1)`; both `x^2-2x` glow orange and become w: `p^2=w+6`. [1] `4(w+6)=9(w+1)`. [2] `4w+24=9w+9`, `15=5w`, `w=3`. [3] `x^2-2x=3`, `x^2-2x-3=0`, two grey cards x = 3, x = −1.
[4] boxed `p+q=2-3x` returns, both ropes laid end to end, tag "never negative". [5] `2-9=-7` red ✗ on 3; `2+3=5=3+2` green ✓ on −1; choice B chip, chime at the end. [6] pill "Know the difference of two roots? Find their sum."

**traps** (chapter "Common traps", hold 0.5). One card per choice, red border, letter + value.
[0] **D 2**: `3+(-1)=2`, the 3 struck with "fake". [1] **E 3**: ropes at x = 3 (780, 1040 px), `3-4=-1`, "not 1". [2] **A −3**: `3\times(-1)=-3`, "a product, and with a fake in it". [3] **C 1**: `-1\to1` with the lost minus sign circled. [4] ropes at x = 1 (581, 637 px), `\sqrt{1-2+6}=\sqrt5`, `\sqrt{1+1+4}=\sqrt6`, `\sqrt5<\sqrt6`, "difference is negative ✗".

**variant** (chapter "Your turn: a variant"). Card `\sqrt{x^2+20}-\sqrt{x^2-6x+24}=2` and "Sum of all real x?" from the first frame. [0] first root glows green. [1] second root glows purple. [2] "= 2" pulses. No to-scale ropes here.
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1).
[0] `p^2-q^2=(x^2+20)-(x^2-6x+24)=6x-4`, strike x². [1] `2(p+q)=6x-4`, "÷ 2", `p+q=3x-2`. [2] stack `p-q=2`, `p+q=3x-2`, sum `2p=3x`.
[3] `4p^2=9x^2`, `4(x^2+20)=9x^2`, `4x^2+80=9x^2`, `80=5x^2`, `x^2=16`. [4] grey cards 4 and −4; `3(-4)-2=-14` red ✗ on −4.
[5] ropes at 150 px per unit, 900 and 600 px: `\sqrt{36}=6`, `\sqrt{16}=4`, `6-4=2` ✓; green badge "4", chime at the end.

**recap** (chapter "Recap", hold 1.5). [0] chain `p-q` → `p^2-q^2` → "÷ (p − q)" → `p+q`. [1] "square both sides" → "test every answer", with a ✓ card and a ✗ "fake" card. [2] SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Turn the Dial"** ("Dial" in red). Figure: the two ropes at x = 0 (first a little longer), thick, `\sqrt{x^2-2x+6}` on the green one and `\sqrt{x^2+x+4}` on the purple one, the dial with "x = ?" at the right. No difference value, no 3 or −1, no p/q, no choices.
Title: "Two Square Roots, 1 Apart: Which x Work? | AMC 10 Algebra".
Pairs considered: (1) the chosen one; (2) "Can You Solve This Square Root Equation? | AMC 10 Algebra" + "Turn the Dial" (runner-up); (3) "One Rope Is 1 Longer: Find Every x | AMC 10 Algebra" + "Watch Them Stretch"; (4) "It Looks Easy: Two Roots, 1 Apart | AMC 10 Algebra" + "Square It?"; (5) "2 Roots, 1 Equation: Add Every x | AMC 10 Algebra" + "How Many Work?".
(1) beat (2) because it names the puzzle itself and keeps the search words "square roots".
