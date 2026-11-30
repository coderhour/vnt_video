# Review: 2026-11-29-two-lamps-shadows (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 7 NICE**. The math is right: I re-solved it blind (x = 10/3, y = 20/3, total 10 = C;
variant 2 + 5 = 7) and verify.py passes. The off-scale rulers read 5.2–8.7 ft, never nearest 10. Nothing leaks before
either pause. Captions are all ≤ 2 lines. The intro lasts 7.2 s and the card + chips are up by about 7.5 s.
Chapters are 1:05 / 2:36 / 3:24 / 4:02 / 4:29 / 5:11, each ≥ 10 s. The title is 57 chars. The thumb reads at phone
size and shares no word with the title. pinned_comment is there. Duration is 5:35.

**sol2 L6 slide (checked mid-line, frames 5728 / 5752 / 5795 / 5820):** Ava moves 10 → 9 → 21 → 10. Both rays pass through her head at every
frame. Both shadow tips stay between the posts. The braces and triangles are gone before she moves, so nothing is drawn
at stale positions. The only readout is "total = 10", which was already revealed. **Clean.**

**variant-answer L7 badge (frame 9265, settled):** the badge sits at (1620, 725) as in the code. Its top edge (y ≈ 595)
nearly touches the denominator of the "1/3 × 15 = 5" row above it. See item 3.

## Fixes

1. **MUST: near-twin wording (copied from 2026-11-18-lamp-shadow-walk).** Three lines are almost word for word from the
   twin. That is template content under the "inauthentic content" rule, and the brief says not to copy its framing.
   Re-voice these 3 lines (no numbers change, and none of them reveals anything: they all come after the reveal or have no numbers):
   - sol1-left L3 (twin: "The ray makes a big right triangle with the lamp, and a small one with Zoe.")
     → **"Two right triangles share that ray: a tall one with the lamp, a tiny one with Ava. Same shape!"**
     The visuals stay as they are (bigAt → word "tall", smallAt → "tiny", sameAt → "same").
   - sol2 L1 (twin: "Here's a faster way. Draw a flat line from the top of Zoe's head across to the post.")
     → **"Here's a quicker trick. Draw a dashed line, level with Ava's head, over to a post."**
     The `Ln` start moves from token 'line' to 'dashed' or 'line'. Either works.
   - sol2 L2 (twin: "Above it sits a small triangle: …")
     → **"That cuts off a triangle on top: the fifteen feet of lamp over her head, and her distance to the post."**
     Re-key `w1(scene,1,'fifteen')` and `'distance'` (the tokens are still there) and `'her'` (still there).
   After re-TTS, re-check the word tokens used by `w1` in these scenes.

2. **NICE: description, line 4, also copies the twin** ("See why a light ray past someone's head makes two triangles with
   the same shape."). Replace it with: **"See why each lamp throws its own shadow, and why the two point opposite ways."**

3. **NICE: variant-answer L7, the "7 feet" badge is cramped.** Its top (y ≈ 595) sits about 0–5 px under the "1/3 × 15 = 5" row
   (cb = 1410, y = 475; its denominator ends near y ≈ 590), and the confetti lands on that row. Give `Badge` a `scale` prop
   (or a radius prop) and use **`<Badge x={1730} y={745} … />` at radius 110** (260 → 220 px box, value font 110, unit 46).
   It then spans x 1620–1840 and y 635–855: clear of the row and above y 860. Move `Confetti` to (1730, 745) too.

4. **NICE: sol1-left L4/L5, the rows "small: 5 tall x wide" / "big: 20 tall 10 + x wide" have no separator.** "20 tall 10 + x"
   reads like one expression. Change the EqSplit parts to `T\`5 \text{ tall},\``, `T\`x \text{ wide}\`` and
   `T\`20 \text{ tall},\``, `T\`(10 + x) \text{ wide}\``.

5. **NICE: sol2 L4 and traps L5, the row "shadow = 1/3 ×distance" has no space after ×.** Use `T\`\times \text{ distance}\``
   in both places.

6. **NICE: traps, card A mini figure, the ground line sticks out of the red card.** The line runs ax − 300 … ax + 400 =
   1200 … 1900, but the card's right edge is CX + CW = 1880. Change it to `x2={ax + 340}`.

7. **NICE: sol1-left L5 and L6 captions.** L5 shows "10 plus x" (there is no override) and L6 wraps as "x/(10 / + x)". Add captions:
   - "The big triangle is twenty tall and ten plus x wide, from the post to the shadow's tip." →
     "The big triangle is 20 tall and 10 + x wide, from the post to the shadow's tip."
   - Change the L6 override to **"Same shape, same ratio: x / (10 + x) = 5/20, which is 1/4."** (spaces around the
     slash let it break before "x /" rather than inside the parentheses), or shorten it to "Same ratio: x/(10 + x) = 5/20 = 1/4."

8. **NICE: sol2 L2, the "her distance" label (x = 320, y = 385) touches the left ray** at its first letter. Move it to
   `x={350} y={395}` so it clears the hypotenuse.

## Checked, no change needed
- Trap stories match the bank notes (A = Ava's height, E = 20 − 5). B and D are closed off by "exactly one third of
  thirty". The recap rule "only the gap matters" is true for same-height lamps with her between them, which is how it is said.
- The variant figure (no choices) shows "?" only. 2, 5, 1/5, 1/3 and 7 first appear in variant-answer, each on its word.
- Spoken matches shown in sol1, sol2 and traps. sol2 L4 shows 1/3 × 10 = 10/3 and 1/3 × 20 = 20/3, which are not spoken. The brief allows this (both values are already known).
- The hook is guess-first, makes no size claim and doesn't name the method. Its wording differs from the other hooks in hooks.txt.

## Fixed
1. done: re-voiced sol1-left L3, sol2 L1 and L2 (keys: tall/tiny, line, fifteen/distance); `her distance` label re-keyed to the 2nd "her".
2. done: description line 4 replaced; chapters re-copied (2:37, 4:03, 4:30).
3. done: Badge gets `r` prop (110), at (1730, 745); Confetti moved to match.
4. done: EqSplit rows now "5 tall," / "20 tall, (10 + x) wide".
5. done: `\times \text{ distance}` in sol2 L4 and traps L5.
6. done: card A ground line x2 = ax + 340.
7. done: L5 caption "20 tall and 10 + x wide"; L6 caption "Same ratio: x/(10 + x) = 5/20 = 1/4."
8. done: "her distance" label moved to (350, 395).
