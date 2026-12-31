# App-only explainers in batches (no mp4)
Turns finished scripts (`narration.json`, `verify.py`, `brief.md`, written and checked) into videos for the Vantee app.
`videos.json` = the 1,173 AMC 8 scripts of 2026-12-24 and the AMC 10 repeats of 2026-12-28: question id, the older "parent" video each is adapted from.
New scripts: claim the slug with `add.py <slug> <question id> <parent or ->` (safe with many agents at once).

**Setup once per machine:** `npm install` in `studio/`; ffmpeg; numpy for `python3`; `GOOGLE_API_KEY`; the Ming voice server and the ASR server reachable (`curl http://192.168.0.81:8100/health`, `:8101/health`); the vnt repo at `/home/brad/code/vnt` (question banks); and the word aligner:
`python3 -m venv studio/out/app_batch/venv && studio/out/app_batch/venv/bin/pip install faster-whisper`
(without it word timings are only estimates; `batch.py voice` warns). Audio isn't in git, except the shared clips in `studio/public/brand/voice/` ("Hi, I'm Vantee." in English and Chinese, the app lines): a machine without the parents' clips records shared lines again.

**A batch:**
1. `git pull`, then `python3 tools/app_batch/batch.py todo --level 4 --part 1/2 --limit 20`. Two machines: give one `--part 1/2` and the other `2/2`, so no video is built twice.
2. `PAR=6 python3 tools/app_batch/batch.py voice <slugs>` in the background (about 2–2.5 minutes a video with the Ming voice, which records 4 takes per line). Builders can start meanwhile.
3. One build agent per slug (`BUILD.md`), then one fresh review-and-fix agent per slug (`REVIEW.md`). The first 100 ran 28 at a time and took about 3½ h and 42M tokens in all.
4. `python3 tools/app_batch/batch.py check <slugs>`: every line OK. It also renders each `Thumb` to `videos/<slug>/poster.jpg`, the preview image of vnt's
   `/v/<slug>` page. Look at every poster (no answer, the figure fits the question; changed a `Thumb`? run `check` again) and commit them with the batch.
5. `python3 tools/export_vnt.py /home/brad/code/vnt --only --slug A --slug B …`. **Never without `--only` for a partial batch**: a full export needs
   every video's audio on this machine and deletes vnt's folders of videos it didn't export. A `WARNING: … without poster.jpg` means step 4 was skipped: run it, then export again.
6. In vnt: `mix test test/vnt/quiz_bank/video_explainers_test.exs`. The audio upload (`mix vnt.video_explainers.upload`) is the user's step.

Videos with `"folder": "AMC 8 App Only (repeats)"` or `"AMC 10 App Only (repeats)"` repeat a published one: never put them on YouTube.
