# Builder brief: 2026-11-24-logic-puzzles (AMC 8 Core Strategies #8: Logic puzzles)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
Reference video for structure, captions, SignOff, Thumb, PauseCard and the case cards: `2026-11-22-casework`
(reuse its `kit.tsx` / `parts.tsx` helpers where they fit). The `last-answer` and `challenge` scenes are written later
by `challenges.py` (don't write them by hand).

Voice: default (Achird). `caption_digits` is on. Names were chosen to be distinct per example (demo Ivy/Jay/Kai,
ex1 Kim/Lou/Max/Nia/Ola, ex2 Amy/Ben/Cal/Dee, ex3 Ava/Bob/Cora/Dan). If TTS blurs a name ("Cal" → "Kal" is fine,
"Cora" → "Corey" is not), reword the line, don't rename. Run `tts.py 2026-11-24-logic-puzzles --check` until clean,
then `name_check.py`. Then `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-11-24-logic-puzzles`
refreshes the chapter list (the meta description has a placeholder "0:00 …" block for it to replace).

## Visual language for this video

- **Person chips**: a round avatar-free name badge (initial in a circle + name), one colour per person within an
  example. Types are shown as a tag on the chip: **K** (knight, green #21c45d, small shield) or **L** (liar, red
  #ef4343, small crossed lips or ✗). Unknown = grey "?".
- **Speech bubbles**: each clue is a bubble from its speaker's chip with the quote text (≥ 48 px). A bubble's border
  turns green when the clue is TRUE and red when FALSE as the deduction reaches it.
- **Possibility table** (the strategy's signature visual, step one): rows = people, columns = K / L (or positions
  1st…4th for the race). Cells get ✓ / ✗ stamped as facts are found.
- **Assume card + contradiction stamp** (the signature motion, step three): a dashed card "Assume: Ivy = K" opens; the
  chain of consequences flows as arrows chip → chip, each chip's tag flipping in; when two facts clash, both flash red,
  a "CONTRADICTION" stamp slams in (strong beat, one soft thud SFX), and the whole case card is struck through and
  slides aside dimmed. The surviving case card gets a green border.
- Case colours as in the pilot (#0cc281, #7b61ff, #f59e0b, #3b82f6). Error #ef4343, success #21c45d.

## Scenes (what must be on screen, on which line)

- **intro** (lines 0–1 ≤ 8 s): frame 0 = Example 3's four chips Ava, Bob, Cora, Dan with "?" tags and four empty speech
  bubbles. Line 1: a 4×4 grid of 16 tiny K/L mixes flickering ("16 mixes" counter; 2⁴ = 16), then freezes. Line 2
  "Hi, I'm Vantee." Line 3: title card "Logic Puzzles", subtitle "clues → facts".
- **signals**: three signal cards, each a short question snippet with the trigger phrase highlighted (Mark sweep):
  1 "…**who finished second**?", 2 "each is a knight, who **always tells the truth**, or a liar, who **always lies**",
  3 "**Exactly one** of them is lying."
- **steps**: four numbered steps build one per line: 1 "Make a table", 2 "Start with the strongest clue",
  3 "Assume a case → contradiction? cross it out", 4 "Check every clue". Keep this list as a small panel top-right for
  the demo.
- **demo**: line 0 a tiny K/L legend. Lines 1–2: chips Ivy, Jay, Kai with bubbles "Jay is a liar.", "Kai is a liar.",
  "Ivy and Jay are both liars." and a 3-row K/L table. Line 3: assume card "Assume Ivy = K" → Jay L → Kai K (arrows).
  Line 4: Kai's bubble "Ivy and Jay are both liars." turns red (false: Ivy is K) while Kai's tag is K, both flash red → CONTRADICTION stamp, case struck. Line 5:
  table row Ivy: K ✗, L ✓; then Jay K ✓, Kai L ✓ (arrows from the bubbles). Line 6: Kai's bubble red (false), Jay's
  chip glows green: answer chip "Only Jay".
- **safe**: the struck case card + the surviving one side by side; rule line "contradiction ⇒ impossible". Line 1:
  Ivy's two cells, K crossed → L ticked.
- **ex1**: clue list (4 clues) on the left. A vertical ladder "oldest ↑ … ↓ youngest" on the right. Line 3: Lou placed
  first (in 2 clues: both clues glow), Kim above, Max below. Line 4: Nia on top, Ola at the bottom. Line 5: ranks 1–5
  numbered; rank 3 (Lou) green, choice B green + chime at line end. Line 6: choices A Kim (rank 2), D Nia (rank 1),
  C Max (4), E Ola (5) each tagged with its rank.
- **ex2**: the four chips + four bubbles (2 per line), then the "Exactly one of them is lying" banner and the five
  choices: A Amy, Dee, Ben, Cal · B Dee, Amy, Ben, Cal · C Dee, Amy, Cal, Ben · D Dee, Ben, Amy, Cal ·
  E Dee, Cal, Amy, Ben.
- **try2**: pause card, 5 s countdown, question still visible.
- **ex2-solve**: a 4-lane split "Liar = Amy / Ben / Cal / Dee" (one lane per case, pilot's split motion). In each
  lane, a mini podium 1-2-3-4 fills with chips as the line says it. Case one (lines 1–2): Dee 1, Ben 4, Amy ahead of
  Cal → Dee, Amy, Cal, Ben; Amy's bubble "I finished second" turns green while she is the assumed liar → stamp.
  Case two (3–4): Amy 2, Ben 4 → Cal 3, Dee 1; Ben's bubble turns green → stamp. Case three (5–6): Dee 1, Amy 2,
  "Ben ≠ last" → Ben 3, Cal 4; only Cal's bubble red: green border "works". Case four (7–8): Dee 1, Amy 2, Ben 4 →
  Cal 3; Dee's bubble green → stamp. Line 9: survivor lane enlarges, choice B green (strong beat + chime).
- **ex2-check**: C red "0 liars", A red "3 false", D and E red "2 false" each.
- **ex3**: the frame-0 chips again, bubbles filled one by one: Ava "Bob and Cora are the same type.", Bob "Dan is a
  liar.", Cora "Ava is a knight.", Dan "Exactly one of us four is a knight." Choices 0 / 1 / 2 / 3 / 4.
- **try3**: pause card, 5 s.
- **ex3-solve**: line 0 Cora's bubble pulses. Line 1: two mini rows "Cora K → Ava K", "Cora L → Ava L". Line 2:
  Ava and Cora chips linked by an "=" bracket ("same type"); split into 2 lanes "both L" / "both K". Lines 3–5: lane
  "both L": Bob K, Dan L, knight counter "1"; Dan's bubble turns green although Dan is L → CONTRADICTION stamp, lane
  struck. Lines 6–8: lane "both K": Bob K, Dan L, counter "3"; Dan's bubble red (false) = consistent, green border.
- **ex3-reveal**: every bubble ✓ checks; choice D (3) green, strong beat + chime at line end.
- **ex3-check**: A (0) red "all liars → Ava's clue true", B (1) red "believes Dan", C (2) red "forgot Bob",
  E (4) red "Dan's clue false → Dan is a liar".
- **traps**: three red trap cards. Trap 1 (lines 0–2): the bubble "Ivy and Jay are both liars." with a FALSE tag;
  wrong flip "both knights" ✗ in red, right flip "at least one knight" ✓, then the demo answer chips Ivy L, Jay K.
  Trap 2 (line 3): choice C of the race with "0 liars ≠ exactly one". Trap 3 (line 4): the podium Dee, Amy, Ben, Cal
  with an arrow Amy → Cal skipping over Ben, label "ahead of ≠ right ahead of". Lines 5–8 (when NOT to): a 4-team
  card A, B, C, D with "wins 3 / 2 / 1 / ?"; a faded who-beat-whom table crossed out ("no need"); then
  `\dfrac{4 \times 3}{2} = 6` games with the label "Combinations formula", then `3 + 2 + 1 = 6`, D wins 0.
- **tips**: tip 1: "X says Y is a knight → X and Y are the same type" (Cora/Ava from ex3). Tip 2: a bubble
  "I am a liar." with both chips K and L crossed out under it.
- **summary**: the summary card (screenshot frame): title "Logic Puzzles", SIGNALS (who / what order; truth-tellers
  and liars; a count of liars), STEPS (4 numbered), rule "contradiction ⇒ cross the case out", memory hook
  "One safe step at a time." Then `SignOff` with text "Keep reasoning!" on the last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "Who's Lying?", the four Example 3 chips with "?" tags and their speech bubbles (no
types shown, never the answer 3), one big red "CONTRADICTION" stamp graphic at an angle in a corner.

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! Ivy says Jay is a liar. Who's telling the
truth?" with the three demo chips and bubbles from frame 0 → `steps` (15–18 s): the demo run through the steps, the
assume card, the CONTRADICTION stamp and the flip to "Only Jay" (the strongest motion) → `use` (~8 s): the Example 1
ladder built in two beats (Lou is third, chip on the spoken answer) → `reveal` (written by `challenges.py`: "Save this
for your next contest!", Example 3 as the question, "The answer is in the full video!"). Last frame = frame 0's chips.
meta `short` is already written (title, description, tags). After writing `short/narration.json`, re-run
`challenges.py --tts 2026-11-24-logic-puzzles` so it fills the reveal.

## Render

`render.sh 2026-11-24-logic-puzzles <poster s>` then `render.sh 2026-11-24-logic-puzzles - short`, blocking on the
markers. Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).

## As built
Scenes: intro, signals, steps, demo, safe, ex1, ex2, try2, ex2-solve, ex2-check, ex3, try3, ex3-solve (two lanes, Both liars / Both knights), ex3-reveal, ex3-check, traps, tips, summary (files s1/s2/s3, kit, parts). All reveals keyed to words.json. Thumb: four ? chips + CONTRADICTION stamp.
After review: name chips use a person icon, not an initial (K / L and A–E clash); ex3-solve colours the top bubbles true / false per case; ex2-check also shows the four clues.
