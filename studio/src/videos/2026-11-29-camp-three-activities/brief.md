# Build brief: 2026-11-29-camp-three-activities

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-449` (difficulty 5). Answer **23** (fifth
choice, E, index 4). Variant (50 students; art 25, band 21, chess 19; exactly 4 in all three; how many exactly one?)
answer **39**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Each of \(40\) campers chose at least one of three activities: canoe,
archery and crafts. Canoe had \(22\) campers, archery \(18\), and crafts \(20\). Exactly \(3\) campers chose all three.
How many campers chose exactly one activity?"
Choices (in this order, lettered A–E): 3, 14, 17, 20, 23.

Hook pattern: **real-world setup** (one line of story, then the question). Trap-first is out: the most tempting trap
(20) sits next to the answer. The hook makes no size claim, rules out no choice and names no method.

## Global rules
- **The Venn regions are NOT determined** (verify.py: 120 different valid fillings). Never write a number inside any
  Venn region except the given **3** in the triple center. Set sizes 22 / 18 / 20 are labels OUTSIDE their circles.
  No "canoe only = …", no pair-region counts, ever. The solution visual is the sign-up tally, not the Venn.
- The three circles are **equal size** and symmetric (classic three-circle Venn); nothing is sized by its count.
  No figure has lengths, so there is no ruler to keep off-scale, but do not draw camper dots/icons before the pause
  (a countable crowd could hint at a total).
- Full question card AND the answer-choice row are on screen from question L1 (≈ 5 s), so both are visible by ~8 s.
- Pre-pause scenes (intro, question, asked, try1) never show **60**, "extra", "sign-ups total", 14, 20 as a result, 23,
  or any ✓. "More than 40" (asked L1) is the only comparison allowed.
- Never show **23** (as a result or ✓) before sol1-split L6. Never show **14** before sol1-split L2, **60** before sol1-extras L1,
  **20 extra** before sol1-extras L2.
- Never show the variant's answer **39**, "35 short", 100 or 65 before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "+", "−", "×", "=".
- Answer reveals (sol1-split L6, variant-answer L5): the answer has its own line; chime at the END of that line, strong
  motion beat there only.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. Activity colors: canoe teal `#0cc281`,
  archery purple `#7b61ff`, crafts amber `#f5a524`.

## TTS notes
- No line starts with "A" (article or letter). "Hi, I'm Vantee." is the only name line.
- "three three times" (sol1-split L7) and "seven twice … four three times" (variant-answer L7) must keep every number;
  if a word drops, reword minimally ("three campers, three times each") and list the change.
- "sign-ups" must not be read as "sign ups" with odd stress; fine either way.

## Shared visual: the sign-up tally
Three horizontal list cards (canoe / archery / crafts), each a bar of name slots whose LENGTH IS proportional to its
count (22, 18, 20; ~28 px per slot, so 22 slots ≈ 616 px) — this is the one place proportions are honest, after the
pause. Below them a "campers" bar of 40 grey slots. In sol1 the three list bars join into one 60-slot bar (colored
segments 22 | 18 | 20) above the 40-slot bar; the 20 slots that stick out glow orange as "extra".
Per-camper token: a small camper chip with 1, 2 or 3 stickers (colored dots) stacked on it.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the three-circle Venn (equal circles, centered, radius ≈ 210, centers at (820, 390), (1100, 390), (960, 630); bottom edge y ≈ 840, above the caption band),
circle labels "canoe", "archery", "crafts" in their colors, all regions empty. A "40 campers" chip above.
On "some kids picked more than one" the pair overlaps shimmer once; on "Who picked just one?" the three outer-only
regions pulse with a "?" each. Numbers on screen: 40 only.

### question, 4 lines
Venn shrinks to the left half (scale 0.6, center ≈ (480, 470)); the full prompt card on the right and the choice row
(A 3, B 14, C 17, D 20, E 23) along the bottom appear on L1 ("Hi, I'm Vantee.").
- L2: highlight "40 campers" and "at least one". Numbers: 40.
- L3: highlight 22, 18, 20 in the prompt; the labels "22", "18", "20" appear OUTSIDE each circle; "3" appears in the
  triple center. Numbers: 22, 18, 20, 3.
- L4: highlight "exactly one activity"; the five chips pulse in turn as each value is said. Numbers: 3, 14, 17, 20, 23.

### asked, 2 lines
- L1: the three circles morph into three list cards (canoe / archery / crafts) with a few sample name slots (no counts
  drawn as slots yet); a "> 40 names" tag; one generic camper chip slides onto two cards, another onto all three.
  Numbers: 40.
- L2: goal pill "exactly ONE list → ?" and a small note "nobody on 0 lists". Numbers: 0 (shown as "0 lists").

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-extras (chapter "Solution 1: count the extra sign-ups"), 4 lines
- L1: the three list bars (22 | 18 | 20) slide together into one 60-slot bar; row `22 + 18 + 20 = 60`. Numbers: 22, 18, 20, 60.
- L2: the 40-slot campers bar appears under it; the 20 overhanging slots glow; row `60 − 40 = 20 extra`. Numbers: 60, 40, 20.
- L3: camper chip with 1 sticker → label "1 activity: no extra". Numbers: 1 (as label).
- L4: chips with 2 and 3 stickers → "2 activities: 1 extra", "3 activities: 2 extras". Numbers: 2, 1, 3, 2.
(Labels may use digits 1/2/3 for the activity counts; they match the spoken "one / two / all three".)

