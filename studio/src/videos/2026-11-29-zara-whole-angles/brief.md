# Build brief: 2026-11-29-zara-whole-angles

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-888` (difficulty 5). Answer **13** (choice B,
index 1). Variant (angles in ratio 4:5:k, k a positive whole number) answer **11** (not a main-question choice).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus a few `captions` overrides: 2p/3p, 7½, 22½, 2² × 3² × 5).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The three angles of a triangle are in the ratio \(2:3:k\), where \(k\) is a
positive whole number. For how many values of \(k\) is every angle a whole number of degrees?"
Choices (in this order, lettered A–E): A 12, B 13, C 14, D 17, E 18.

Hook pattern: **real-world setup / person** ("Zara wants every angle of this triangle in whole degrees. How many k
work?"). No size claim, no method named, no choice ruled out.

**Timing: the full question card AND the answer-choice row must be on screen by ~8 s** (the card comes in on question L1
"Hi, I'm Vantee." at the latest; choices are visible with it, then pulse one by one as read on question L4).

## Global rules
- Never show 13, a ✓ on choice B, "18 − 5", the crossed-out list or the k list before sol1-list L8 ("Thirteen!").
  sol1-list L7 (lead-in) shows `18 − 5 =` with an empty box only.
- Never show the variant's answer 11, "18 − 7", or "9 + k" before variant-answer. variant / try2 cards show only the
  variant question (no choices). variant-answer L4 shows `18 − 7 =` with an empty box; 11 appears on L5.
- Pre-pause scenes (intro, question, asked, try1) must not show "180 ÷ (5 + k)", divisors, the word "divisor", or any
  hint that one part must be whole.
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac{180}{5+k}` for the part.
- The letter k is the puzzle's unknown: italic, secondary `#7b61ff` everywhere. p (one part) in primary `#0cc281`.
- Answer reveals (sol1-list L8, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct/kept items success `#21c45d`.

## Shared figure: the 2:3:k triangle (OFF-scale, no lengths)
Scalene triangle, vertices (px, in a 900×600 local box, place centered left half): P1 = (80, 520), P2 = (820, 520),
P3 = (300, 110). Angle arcs at all three corners with labels: at P2 "2p" (first shown as "2"), at P1 "3p" ("3"), at P3
"kp" ("k", purple). Its real angles are P2 ≈ 38°, P1 ≈ 62°, P3 ≈ 80° (2-part smallest, 3-part bigger, so it reads
sensibly, but 38 : 62 is not exactly 2 : 3, so it is not a real answer triangle). No corner is near 90°; don't add a
square-corner glyph. No side lengths anywhere (there's nothing to measure,
so no off-scale ruler concern). Labels in intro/question: just "2", "3", "k" (parts), with a small ratio badge
`2 : 3 : k`. From sol1-part L1 on the labels become `2p`, `3p`, `kp`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the triangle, big, center; badge `2 : 3 : k` above it; a "whole degrees?" tag with a little "°" icon near the
k corner. A small name tag "Zara" (no avatar needed; a pencil icon is fine). Numbers: 2, 3 (badge). No choices yet.

### question, 4 lines
Triangle shrinks to the left (scale 0.7); prompt card on the right appears on L1 with the choice row under it
(A 12 · B 13 · C 14 · D 17 · E 18) so both are up by ~8 s.
- L2: highlight "ratio 2:3:k" in the prompt. Numbers: 3 (angles), 2, 3.
- L3: highlight "positive whole number" and "whole number of degrees".
- L4: the five chips pulse one by one as read: 12, 13, 14, 17, 18.

### asked, 2 lines
Panel "What we know":
- L1: the triangle's corners fill with part-blocks: 2 small equal tiles at P2's label, 3 at P1's, a "k tiles" stack at P3
  (draw 3 tiles + "…"); caption-row "same-size parts". Numbers: 2, 3.
- L2: row "k = 1, 2, 3, …" then row "every angle = whole number of degrees". Numbers: 1, 2, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-part (chapter "Solution 1: find one part"), 8 lines
Triangle at left (labels now 2p, 3p, kp). Equation stack at right.
- L1: labels morph to `2p`, `3p`, `kp`. Row "one part = p degrees". Numbers: 2, 3.
- L2: row `2p + 3p + kp = 180` → `(5 + k) parts = 180`. Numbers: 180, 5.
- L3: row `p = \dfrac{180}{5 + k}`. Numbers: 180, 5.
- L4: example card (grey, "what if?"): `k = 19` → `5 + 19 = 24 parts` → `p = \dfrac{180}{24} = 7\tfrac12`. Numbers: 19, 24, 7½.
- L5: `2p = 15` ✓ (green), `3p = 22\tfrac12` ✗ (red, "not whole"). Numbers: 2, 15, 3, 22½.
- L6: **aha beat**: on the triangle, the 3p angle's arc, minus the 2p arc, leaves one p (animate: three tiles, two fade
  out, one stays). Row `3p − 2p = p` with "whole − whole = whole". Numbers: 3, 2, 1 (caption says "1 part").
- L7: row "p whole ⇒ 2p, 3p, kp all whole". Numbers: none new.
- L8: boxed row `(5 + k)` divides `180` (write "5 + k divides 180"). Numbers: 5, 180.

