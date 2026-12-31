---
name: export-vnt
description: Deliver finished explainer and Core Formula videos to the Vantee app (vnt repo) with tools/export_vnt.py — build the shared player runtime and one small player bundle per video, write explainer.json, stage the mp3 audio, then verify, commit and upload on the vnt side. Use when the user asks to export, deliver or ship videos to vnt / the Vantee app, re-export after a library bump, or fix a video vnt reports as dropped.
---

# Export videos to vnt

vnt (`/home/brad/code/vnt`) never reads this repo. It only receives files from `tools/export_vnt.py`. The contract
lives in vnt's `priv/video_explainers/README.md`.

## What one export writes

| Output | Where (in vnt) | Committed in vnt |
| --- | --- | --- |
| Shared player runtime: React, Remotion (with the `staticFile` shim), KaTeX, fonts, `mount` | `priv/static/video_explainers/_runtime/runtime.min.js` (~1.3 MB) | yes |
| One player per video: its scenes and app-cut timeline only | `priv/static/video_explainers/<slug>/player.min.js` (~55 KB) | yes |
| `explainer.json` (captions, scenes, question link or formula links) | `priv/video_explainers/<slug>/` | yes |
| Narration, SFX and poster | `tmp/video_explainers/` (gitignored), uploaded to B2 | no |

The runtime is rebuilt on every non-dry run (`build.mjs --runtime`) and each video with `build.mjs --split`. A video
bundle reads its libraries from `window.VntVideoRuntime`, which the vnt hosts (the `/v/:slug` page hook and the SDK's
`quizBank.watchVideo`) load first. Never go back to self-contained bundles for vnt: at 1.3 MB × 2,000+ videos they
filled the production disks (8.5 GB releases).

## Steps

1. **Dry run first.** It prints what would be exported, skipped (with why) and deleted:
   ```bash
   python3 tools/export_vnt.py /home/brad/code/vnt --dry-run
   ```
   Skip reasons: `no timeline/composition`, `not English`, `question … not in bank` (bank regenerated: re-point the
   video's `meta.json` `question_id` or remake the video), `… not in formula_tags.json`, `no linked questions`.
   **`WARNING: … without videos/<slug>/poster.jpg`:** those `/v/<slug>` pages would have no preview image. Make the posters
   before exporting: app-only videos with `python3 tools/app_batch/batch.py check <slugs>`, others with
   `node studio/thumbs.mjs --out DIR <slugs>`, then copy each to `videos/<slug>/poster.jpg`. Look at every one.
   `status: "fix"` videos are never in a full export; pass them with `--slug`. Core Strategy videos go out like formula videos
   (`"series": "strategy"`, links in `videos/strategy_links.json`); one without linked questions still plays on `/v/<slug>`.
2. **Export.**
   - New or changed videos only: `--slug A --slug B --only` (deletes nothing in vnt).
   - Full export (no `--only`): every qualifying video, and vnt folders of any other video are **deleted**. Check the
     dry run's `deleted:` list with the user first.
   - **After a react, react-dom, remotion, @remotion/* or katex bump in `studio/package.json`, do a full re-export.**
     Every bundle runs against the runtime built last, so `--only` would leave old bundles on a new runtime.
   - In zsh, a slug list in a variable is not split into words. For many slugs, call `export()` from Python:
     ```bash
     python3 -c "import sys; sys.path.insert(0,'tools'); import export_vnt as ex; print(ex.export('/home/brad/code/vnt', ['slug-a','slug-b'], only=True)[1])"
     ```
     A full re-export of ~2,100 videos takes about 6 minutes; run it in the background.
3. **Check sizes.** A video's `player.min.js` over ~400 KB means a library escaped the runtime. Add its import id to
   both `RUNTIME_IDS` in `studio/export/build.mjs` and `modules` in `studio/export/runtime.tsx`, then re-export:
   ```bash
   find /home/brad/code/vnt/priv/static/video_explainers -name player.min.js -size +400k
   ```
4. **Test here:** `cd tools && python3 test_export_vnt.py`.
5. **Verify in vnt** (unset `IOS_BUNDLE_ID SESSION_COOKIE_SECURE VIPS_BLOCK_UNTRUSTED` first):
   ```bash
   mix test test/vnt/quiz_bank/video_explainers_test.exs   # every delivered file registered, has its player, runtime present
   mix test test/e2e/landing/public_video_page_test.exs --include playwright   # real player mounts (run mix assets.build first)
   ```
   `VideoExplainers.dropped/0` must be empty. A dropped slug means its question text changed: re-export that video.
6. **Commit in vnt** (straight to main): `priv/static/video_explainers/` and `priv/video_explainers/` only, with a
   message such as `feat(video-explainers): <n> new explainers`. Don't push unless the user asks.
7. **Upload audio** (the vnt repo's `upload-video` skill covers this step in full) from vnt with the public-bucket key (`B2_PUBLIC_ACCESS_KEY_ID` / `B2_PUBLIC_SECRET_ACCESS_KEY`):
   `mix vnt.video_explainers.upload`. It skips objects already uploaded with the same size. Audio must be up before
   the deploy, or the new videos play silent.

## Traps

- **Changing the player API.** `makePlayer` in `studio/export/player.tsx` returns what vnt calls (`play, pause, frame,
  seek, duration, onPause, onEnded, cleanup`). Changing it means changing both vnt hosts
  (`assets/js/hooks/video_explainer_page.js`, `priv/static/mini_app.js` `loadExplainerPlayer`) in the same delivery.
- **The runtime runs Remotion in a sandboxed iframe.** In the SDK, `localStorage` throws. vnt loads both scripts under
  a storage stub with `remotion_inputProps = "{}"`. Keep module-scope library code free of anything else browser-only.
- **`staticFile()` at module scope** (e.g. `const CHIME = staticFile(...)` at the top of a Composition) runs before
  `mount` sets `assetBase`. The shim (`studio/export/remotion-shim.ts`) resolves such a path when Remotion's `Audio`, `Img`,
  `Video` or `OffthreadVideo` renders it. Anywhere else (a plain `<img>`, a CSS `url()`), call `staticFile` inside the component.
- **The local review player** (`tools/serve.py`, `site/index.html`) still uses the self-contained build
  (`build.mjs <slug> <out>`). That's fine: it is never delivered.
