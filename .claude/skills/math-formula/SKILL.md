---
name: math-formula
description: Make a 16:9 English "Core Formula" video for the AMC 8 Core Formulas / AMC 10 Core Formulas series, in which Vantee teaches ONE formula — what it says, why it's true (a kid-friendly proof), worked examples from basic to AMC-hard, the traps, and a summary card — with animated diagrams, Gemini TTS narration and Remotion. Use when the user asks for a formula video, a core-formula video, or the next video in the formula series.
---

# Core Formula video

One video = one formula, taught so a 10–14 year old can **state it, see why it's true, and spot when to use it**
on an AMC 8 / AMC 10 question. Same tutor (Vantee), same studio, same branding and same pipeline as
`math-explainer`. **Read `.claude/skills/math-explainer/SKILL.md` first.** This skill only lists what differs; everything
not mentioned here (ground rules, model routing, voice + voice checks, storyboard rules, build, layout traps,
render, packaging details, independent review) applies unchanged.

The series list, with status, is `formulas.md` in this folder. Take the next `todo` row of the requested contest
unless the user names a formula. When a video is made, set its row to its slug.

## What differs from math-explainer

- **No single bank question.** `meta.json` has no `question_id`. It has `"contest": "AMC 8"|"AMC 10"` (playlist,
  default tags and site folder come from it) and `"formula": "<formulas.md id>"`, e.g. `"amc8-pythagorean"`.
- **Examples come from the bank when possible.** Find questions that use the formula:
  `python3 .claude/skills/math-explainer/scripts/pick_question.py --contest amc8 --grep 'pythagor' --min-difficulty 1 --limit 30`.
  Pick a ladder: one difficulty 1–2 (direct use), one 3, one 4–5 (the formula hidden, or combined with another
  idea). Bank questions were checked by an LLM, not a human: solve and verify each one (math-explainer step 2).
  You may simplify numbers or write your own example instead. Record each example's source in `verify.py`.
  Never present an example as a real AMC problem (no year or problem number).
- **Length: about 7–9 minutes, ≤ 85 lines.** Formula lines run long: the first video averaged ≈ 6 s/line
  (96 lines = 10:39), so budget 6 s, not math-explainer's 4.5. The proof is what makes this series different.
  Don't cut it to save time; cut repeats (names → formula → check say the same thing three times) and example chatter.
  Holds 0.5 s except after the proof, the reveals and the pause cards.
- **Lessons from the first video** (Pythagorean, reviewer findings):
  - Example 1 needs no answer choices. If an example has choices, explain every wrong one in that example, not
    minutes later in Traps, and check each "doesn't come from any step" claim: in the fold, 3 was EC, a real length.
  - Every algebra step on screen: expanding (8 − x)² gets its own row for AMC 8 kids. Run each derivation forwards
    (100 − 64 = 36), never from a number that appears out of nowhere (64 + 36 = 100).
  - A proof claim needs its reason in the narration ("the two small angles make ninety": because the angles add to 180 and one is 90).
  - Proof pieces: each piece its own outline and its own tint while it moves; ~35 frames per slide, one at a time.
  - A figure must show the shape as stated before any change (the fold rectangle was drawn as a trapezoid).
  - Variable colours are fixed for the whole video, in figure AND equations; don't reuse a/b/c colours for unrelated things.

## Lesson structure → `narration.json`

**Bold** = starts a YouTube chapter (each ≥ 10 s, ≥ 3 chapters, the first at 0:00).

1. **The formula** (intro, ≤ 2 lines, ≤ 8 s): the hook, with a visual on screen from frame 0. Pick one:
   - **a problem it kills**: show a question that looks hard, then "One formula makes this a ten-second problem.";
   - **surprise**: a true, checkable fact ("Every right triangle hides three squares, and two of them add up to the third.");
   - **trap-first**: the common misuse ("Three, four, five... so the hypotenuse of 5 and 12 is 13. But is 5, 12, 7 fine too?").
   Then (same chapter) the shared name line, exactly `"Hi, I'm Vantee."` as its own line (math-explainer: no other line
   says the name), and why it's worth knowing: where it shows up on the contest,
   in kid words. No invented statistics ("on every test", "most kids"); "it shows up again and again" is fine.
2. **What it says**: the formula on screen, big (≥ 72 px), built term by term. Name every letter on the figure, colour-matched
   (each variable keeps one colour for the whole video). State **when it applies** (the conditions: "right triangle only",
   "the c is the longest side", "n must be a positive integer"). Then one tiny number check ("three squared plus four squared
   is nine plus sixteen, twenty-five, and five squared is twenty-five").
3. **Why it's true**: one proof, visual first, in steps a kid can follow. Prefer a picture you can animate (rearranging
   pieces, counting a grid two ways, pairing terms). An algebra proof is fine if each row is on screen. Optional second
   proof only if it's short and genuinely different. End the proof with a line that ties it back: "So the formula isn't
   magic. It's just area counted two ways."
4. **Example 1 (basic)**: direct use. Model the habit: "Which formula? What's a, b, c here? Plug in."
5. **Example 2 (AMC-style)**: pause card first (`kind: "pause"`, `hold: 5`, `<Countdown seconds={5}>`):
   "Pause the video and try it. Comment your answer!" Then the solution, naming the moment the formula appears.
6. **Example 3 (challenge)**: the formula hidden, run backwards, or combined with another idea. Pause card again.
   This is the payoff, so give it the strong motion beat on the answer reveal.
7. **Traps**: 2–4 ways kids misuse it (wrong condition, wrong side, a sign slip, off-by-one). Show each wrong move
   in red with why it fails. Worded as "if you…, you'd get…", never as a statistic.
