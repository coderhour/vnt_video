# Xiaohongshu YouTube Learning video (2026-12-21-youtube-learning-xhs-zh), LOCAL DEV DB only, after
#   mix vnt.seed_mini_apps && mix vnt.seed_stock_images_from_export && mix vnt.templates.seed_platform
# The seeder inserts new platform templates as drafts; this publishes every "Youtube Learning" one so the
# Vantee Village tab shows the full catalog with covers (whether production has them all published is NOT checked). Idempotent.
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/youtube-learning-xhs.exs
import Ecto.Query
{n, _} =
  from(q in "quest_templates",
    where: "Youtube Learning" in q.categories and is_nil(q.published_at),
    update: [set: [published_at: fragment("now()")]]
  )
  |> Vnt.Repo.update_all([])
IO.puts("published #{n} Youtube Learning templates")
