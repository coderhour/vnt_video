# Build brief: 2026-11-29-two-lamps-shadows

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-626` (difficulty 5). Answer **10** (choice C,
index 2). Variant (lamps 24 ft and 16 ft, 25 ft apart, Ben 4 ft tall, 10 ft from the taller post) answer **7**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; fraction lines have caption overrides in `captions`. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two lamp posts, each \(20\) feet tall, stand \(30\) feet apart. Ava is \(5\)
feet tall and stands between them on the line joining their bases, \(10\) feet from one post. Each lamp gives her a
shadow. What is the total length of her two shadows, in feet?"
Choices (in this order): (A) 5, (B) 8, (C) 10, (D) 12, (E) 15.

Hook pattern: **guess-first**, opening with the person ("Ava stands between two lamps and gets two shadows. Guess: how
long are they together?"). No size claim, no method, rules out no choice.

Near-twin: `2026-11-18-lamp-shadow-walk` (one lamp, walking). Don't copy its chapter names or its "triangle above her head"
framing as the title of anything; this video is about TWO lamps, shadows in opposite directions, added up.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (card + chips appear on question L1 "Hi, I'm Vantee.",
  before they are read).
- Never show 10 as the total/answer, a ✓, "30/3" or "1/3" before sol1-total L2; 10/3 and 20/3 appear only when spoken
  (sol1-left L8, sol1-right L3). Pre-pause scenes (intro,
  question, asked, try1) must not show 15, "20 − 5", 1/4, 1/3 or any shadow length. Shadows are drawn but labelled only "?".
- Never show the variant's answer 7, its shadows 2 and 5, or 1/5, 1/3 before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for fractions, longest row ends before x ≈ 1880. One idea per row.
- The variable names are x (left shadow) and y (right shadow), italic. Never S/s.
- Reveals (sol1-total L2 "Ten feet!", variant-answer L7 "Seven feet!"): strong motion beat + chime at the END of the line.
- Trap cards red `#ef4343`; the correct value green `#21c45d`. Light rays: warm amber (e.g. `#f5a524`), shadows dark grey
  `#555` thick (10 px) strokes on the ground line; left-lamp items tinted primary `#0cc281`, right-lamp items secondary `#7b61ff`
  where you need to tell the two apart (rays, shadow braces, x / y labels).

## The figure

### Pre-pause figure: OFF-SCALE (hard rule; checked in verify.py)
Local frame: origin = left post base, x right, y UP (convert: screenX = X0 + x, screenY = Y0 − y). Use exactly these
proportions (uniform scale allowed, e.g. ×0.9 to fit next to the question card):
- left post at x = 0, right post at x = 900, both 620 tall (lamp heads at y = 620, small lamp caps with a glow)
- Ava at x = 330, height 100 (simple stick/silhouette figure; head top at y = 100)
- left lamp ray: (0, 620) → (330, 100) → ground at x = 330 + 330·100/520 ≈ 393.5. Shadow = segment [330, 393.5]
- right lamp ray: (900, 620) → (330, 100) → ground at x = 330 − 570·100/520 ≈ 220.4. Shadow = segment [220.4, 330]
- So the shadows point in OPPOSITE directions: the left lamp's shadow goes right, the right lamp's goes left. Rays must pass
  exactly through the top of Ava's head to the shadow tips.
- Labels: "20" on each post (height brace), "5" on Ava, "10" brace from left post to Ava, "30" brace post to post (below
  ground). "20" brace from Ava to the right post appears only on asked L2. Each shadow gets a small "?" brace.
Why: drawn to scale, any of these labels used as a ruler would read the total near 10. With these proportions every ruler
reads 5–9 (verify.py prints them). Don't "fix" the proportions.

### Post-pause figure: true scale is fine
From sol1-left on, you may redraw at 30 px per foot: posts 600 tall and 900 apart, Ava 150 tall at x = 300, left shadow
[300, 400], right shadow [100, 300]. Shadow tips at x = 400 (40/3 ft) and x = 100 (10/3 ft) from the left post.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the off-scale figure, big, center (night-ish soft background tint optional, keep light theme). Both rays glow on,
both shadows darken, each with a "?" brace. A "Guess!" pill pops on "Guess". No numbers on screen (none spoken).

