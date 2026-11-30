# Short #12 "I Planned It Myself", extra state for the "planned" family only (after seed.exs):
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/i-planned-it-myself.exs TOKENS.json
# Removes the family's learning YouTube source: on 2026-11-23 vnt's planner crashed on open for any kid with one
# (PlanItems.learning_sources/1 passes a plain map to VideoSources.title/1). The short only plans fun YouTube, so nothing shown changes.
# Also prints whether the kid has already seen the one-time planner intro.
require Ash.Query
t = File.read!(hd(System.argv())) |> Jason.decode!()
"leo.planned@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, t["kid_id"], authorize?: false).email)

Vnt.Screen.VideoSource
|> Ash.Query.filter(group_id == ^t["family_id"] and kind == :learning)
|> Ash.read!(authorize?: false)
|> Enum.each(fn s -> :ok = Ash.destroy!(s, authorize?: false); IO.puts("removed learning source #{s.title}") end)

kid = Ash.get!(Vnt.Accounts.User, t["kid_id"], authorize?: false)
IO.puts("intro seen: #{inspect((kid.alert_preferences || %{})["screen_planner_intro_seen"])}")
