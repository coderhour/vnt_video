# Build brief: ONE app-only explainer whose script is already written and checked
**Never run pkill/killall or kill by pattern. Run everything in the FOREGROUND with a Bash timeout (600000); never end your turn while a job of
yours runs. Never commit, upload, render an mp4, run export_vnt or a full-project tsc. Never spawn other agents.**

Your prompt gives the slug. `python3 tools/app_batch/batch.py show <slug>` prints its question, parent and voice state.
Read `.claude/skills/math-explainer/SKILL.md` §§ Ground rules, 4b, 5, 6, 7 (meta part), then the video's `brief.md` (your scene plan) and `narration.json` (the contract),
then the parent's `Composition.tsx` and the files it imports. Don't change the maths or the meaning. Work only in your own slug's folders; never edit the parent, `studio/src/lib`,
`Root.tsx` or another slug. Reusing the parent's scenes and wording is wanted here.

## 1. Voice (done by a script)
`studio/out/app_batch/voice/<slug>.ok` = finished. `<slug>.bad` lists the lines still misheard (details in `<slug>.log`): reword just those (same maths, SKILL.md § 4b), then
`python3 tools/app_batch/batch.py voice <slug>` until `.ok` exists. Neither file yet: somebody else is recording it, so wait:
`timeout 590 bash -c 'until [ -e studio/out/app_batch/voice/<slug>.ok ] || [ -e studio/out/app_batch/voice/<slug>.bad ]; do sleep 5; done'` (repeat if needed).
After any later narration change: delete `<slug>.ok` and run `batch.py voice <slug>` again (it re-voices only changed lines and rewrites `words.json`).

## 2. Composition (exports `SLUG`, `Video`, `Thumb`)
- Copy the parent's `Composition.tsx` and the `.ts/.tsx` files it imports, if the parent fits; `brief.md` may name a better source. No parent (`-`), or a parent without a
  Composition: the closest video named in `brief.md`, else `2026-12-21-only-one-triangle`. Import nothing from another video's folder; delete source files you don't use.
- Go through EVERY scene: every number, label, coordinate, figure, choice chip, trap card and KaTeX string must belong to THIS question. Then grep for the parent's numbers, name and slug.
- Key every reveal to `words.json` (helper: `studio/src/videos/2026-12-21-only-one-triangle/Composition.tsx`). A phrase that isn't found must THROW, never fall back silently.
  If the helper splits hyphenated words, a cue on "six" also matches "thirty-six". No duration assertions.
- Question card AND choices visible by frame 240. The `asked` and pause cards show the question, the choices and the figure.
- No answer (number, chip, ✓, figure proportion, readout) before it is spoken; numbers appear when spoken; a spoken result stays ≥ 2 s.
- Figures before the pause are off-scale: no labelled length used as a ruler may land nearest the answer (assert it in `verify.py`).
- Text ≥ 48 px everywhere (KaTeX rows ≥ 56 px, `\\dfrac`, never `\\tfrac`); content above y ≈ 860 and inside x 40–1880; nothing overlaps; clear of the chapter pill (top-left) and the
  badge (top-right, "AMC 8-style · Level N" or "AMC 10-style · Level N", the question's contest and level). No false chained equations (`8×7=56+1=57`).
- A drawn line, fold or arrow must do what the voice says (which dots it meets, which sides the folds are on).
- Trap cards strike the wrong idea or chip, never a true equation. Clocks: minute hand green #0cc281, hour hand violet #7b61ff. Deterministic: no Date.now / Math.random.

## 3. meta.json
Replace the `CHAPTERS` line of `description` with the chapter lines `tts.py` printed (in `<slug>.log`); `Sound effects: Freesound (CC0).` stays the last line. Leave title, folder,
`posts: []` and `"mp4": "pending"` alone. Thumb: a 2–5 word hook that isn't the title's words, the figure, no answer.

## 4. Look at it
`tools/app_batch/st.sh <slug> --out <temp folder>/lines --lines --sheets` and Read EVERY sheet; then again with `--at 0.5` and another `--out`; the thumb with
`--comp <slug>-thumb --scale 1 --frames 0`; single frames with `--frames 120,480`. `--out` is an absolute path. Any FAILED = the scene throws. Fix and re-render until clean.
Only `st.sh` (it queues, so the machine isn't overloaded): never `npx remotion …`, `bundle()` or `render.sh`.
Sizes: `grep -noE "(fontSize|sz|size|font)[:=] ?\{?[0-9]+" Composition.tsx`. Update `brief.md` where the scenes ended up different.

## Report (≤ 6 lines)
slug, answer (letter + value), variant answer, duration, lines reworded, bank issues, anything not fixed.