### question, 5 lines
Figure shrinks to the left (~60% width); the full prompt card on the right and the five choice chips (A–E) below the
figure, all appearing on L1.
- L2: highlight "each 20 feet tall", "30 feet apart"; figure labels 20 (both posts) and 30 fade in. Numbers: 20, 30.
- L3: highlight "5 feet tall", "10 feet from one post"; labels 5 and 10. Numbers: 5, 10.
- L4: highlight "total length of her two shadows"; the two "?" braces pulse.
- L5: chips pulse one by one with the spoken value: 5, 8, 10, 12, 15.

### asked, 2 lines
Right panel "What we know".
- L1: arrows on the ground: green arrow from Ava pointing right (left lamp's shadow), purple arrow pointing left (right
  lamp's shadow). Row "Each lamp throws her shadow away from it". No numbers.
- L2: "20" brace from Ava to the right post appears; row "Goal: left shadow + right shadow". Numbers: 10, 20.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + chips still visible, calm.

### sol1-left (chapter "Solution 1: one lamp at a time"), 8 lines
True-scale figure on the left; right lamp and its ray/shadow dimmed to 20%. Equation rows on the right.
- L1: dim the right lamp. No numbers.
- L2: draw the left ray from the lamp top through Ava's head to the ground (self-drawing line).
- L3: shade the big triangle (post, ground from post to tip, ray) pale green, and the small triangle (Ava, her shadow, ray)
  darker green; right-angle marks at the post base and Ava's feet; a "same shape" tag. Optionally lift the small triangle
  out and scale it up onto the big one (the aha motion beat for this scene). No numbers.
- L4: label the left shadow x; small triangle legs "5" and "x". Numbers: 5.
- L5: big triangle legs "20" and "10 + x" (brace from post to shadow tip). Numbers: 20, 10.
- L6: row `\dfrac{x}{10 + x} = \dfrac{5}{20} = \dfrac{1}{4}`. Numbers: 10, 5, 20, 1, 4.
- L7: rows `4x = 10 + x` then `3x = 10`. Numbers: 4, 10, 3.
- L8: row `x = \dfrac{10}{3}` and a chip "left shadow = 10/3 ft = 3⅓ ft" next to the shadow. Numbers: 10, 3, 3⅓.

### sol1-right, 3 lines
Now dim the left lamp; light the right lamp (purple).
- L1: draw the right ray to the ground left of Ava; "20" brace Ava → right post. Numbers: 20.
- L2: label the shadow y; row `\dfrac{y}{20 + y} = \dfrac{1}{4}` (brace "20 + y" from the right post to the tip). Numbers: 20, 1, 4.
- L3: rows `4y = 20 + y`, `3y = 20`, `y = \dfrac{20}{3}`. Numbers: 4, 20, 3.

### sol1-total, 2 lines
Both lamps lit, both shadows bold with their x / y chips.
- L1: row `\dfrac{10}{3} + \dfrac{20}{3} = \dfrac{30}{3}`. Numbers: 10, 3, 20, 30. (No "= 10" yet.)
- L2: `= 10` appends, the C chip (10) turns green with ✓, strong beat, chime at line end. Numbers: 10.

### sol2 (chapter "Solution 2: one third of the gap"), 7 lines
True-scale figure, left lamp side lit first.
- L1: dashed horizontal line from Ava's head top to the left post (at Ava's height).
- L2: shade the triangle above that line (lamp top, post at head height, Ava's head): vertical leg "15", horizontal leg
  "her distance" (label "10" on it is fine: already known). Numbers: 15.
- L3: shade the shadow triangle below her head: legs "5" and the shadow; row `5 = \tfrac13 \times 15` written as
  `\dfrac{5}{15} = \dfrac{1}{3}`. Numbers: 5, 15, 1, 3.
- L4: row "each shadow = 1/3 × distance to its lamp"; show it on both sides (left: 10 → 10/3, right: 20 → 20/3, both
  already known). Numbers: 1, 3.
- L5: one long brace under the whole gap "10 + 20 = 30", then `\dfrac{1}{3} \times 30 = 10`. Numbers: 30, 1, 3, 10.
- L6: animate Ava sliding between the posts (to 9 ft, then 21 ft, then back to 10 ft; keep 7.5 ≤ d ≤ 22.5 so both shadow tips stay between the posts); the two shadows update live from the
  formula shadow = distance/3 and a readout "total = 10" stays fixed. Drive it with the same formula as verify.py
  (the loop there checks every position). Numbers: 10.
- L7: pill "When to use it: both lamps the same height → one ratio fits both shadows". No numbers.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, headed by its letter and value; the voiced one full opacity, others dimmed.
- L1–L2 (A, 5): card "Ava's height used as the shadow"; mini figure: Ava's 5 ft height brace in red, then on L2 rotate it
  flat onto the ground to show height ≠ shadow, and a note "height sets the ratio". Numbers L1: 5.
- L3–L4 (E, 15): row `20 − 5 = 15` (true, no strike); on L4 the 15 brace sits on the lamp ABOVE her head with tag
  "lamp above her head, not a shadow", and strike the card's "15 ft shadow?" heading. Numbers L3: 15, 20, 5. L4: 15.
- L5–L6 (B, 8 and D, 12): two chips 8 and 12 with "?"; L5 row "each shadow = 1/3 of its distance"; L6 row
  `\dfrac13 \times 30 = 10` exactly, then strike chips 8 and 12. Numbers L5: 8, 12, 1, 3. L6: 1, 3, 30, 8, 12 (10 already revealed).

### variant (chapter "Your turn: two different lamps"), 3 lines
New off-scale-ish figure (no ruler concern: no choices): tall post left labelled "24", short post right "16", gap "25",
Ben (4) at "10" from the taller post. Draw it with left post 520 tall, right post 360 tall, gap 900, Ben at x = 320, height 120.
Rays through Ben's head to two "?" shadows (compute tips from those coordinates; they must pass through the head).
- L1: posts + labels 24, 16, 25. L2: Ben + labels 4, 10. L3: "?" braces pulse; card "Total of his two shadows?".

### try2 (pause, hold 5)
PauseCard over the variant figure. Countdown 5.

### variant-answer (chapter "Two different lamps: the answer"), 7 lines
- L1: tag "different heights → each lamp its own ratio". No numbers.
- L2: dashed line at Ben's head height to the tall post; brace "24 − 4 = 20" above his head; row `\dfrac{4}{20} = \dfrac{1}{5}`.
  Numbers: 24, 4, 20, 1, 5.
- L3: row `\dfrac15 \times 10 = 2` and the left-lamp shadow chip "2 ft". Numbers: 10, 2.
- L4: same for the short post: "16 − 4 = 12", `\dfrac{4}{12} = \dfrac{1}{3}`. Numbers: 16, 4, 12, 1, 3.
- L5: brace "15" Ben → short post; row `\dfrac13 \times 15 = 5`, chip "5 ft". Numbers: 15, 5.
- L6: row `2 + 5`. Numbers: 2, 5.
- L7: `= 7` + green "7 feet" badge, chime at line end. Numbers: 7.

### recap (chapter "Recap"), 3 lines
- L1: card "Each lamp makes its own shadow → find each with that lamp's ratio → add." No numbers.
- L2: card "Same-height lamps: one ratio fits every shadow, only the gap matters." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the glow!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Long Together?"**. Figure: the pre-pause off-scale figure (two glowing lamps,
amber rays crossing at Ava's head, two dark shadows pointing opposite ways with big "?" braces), labels 20 / 30 / 5 / 10
optional but ≥ 48 px. Never 10 as an answer, no choice row, no 1/3.

## Title + thumb pairs (picked #1)
1. "20 ft Lamps, 30 ft Apart: Her 2 Shadows? | AMC 8 Geometry" + "How Long Together?"
2. "Ava Between Two Lamps: Total Shadow? | AMC 8 Geometry" + "Add Them Up?"
3. "Two Lamp Posts, Two Shadows: How Long? | AMC 8 Geometry" + "Ava's Total?"
4. "One Girl, Two Lamps: Add the Shadows? | AMC 8 Geometry" + "How Long, Both?"
5. "Shadows From 2 Lamp Posts: Total Length? | AMC 8 Geometry" + "Guess First!"
#1 beat #2: numbers from the problem beat a name, and it still says "Lamps" + "Shadows" for search; its thumb shares no word.

## meta.json
Already written (`videos/2026-11-29-two-lamps-shadows/meta.json`). Add the chapter lines from `tts.py` to the description
(after a blank line) and "Sound effects: Freesound (CC0)." like recent videos.