8. **Pro tips** (optional, short): shortcuts and related facts that save time on the contest (e.g. Pythagorean
   triples and their multiples; the formula's cousin). Only exactly-true rules.
9. **Summary**: the formula card again (formula + when to use + one memory hook), the 3 examples as one-line
   reminders, then the sign-off (`SignOff`, vary the text across videos). The summary card is the screenshot frame:
   keep it clean and readable on its own.

10. **Last video's challenge + Your challenge** (added by `scripts/challenges.py`, never written by hand): every video
   gets a homework question (text-only multiple choice on this formula, a card from `lib/Challenge.tsx`), answered
   near the end of the NEXT video in its contest's chain, just before that video's own challenge. Both go just BEFORE
   the summary, so the summary's sign-off stays the last screen (after it, the video looks over). The chain order is the
   row order of `formulas.md`, AMC 8 and AMC 10 separately (`challenges.py --order`), and it is also the publish order:
   publish video N+1 only after N. The last video of a chain says the answer comes in the pinned comment.
   Data: `challenges.json` (one entry per slug: question, choices, answer, say, explain + steps for the next video,
   and `short` = this video's Example 3); every entry needs a `v_<slug>` check in `challenges_verify.py`.
   For a new video: add its row's slug to `formulas.md`, write its entry, run `python3 challenges_verify.py`, then
   `python3 scripts/challenges.py --tts <slug> <next slug if it exists>` (writes the scenes, short reveal, pinned
   comment, `short.challenge` = series number and the description chapters; the next video needs a re-render).

Script rules from math-explainer step 3 all apply (spoken form, every said number on screen, exactly-true rules,
explain every wrong choice of a multiple-choice example, direction words match the screen).

## Packaging

- **Title** (≤ 70 chars, hook first): `<the short's trap/question> | <Contest> <Formula name> Formula`,
  e.g. `Up 20%, Then Down 20%: Back to Start? | AMC 8 Percent Formula`. Not "Core Formula: … — Proof + 3 Problems":
  102 identical-looking titles read as a catalogue, and "Core Formula" is our label, not a search term.
  The hook follows math-explainer's **Title** rule: one of its 8 patterns, rotated in challenge order, never "Not <trap>!".
- **Description** line 1: the hook question; line 2: `Free <Contest> skill check: https://vantee.ai/math-coach`; a blank line;
  then `<Contest> core formula: <formula name>, with a visual proof and AMC-style practice problems (basic to hard).`
  Then 2–3 kid-friendly lines, the chapter list from `tts.py`, then the same footer as the guide videos:
  `Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.` and the SFX credit.
- **`tags`**: `["<Contest>", "<Contest> formulas", "<formula name>", "math competition", "Vantee", "math for kids"]`.
- **`pinned_comment`**: the end challenge (written by `challenges.py`). After the next video is up, edit it by hand to add
  "Answer: <letter>, solved in <next video link>" (the last video of a chain: post the `explain` lines as the answer).
- **Thumbnail** (`Thumb` on `ThumbFrame`): chip `"<Contest> Formula"`, a 2–5 word hook ("Why a²+b²=c²?",
  "The Only Triangle Rule"), and the proof's figure, big. The formula itself may appear (it's not an answer);
  never an example's answer.
- Shorts (`math-short`) work the same; the short teases the proof or Example 2.

## Builder brief

Same routing as math-explainer: the main session (Opus) researches, solves, verifies and writes `narration.json` +
`verify.py` + `brief.md`; ONE Sonnet builder does voice → scenes → render; an Opus reviewer checks. In the brief,
spell out the proof animation step by step (which piece moves where, on which line) and every figure's coordinates:
the proof is the hardest visual and the one the builder must not improvise.

## Short (every formula video gets one)

Follow `.claude/skills/math-short/SKILL.md` (frame, header, voice, safe zone, parallel-build rules, render, loop match)
with these differences. Reference: `studio/src/videos/2026-11-11-pythagorean-theorem/short/` once it exists.
- **No "Challenge #N" chip**: chip **"AMC 8 · Core Formula"** (AMC 10 likewise). `short.challenge` = the video's number
  in its chain (set by `challenges.py`; orders the site and the "<Contest> Core Formulas Shorts" playlist, `youtube.py series()`).
- **Scenes** (30–40 s): `hook` (~3 s, the formula as a question, e.g. "AMC eight formula! Why is a squared plus b squared
  equal to c squared?", formula big on screen from frame 0) → `proof` (15–18 s, the long video's proof animation re-laid
  out big, the strongest motion; something changes every 2–3 s) → `use` (~8 s, ONE quick use from Example 1 or 2, answer
  chip on the spoken answer word with riser + chime) → `reveal` (~12 s: its lines + data are written by `challenges.py`: "Save this for the AMC eight!", Example 3 of the
  full video as a question, "The answer is in the full video!"; `lib/Short.tsx` overlays the question card from line 1,
  fading out before the end, so build the scene itself as before: `<CtaPill start={at(scene, 0)} />` over frame 0's figure).
  Last frame = frame 0's figure, same place (clean loop). Unlike math-short, this end question is NOT answered in the short:
  it sends viewers to the full video (Related video link), which solves it as Example 3.
- **Meta** `"short": {"title": "<formula hook, ≤ 60 chars> #Shorts", "description": "<1–2 lines>\n\nFull lesson with the
  proof and 3 practice problems: {full_video_url}\n\n#math #amc8 #mathformula", "tags": ["AMC 8", "Math Formula", "MathTok",
  "Math Tips"], "posts": []}`. Title example: "Why a²+b²=c²? The 20-second proof #Shorts". No answer to Example 2/3 in it (the short asks Example 3 and leaves the answer to the full video).
