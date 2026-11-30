# Product intro, Chinese 9:16 cut (2026-11-27)

Copy of ../2026-11-23-vantee-product-intro (claims, sources, open issues: its asset-audit.md) with Mandarin VO and translated on-screen text.
- **App screens stay English.** zh-Hans coverage of the captured screens (vnt `priv/gettext/zh-Hans`, 2026-11-27): `screen_live/index.ex` 3/35
  strings, `screen_planner.ex` 12/44, so a zh recapture would show mixed UI. Once those are translated: seed a separate demo family with
  `language: "zh-Hans"` and a Chinese challenge title, rerun `tools/screen_demo/shots/product-intro.mjs` (its selectors use English text
  and labels: switch them to data-roles / option values), drop the PNGs into `public/<this slug>/img/` and point `src()` at it.
- Terms follow vnt `GLOSSARY.md` (challenge 挑战, gem 宝石). VO `--check` clean after re-rolling 4 lines (fillers 呃/啊, 计划 heard as 接话).
- Render: `npx remotion render src/index.ts 2026-11-23-vantee-product-intro-zh-portrait … --props='{"cn":true}'` + render.sh's loudnorm line.
  CN mode: logo without ".ai", no domain anywhere. Post by hand; tick the platform's "AI-generated content" declaration (AI voice).
