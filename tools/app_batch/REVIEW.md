# Review-and-fix brief: a fresh check of ONE app-only explainer, then apply the fixes yourself
**Never run pkill/killall or kill by pattern. Everything in the FOREGROUND with a Bash timeout (600000). Never commit, upload, render an mp4, run export_vnt or a full-project tsc.
Never spawn other agents.**

You did not make this video; judge it fresh. `python3 tools/app_batch/batch.py show <slug>` prints its question and parent. Shared scenes and wording are WANTED (app-only), so never flag
those. The danger is **leftovers**: a parent number, choice letter, trap story, label, name or figure that isn't true for this question. `BUILD.md` is the checklist; also read SKILL.md
§§ 3, 4b, 5, 6, 8 in `.claude/skills/math-explainer/`. A video whose `review.md` already has `## Fixed` is done: report that and stop. No Composition.tsx, or a scene that throws = the
builder was cut off: finish the build by `BUILD.md` first.

1. **Maths:** the script was already solved blind and checked (`script-review.md`). Run `verify.py`, then check what the SCENES show against the question and narration: every number,
   label, chip letter, equation and figure, and that lines, folds and arrows do what the voice says.
2. **Stills:** `tools/app_batch/st.sh <slug> --out <temp folder>/review --lines --sheets`, the same with `--at 0.5`, and `--comp <slug>-thumb --scale 1 --frames 0`. Read EVERY sheet.
3. **Leaks:** the answer or variant answer visible before it is spoken; hook, title or thumb leaking; a measurable figure before the pause.
   The thumb must also fit the question: no "?" on a value the question gives, no clock time or number the question rules out.
   **Timing:** numbers appear with their word, results stay ≥ 2 s, card + choices by frame 240, intro ≤ 8 s, total ≤ 7:00.
4. **Visual:** overlaps, clipping, text < 48 px, captions over 2 lines, content below y ≈ 860, empty scenes.
5. **Kid test:** unexplained jumps, counts without a "where from".

Write `studio/src/videos/<slug>/review.md`: a numbered list, each MUST or NICE: where, what, fix. Then **apply** every MUST and each cheap NICE. Avoid narration changes that aren't needed;
after one: delete `studio/out/app_batch/voice/<slug>.ok`, run `batch.py voice <slug>`, re-check every line index and phrase cue, re-copy the chapter lines into meta.json.
After the LAST change re-render the stills and Read every sheet you touched. Then append `## Fixed`, one line per item: it marks the video finished, so write it only when that is true, and run
`python3 tools/app_batch/batch.py check <slug>` until it says OK. A wrong bank answer: write `BANK_BUG.md` and report it first.

Report (≤ 6 lines): slug, n MUST + m NICE found, the worst 2–3, what was fixed / left, final duration.
