# Setting up another video node

How to make a second machine (e.g. `meridian`, Linux Mint 21.3 / Ubuntu 22.04) build and render videos.
Everything runs from the repo; there is no build step besides `npm ci` in `studio/`.

## 1. System packages

```bash
sudo apt update
sudo apt install -y git ffmpeg imagemagick python3-pil fonts-noto-cjk \
  libnss3 libgbm1 libatk-bridge2.0-0 libxkbcommon0 libxcomposite1 libxdamage1 libxrandr2 libasound2 libpango-1.0-0 libcups2
```

- `ffmpeg` / `ffprobe`: loudnorm, posters, audio (`render.sh`, `tts.py`, `export_vnt.py`).
- `imagemagick` (`convert`) and Pillow: thumbnails, covers, `gen_image.py`.
- `fonts-noto-cjk`: Chinese (`-zh`) cuts.
- The `lib*` packages: Remotion's headless Chrome (it downloads Chrome itself into `.remotion/` on the first render).
- Python: the stock 3.10 works (scripts are stdlib + Pillow; checked with `compileall`).

## 2. Node 24 (via the nvm already in `~/.zshrc`)

```bash
nvm install 24 && nvm alias default 24
node -v   # v24.x (the main node runs v24.15.0)
```

## 3. Repos

Both are already cloned under `~/code/`; GitHub SSH access works. The main node has lots of **uncommitted** work,
so commit and push there first, then:

```bash
cd ~/code/vnt_video && git pull
cd ~/code/vnt && git pull          # quiz banks: priv/quiz_banks/, export target for tools/export_vnt.py
cd ~/code/vnt_video/studio && npm ci
```

## 4. Files git doesn't carry (copy from the main node)

Run these **on the main node**:

```bash
cd ~/code/vnt_video
# Shared voice clips ("Hi, I'm Vantee.", app re-voice clips): *.wav is gitignored but every video needs them
rsync -avm --include='*/' --include='*.wav' --exclude='*' studio/public/brand/ brad@meridian:code/vnt_video/studio/public/brand/

# Only if you publish from meridian (tokens are gitignored)
rsync -av .youtube-token.json .youtube-token-science.json .facebook-token.json .tiktok-token.json brad@meridian:code/vnt_video/
```

Optional, only to re-render or edit **existing** videos on meridian: their TTS audio (~15 GB of wav) and rendered
mp4s (~11 GB) are also gitignored. A new video generates its own audio, so skip this for new work.

```bash
rsync -avm --include='*/' --include='*.wav' --exclude='*' studio/public/ brad@meridian:code/vnt_video/studio/public/
rsync -avm --include='*/' --include='*.mp4' --exclude='*' videos/ brad@meridian:code/vnt_video/videos/   # site playback
```

Voices come from the Ming server on the main node (`http://192.168.0.81:8100`): `curl http://192.168.0.81:8100/health` must answer (`MING_TTS_URL` overrides the address).

## 5. API keys (`~/.zshrc` on meridian)

Copy the values from the main node's `~/.zshrc`:

```bash
export GOOGLE_API_KEY=…          # required: voice check + Gemini voices (tts.py) and images (gen_image.py)
# only for publishing:
export YOUTUBE_CLIENT_ID=…  YOUTUBE_CLIENT_SECRET=…
export FB_APP_ID=…  FB_APP_SECRET=…
export TIKTOK_CLIENT_KEY=…  TIKTOK_CLIENT_SECRET=…
```

Suggestion: publish from one node only, so `meta.json` `posts` / scheduled slots don't diverge between machines.

## 6. Claude Code (runs the skills in `.claude/skills/`)

```bash
npm install -g @anthropic-ai/claude-code
claude   # log in once
```

Optional: install `rtk` too if you want the same token-saving hook as the main node (`~/.claude/` settings are per machine).

## 7. Check it works

```bash
cd ~/code/vnt_video
python3 .claude/skills/math-explainer/scripts/test_tts.py
(cd tools && python3 test_serve.py && python3 test_export_vnt.py)
# bundles the project and lists compositions (also downloads Remotion's Chrome the first time):
(cd studio && npx remotion compositions src/index.ts | tail -5)
./start.sh            # preview site on http://meridian:8000
```

## Main node + helper node

The main node (this machine) owns publishing, `export_vnt.py` to vnt, and the final say on shared files. The helper
(meridian) only builds and renders videos. Videos move back in two parts:

| What | How |
| --- | --- |
| Source, `meta.json`, `script.md`, `timeline.json`, `poster.jpg`, narration/cover json | git (helper pushes, main pulls) |
| Audio `*.wav` (`studio/public/<slug>/`) and `*.mp4` (`videos/<slug>/`) | gitignored: rsync from the helper |

Main needs the wavs, not just the mp4: the site's Player, `export_vnt.py` (mp3s for the app) and any re-render use them.

**On the helper**, when a video is done (rendered, `render.done`):

```bash
git add videos/<slug> studio/src/videos/<slug> studio/public/<slug>
git commit -m "Add <slug>" && git pull --rebase && git push
```

**On the main node**, to collect everything the helper finished:

```bash
tools/pull_node.sh            # git pull --rebase, then rsync *.wav and *.mp4 from brad@meridian (or pass another host)
```

Then check it on the site (`./start.sh`), publish and export from main as usual.

Rules that keep the two from colliding:

- **Don't let both nodes pick the same question.** `pick_question.py` only skips questions whose video is in the local
  `videos/`, so in-progress work on the other node is invisible. Give the helper its own list (a contest, topic or
  explicit question ids), or commit and push the new `videos/<slug>/meta.json` as soon as the folder exists.
- **Helper never publishes or exports** (no tokens copied there; skip step 4's token line and the publishing keys in step 5).
  Publishing writes `posts` into `meta.json`; if both did it, the scheduled slots would clash.
- Videos are registered automatically (`studio/src/Root.tsx` scans `studio/src/videos/`), so per-video work rarely
  conflicts in git. Shared files that can (skill files, `videos/playlists.json`, `lib/`): change them on main, and pull
  on the helper before each new video.
- Renders are queued per machine (`/tmp/vnt-render-locks`), so each node has its own render slot.
- Fixing a helper-made video on main later: rsync its wavs first (above). Without them `tts.py` would re-voice the lines, with new takes and timings.