### sol1-list, 8 lines
A "factor rainbow": the divisors of 180 on a row (1 2 3 4 5 6 9 10 12 | 15 18 20 30 36 45 60 90 180), each pair joined
by an arc as it is said (small at the middle 12–15, wide at 1–180).
- L1: title "divisors of 180, in pairs". Numbers: 180.
- L2: pairs 1–180, 2–90, 3–60, 4–45 appear one by one. Numbers: those 8.
- L3: pairs 5–36, 6–30, 9–20, 10–18, 12–15. Numbers: those 10.
- L4: a "repeats →" note after 12–15; counter "9 pairs → 18 divisors". Numbers: 12, 15, 9, 18.
- L5: row `k ≥ 1 ⇒ 5 + k ≥ 6`; then 1, 2, 3, 4, 5 get struck in red one by one. Numbers: 1, 5, 6, 2, 3, 4.
- L6: the 6 glows green: `p = 180 ÷ 6 = 30` → mini triangle labels `60°, 90°, 30°` (no right-angle glyph needed;
  it's a check card, keep it small). Numbers: 6, 30, 60, 90.
- L7: row `18 − 5 = ▢` (empty box). Numbers: 18, 5.
- L8: box fills **13**; choice B chip turns green with ✓ (strong beat). Don't list the 13 k values (not spoken). Numbers: 13.

### sol2 (chapter "Solution 2: count divisors fast"), 6 lines
- L1: "180 → primes" card. Numbers: 180.
- L2: factor tree 180 → 2² × 3² × 5, ending in the row `180 = 2^2 \times 3^2 \times 5`. Numbers: 180, 2, 3, 5.
- L3: three slots: "twos: 0, 1, 2 → 3 choices", "threes: 0, 1, 2 → 3 choices". Numbers: 0, 1, 2, 3.
- L4: "fives: 0, 1 → 2 choices", then `3 × 3 × 2 = 18`. Numbers: 0, 1, 2, 3, 18.
- L5: the 1–5 group struck again in red under the `3 × 3 × 2 = 18` row, and a "same count ✓" tag pointing at the already-green B chip (no new 13). Numbers: 5.
- L6: "When to use it" pill: "big number → count with primes, don't list". No numbers.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice (headed "E · 18", "D · 17", "C · 14", "A · 12"); voiced card full opacity, others dimmed.
- L1 (E 18): all 18 divisors lit; 1–5 flash red with "5 + k ≥ 6". Numbers: 18, 5, 1, 2, 3, 4.
- L2 (D 17): only 1 struck; 2, 3, 4, 5 stay lit (red outline). Numbers: 17, 1, 5, 2, 3, 4.
- L3: row `5 + k = 2 ⇒ k = −3` and "no triangle has −3 parts". Numbers: 5, 2, −3.
- L4 (C 14): 5 lit red, row `5 + k = 5 ⇒ k = 0`, `p = 180 ÷ 5 = 36`. Numbers: 14, 5, 0, 36.
- L5: a degenerate "triangle" (flat line) labelled `72°, 108°, 0°`, red ✗; tag "k must be positive". Numbers: 72, 108, 0.
- L6 (A 12): the rainbow with the 180 end of the widest arc hidden (dashed), tag "skipped?". Numbers: 12, 180.
- L7: 180 comes back green; row `k = 175 ⇒ p = 1` → angles `2°, 3°, 175°`, thin sliver triangle drawn (very obtuse; it
  should look like it, since it's correct). Numbers: 175, 2, 3. (p = 1 is not said: show it small or skip.)

### variant (chapter "Your turn: ratio 4 to 5 to k"), 2 lines
New triangle (mirror the shared one horizontally; labels "4" at the smaller base angle, "5" at the other, "k"), badge
`4 : 5 : k`. L1: badge + "k positive whole". L2: "every angle whole? how many k?". Numbers: 4, 5. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Ratio 4 to 5 to k: the answer"), 5 lines
- L1: `5p − 4p = p` (tile animation as in sol1-part L6). Numbers: 5, 4, 1.
- L2: `(9 + k) parts = 180` → "9 + k divides 180". Numbers: 9, 180.
- L3: `k ≥ 1 ⇒ 9 + k ≥ 10`; the same divisor rainbow (compact), then 1, 2, 3, 4, 5, 6 and 9 struck red one by one (note
  9 sits after 6: there is no 7 or 8 on the rainbow). Numbers: 1, 9, 10, 2, 3, 4, 5, 6.
- L4: `18 − 7 = ▢`. Numbers: 18, 7.
- L5: box fills **11**, green "11 values of k" badge, chime at line end. Numbers: 11.

### recap (chapter "Recap"), 3 lines
- L1: card "3-part angle − 2-part angle = 1 part → 1 part is whole" with the tile animation in miniature. Numbers: 3, 2, 1.
- L2: card "number of parts divides 180 → count divisors, drop the small ones". Numbers: 180.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Take it easy!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Whole Degrees Only?"**. Figure: the shared triangle big, corner labels `2`, `3`,
`k` (k purple, with a "?"), and a `2 : 3 : k` badge. Never 13, no choice row, no divisors, no 180 ÷ (5 + k).

## Title + thumb options (picked #1)
1. `2:3:k Triangle Angles: How Many k? | AMC 8 Number Theory` (56) + "Whole Degrees Only?"
2. `Zara's 2:3:k Triangle: How Many k Work? | AMC 8 Number Theory` (61, too long) + "Every Angle Whole?"
3. `Angles 2:3:k, All Whole Degrees? | AMC 8 Number Theory` (54) + "How Many k?"
4. `2:3:k Triangle, Whole Degrees: How Many k? | AMC 8 Number Theory` (64, too long) + "No Fractions Allowed?"
5. `Which k Make a 2:3:k Triangle Whole? | AMC 8 Number Theory` (58) + "Pick Your k!"
#1 beats #3: it leads with the problem's own ratio and "Triangle Angles" (what a parent searches), and its thumb hook adds
the "whole degrees" condition instead of repeating "how many k".

## meta.json
Written at `videos/2026-11-29-zara-whole-angles/meta.json` (builder adds the chapter lines + "Sound effects: Freesound
(CC0)." to the description).