### sol1-split, 7 lines
- L1: three 3-sticker chips; row `3 × 2 = 6 extras`; 6 of the 20 glowing slots turn the triple color. Numbers: 3, 2, 6.
- L2: row `20 − 6 = 14 extras`; the remaining 14 slots get one 2-sticker chip each. Numbers: 20, 6, 14.
- L3: badge "14 chose exactly two". Numbers: 14.
- L4: the 40-slot campers bar; 14 + 3 slots are pulled out (colored). Numbers: 14, 3, 40.
- L5: row `40 − 14 − 3 =` with the result box empty. Numbers: 40, 14, 3.
- L6 ("Twenty-three!"): result `23` fills in green; the E chip turns green with ✓. Chime at line end. Numbers: 23.
- L7: check row `23×1 + 14×2 + 3×3 = 23 + 28 + 9 = 60` built in two steps. Numbers: 23, 14, 3, 28, 9, 60.

### sol2 (chapter "Solution 2: pretend everyone picked two"), 8 lines
40 camper chips in a 10 × 4 grid (step them in by row, not all at once), each with 2 ghost stickers.
- L1: pill "Pretend: everyone picks exactly 2". Numbers: 2.
- L2: row `40 × 2 = 80`. Numbers: 40, 2, 80.
- L3: row `80 − 60 = 20 short`. Numbers: 60, 20.
- L4: one-activity chip: one ghost sticker fades ("−1"); all-three chip: a third sticker pops on ("+1"). Numbers: 1.
- L5: two-activity chip with a green check "exact" (no number change). No new numbers.
- L6: row `(one-activity) − 3 = 20`. Numbers: 3, 20.
- L7: row `20 + 3 = 23`; small grey "14 not needed" tag with the 14 faded. Numbers: 20, 3, 23, 14.
- L8: "When to use it" pill: "They ask for exactly one, and give you all three". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1 (A, 3): "3 = all three, a given". Numbers: 3.
- L2 (B, 14): "14 = exactly two (stopped early)". Numbers: 14.
- L3 (C, 17): row `14 + 3 = 17` "more than one activity". Numbers: 14, 3, 17.
- L4 (D, 20): row `60 − 40 = 20` with tag "extra sign-ups, not campers". Numbers: 60, 40, 20.
- L5 (D, still): row `40 − 20 = 20` (tag "20 overlap campers?" in red); strike both D rows after the line. Numbers: 40, 20.
- L6: a 3-sticker chip with "2 extras" in green next to a crossed-out "1 extra". Numbers: 2, 1 (as "2 extras"/"1").

### variant (chapter "Your turn: three clubs"), 3 lines
Variant card: a fresh equal-circle Venn (art / band / chess), labels 25 / 21 / 19 outside, "4" in the center, "50 students"
chip. L1: Numbers 50. L2: 25, 21, 19, 4. L3: "exactly one club?" Numbers: none new. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three clubs: the answer"), 7 lines
- L1: row `50 × 2 = 100`. Numbers: 50, 2, 100.
- L2: rows `25 + 21 + 19 = 65`, `100 − 65 = 35 short`. Numbers: 25, 21, 19, 65, 35.
- L3: row `(one-club) − 4 = 35`, then `35 + 4 =` (result empty). Numbers: 4, 35.
- L4: lead-in, row stays, result box empty. No new numbers.
- L5 ("Thirty-nine!"): `39` fills in green, "39 students" badge; chime at line end. Numbers: 39.
- L6: rows `65 − 50 = 15`, `4 × 2 = 8`, `15 − 8 = 7 two-club`. Numbers: 65, 50, 15, 4, 8, 7.
- L7: row `39 + 7×2 + 4×3 = 39 + 14 + 12 = 65`. Numbers: 39, 7, 4, 14, 12, 65.

### recap (chapter "Recap"), 3 lines
- L1: card "Add the group sizes. Compare with the number of people." No numbers.
- L2: card "Each extra = someone in 2+ groups. Split the extras by how many groups each joined." Numbers: 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy camping!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Exactly One Activity?"**. Figure: the big equal-circle Venn (canoe / archery /
crafts colors) with 22 / 18 / 20 outside the circles, 3 in the center, and a "?" in each of the three outer-only regions.
Never 23, no choice row, no 60 / 20 / 14.

## Title + thumb options
1. `40 Campers: Who Signed Up Just Once? | AMC 8 Venn Diagram` (57) + "Exactly One Activity?" **← picked**
2. `40 Campers, 3 Activities: Who Picked One? | AMC 8 Sets` (54) + "Canoe, Archery, Crafts"
3. `Canoe, Archery or Crafts: Who Chose One? | AMC 8 Venn Diagram` (61, too long) + "40 Kids, 3 Circles"
4. `22 + 18 + 20 Campers, Only 40 Kids? | AMC 8 Venn Diagram` (56; leaks the sum-vs-total method) + "Just One?"
5. `Three Camp Activities, One Pick Each? | AMC 8 Overlapping Sets` (62, too long) + "40 Campers?"
Pick 1 over 2: it carries "Venn Diagram" (what parents search), the number 40 leads, and the thumb's words don't repeat
the title's ("One/Activity" vs "Once/Campers").

## meta.json
Written: `videos/2026-11-29-camp-three-activities/meta.json` (title, description without chapters, pinned_comment,
created, question_id, posts [], mp4 pending). Add the chapter lines from tts.py + "Sound effects: Freesound (CC0)." to
the description.
