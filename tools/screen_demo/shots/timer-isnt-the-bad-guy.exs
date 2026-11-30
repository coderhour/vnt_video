# Short #11 "The Timer Isn't the Bad Guy", extra state for the `timer` demo family only:
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/timer-isnt-the-bad-guy.exs TOKENS.json
# 1. Workaround (2026-11-23): vnt da7a6d2a8 made `PlanItems.learning_sources/1` pass a plain map to `VideoSources.title/1`
#    (FunctionClauseError), so the Home planner crashes for a family with a learning video source. This short is about
#    apps, so the family's learning playlist becomes fun. Remove this once vnt is fixed.
# 2. The "vantee_app_time" platform app (Entertainment Apps items are built on it; seed.exs seeds only the browser and
#    YouTube apps, so adding an Apps item fails with "That did not work." without it). Idempotent, code-defined entry.
# 3. Fresh day for a re-shoot: archives Leo's screen items of today (any run or app window on them leaves the budget:
#    runs become test runs, windows are cancelled) and clears the planner intro's "seen" flag, so the capture script
#    plans the 4:00 PM app window from 0/45 again and shoots the intro.
require Ash.Query

t = File.read!(hd(System.argv())) |> Jason.decode!()
kid_id = t["kid_id"]

{:ok, _} = Vnt.MiniApps.PlatformSeeder.seed_entry(Vnt.MiniApps.PlatformSeeds.VanteeAppTime.entry())

Vnt.Screen.VideoSource
|> Ash.Query.filter(group_id == ^t["family_id"] and kind == :learning)
|> Ash.read!(authorize?: false)
|> Enum.each(&Ash.Seed.update!(&1, %{kind: :fun}))

{tz, date} = Vnt.Screen.Accounting.day(kid_id, [])
{:ok, tasks} = Vnt.Quests.DueChallenges.for_date(kid_id, date, time_zone: tz, today: date, authorize?: false)
items = tasks |> Enum.filter(&(Vnt.Screen.Item.kind(&1) in [:fun, :learning])) |> Ash.load!([:quest], authorize?: false)
now = DateTime.utc_now()

for task <- items do
  Vnt.MiniApps.MiniAppExecution
  |> Ash.Query.filter(user_id == ^kid_id and task_id == ^task.id)
  |> Ash.read!(authorize?: false)
  |> Enum.each(&Ash.Seed.update!(&1, %{test_mode: true}))

  Vnt.Screen.AppWindows.cancel_for_quest(task.quest.id)
  Ash.Seed.update!(task.quest, %{status: :archived, archived_at: now})
end

kid = Ash.get!(Vnt.Accounts.User, kid_id, authorize?: false)
Ash.Seed.update!(kid, %{alert_preferences: Map.delete(kid.alert_preferences || %{}, "screen_planner_intro_seen")})

IO.puts("timer family #{t["family_id"]}: learning video sources -> fun, #{length(items)} screen item(s) archived, intro reset")
IO.inspect(Vnt.Screen.FunBudget.today(kid_id, []), label: "budget")
