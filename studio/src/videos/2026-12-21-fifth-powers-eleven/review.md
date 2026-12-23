# Review: 2026-12-21-fifth-powers-eleven (independent, SKILL §8)

Verdict: **FIXES 3 MUST + 7 NICE**. Math is right.

Math: re-solved blind. 1⁵+…+10⁵ = 220825 = 11 × 20075 → **0 (A)**. k⁵ mod 11 = 1 for k = 1,3,4,5,9 and 10 for
k = 2,6,7,8,10 (matches the sol2 board). 100001 = 11·9091, 59081 = 11·5371, 243 = 22·11+1, 32 = 22+10 all true.
Traps true as spoken: B 120825 leaves 1; C 220825 ends in 5; D 2·4425 = 8850 = 11·804+6; E ten 1s = 10.
Variant 1³+…+14³ = 105² = 11025 = 13·848+1 → **1**. verify.py: "all checks pass: answer 0 variant 1".
Packaging: title 56 chars, hook first, ends "| AMC 8 Number Theory", no answer; thumb "Felipe Says 10?" reads well, no
answer, no shared key word; chapters 0:00/0:58/2:32/3:18/3:55/4:44 match timeline.json (all ≥ 10 s); "(Level 5 of 5)",
pinned_comment present, meta.json valid, `"mp4": "pending"`; duration 4:59. Question card + choice row on screen by ~6–8 s.
Result hold times checked from words.json: sol2 "1" 2.7 s, trap C "leaves 5" 2.6 s, trap D "leaves 6" 2.2 s, variant "1" 3.9 s.

## Fixes

1. **MUST: variant-answer, wrong partner arcs** (`Composition.tsx` line ~578, `VARCS`). `b: 13 - a` pairs tile index a
   with index 13−a, so the arcs drawn are 1–14, 2–13, 3–12, 4–11, 5–10, 6–9 (each adds to 15), 7³/8³ are left un-arced,
   and 13³/14³ look paired, while the narration says "Pair one with twelve, two with eleven … each pair adds to thirteen"
   and 14³ is the "only one left". Fix: `b: 11 - a` (index 11 = tile 12³). Then re-check the `= 13` bubble `dx` values
   (`BDX6`) still sit on the narrower arcs (rx shrinks by 110 px per arc) and that 13³ (green) and 14³ (red) stand
   un-arced at the right, as the brief specifies. Re-render variant-answer L1–L5 end stills.

2. **MUST: sol1-pairs L4 and L6, "0 left over" tags** (`SolPairs`, `tag: { text: '0 left over' … }` on arcs 0 and 1).
   The digit 0 is never spoken ("Nothing left over!" / "That's 11 times 5371!"), and a green "0" twice on screen before
   sol1-answer leans hard on choice A. Fix: tag text `'nothing left'` for both arcs (no digit). It also covers that arc's
   "= 11" bubble: give the tag its own position (e.g. the arc's other side, `dx` mirrored) so both stay readable.

3. **MUST: intro hook too close to another video in hooks.txt.** "Felipe circled ten and felt sure. Let's find the slip
   in his thinking." mirrors three-tunnel-cube ("Vivian … circled twenty. Where's her slip?") and dice-four-divisors
   ("Spot her slip!"). New line (11 words, no leak): **"Felipe added ten giant powers and got ten. Is he right?"**
   Re-voice intro, re-key the red circle draw from `wd('circled')` to `wd('got')` (keep it ending on "ten"), and
   update this slug's row in hooks.txt.

4. NICE: intro, "10" in the notebook card is visible from frame 0; "ten" is spoken at frame 25. Fade the `10` span in at
   `wd(scene, 0, 'ten')` (keep "Felipe:" from frame 0). The "÷ 11" chip is never said in the intro either; acceptable as
   part of the problem statement, or drop it (the question card shows it 6 s later).

5. NICE: sol1-why L3 (`Composition.tsx` ~382–386). The kid hears "every piece has an 11 in it" but sees only a lone
   "multiple of 11" pill at (1330, 560) and the red (−2)… row. Add the brief's sample picks: two rows at x = 100,
   y = 330 and 410, size 56, purple: `11 \times 11 \times 11 \times 11 \times 11` and `11 \times (-2) \times (-2) \times (-2) \times (-2)`,
   starting at `w(2, 'piece')` / +12 frames, both fading toward the pill (move the pill to x = 1330, y = 370 so the
   rows point at it). No new numbers (11, 2 already said).

6. NICE: sol2 L7 layout. `55 = 5 × 11` sits at (100, 650), left of and below the centred `5×1+5×10=55` row, looking
   detached. Move it to x = 330, y = 650 so it reads as one line with the "leaves 0" (720) and "Same answer!" (1180) chips.

7. NICE: KaTeX spacing where a row is split into parts: "2 ×2 ×2 ×2 ×2" (asked L1), "11× 9091" / "11× 5371"
   (sol1-pairs), "sum÷ 11 leaves" (sol1-answer), "13+ 1" (variant-answer L3), "1³ +2³ +3³ + ⋯ +14³" and "13 ?" (VCard),
   and the sans "+" before 10⁵ on the question card. Put a `\,` (or a space inside the same `T\`\``) on each side of
   the operator in the part strings, and render "?" with no leading gap.

8. NICE: traps, the red card is 535 px tall but every trap uses only its top ~250 px (big empty red box on screen for
   37 s). Shrink the card to `height: 400` and move the second row (y 520 → 470) and the 8850 row (640 → 570).

9. NICE: traps L2 (card E). After the badges flip to the real mix, "= 10" stays beside them, so the frame reads "the real
   board adds to 10". Give the `= 10` row `end={w(1, 'ten', 2)}` (hide it when the flip starts) and keep only the ✗.

10. NICE: near-twin wording (this batch's ninety-nine-products). asked L2 "taking out all the elevens" echoes its
    "taking out every nine we can", and the sign-off "Hunt for partners…" echoes its "Hunt for the repeating block…".
    New sign-off: **"Next time, pair up partners before you multiply. Happy pairing!"** (update SignOff text and
    hooks.txt). asked L2 alternative: "The remainder is what's left over when you split into elevens. Twenty-five leaves three."
    Visuals are distinct from seventy-digit-sum (no strips/laps) and from ninety-nine-products.

Checked, OK: no answer before sol1-answer L3 / variant-answer L5 (empty boxes on the lead-in lines, chime at line end);
variant and try2 cards show no choices or answer; pause cards show the prompt + choices (no figure in this question);
nothing below y ≈ 860 except captions; captions ≤ 2 lines; tile exponents (~42 px on 10-tile rows, ~32 px on the 14-tile
variant row) are superscripts and readable at full size; thumb is clean.

## Fixed
1. done: VARCS `b: 11 - a`; BDX6 now [-240, 240, -160, 160, -140, 0]; 13³ green / 14³ red stand un-arced (checked on stills).
2. done: tags read "nothing left" (no digit), placed on the mirrored side of each arc (tag `dx`), "= 11" bubbles stay; BDX5 retuned to avoid overlaps.
3. done: intro re-voiced "Felipe added ten giant powers and got ten. Is he right?"; circle keyed 'got' -> 2nd 'ten', "?" at 'right'; hooks.txt row appended.
4. done: the "10" fades in at the spoken "ten" ("Felipe:" from frame 0); "÷ 11" chip kept (problem statement).
5. done/already present: sample-pick rows were in the code but vanished at "except"; they now stay until the end of line 3 (pill stays at its spot, no overlap).
6. done: "55 = 5 × 11" moved to x = 330; "leaves 0" chip to x = 760 so the line does not touch.
7. done: `\,` / `\;` spacing in the split KaTeX parts, "13?" in one part.
8. done: trap card height 400, rows moved to y 470 / 570.
9. done: "= 10" row ends when the badges flip.
10. done: sign-off "Next time, pair up partners before you multiply. Happy pairing!"; asked L2 "what's left over when you split into elevens"; hooks.txt updated.
Voice: tts check all lines match, name_check 0 BAD, words.json rewritten. Chapter 2 now 2:33 (meta description updated). Duration 299.2 s.
