# Short #14 "Homework Isn't Fun Time", extra state for the `homework` demo family only (after seed.exs ... homework):
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/homework-isnt-fun-time.exs TOKENS.json [reset|status]
# Always: turns the Vantee Browser flag on for this family (browsing items + Allowed websites; ships OFF).
# reset: a fresh day for a re-shoot. Archives Leo's screen items of today (their runs become test runs, so they leave
#        the budget), ends a running sitting, removes the parent-added "ixl.com" row, clears the planner intro's "seen" flag.
# status: fun seconds today, running sitting, today's screen items.
require Ash.Query
alias Vnt.MiniApps.MiniAppExecution

[tokens | rest] = System.argv()
t = tokens |> File.read!() |> Jason.decode!()
kid_id = t["kid_id"]
"leo.homework@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, kid_id, authorize?: false).email)

Vnt.FeatureFlags.enable!(t["family_id"], Vnt.FeatureFlags.Flags.vantee_browser())

{tz, date} = Vnt.Screen.Accounting.day(kid_id, [])
{:ok, tasks} = Vnt.Quests.DueChallenges.for_date(kid_id, date, time_zone: tz, today: date, authorize?: false)
items = tasks |> Enum.filter(&(Vnt.Screen.Item.kind(&1) in [:fun, :learning]))

case List.first(rest) do
  "reset" ->
    now = DateTime.utc_now()
    for task <- Ash.load!(items, [:quest], authorize?: false) do
      MiniAppExecution
      |> Ash.Query.filter(user_id == ^kid_id and task_id == ^task.id)
      |> Ash.read!(authorize?: false)
      |> Enum.each(&Ash.Seed.update!(&1, %{test_mode: true, status: :completed}))
      Ash.Seed.update!(task.quest, %{status: :archived, archived_at: now})
    end

    Vnt.Screen.SiteEntry
    |> Ash.Query.filter(group_id == ^t["family_id"] and host == "ixl.com")
    |> Ash.read!(authorize?: false)
    |> Enum.each(&Ash.destroy!(&1, authorize?: false))

    kid = Ash.get!(Vnt.Accounts.User, kid_id, authorize?: false)
    Ash.Seed.update!(kid, %{alert_preferences: Map.delete(kid.alert_preferences || %{}, "screen_planner_intro_seen")})
    IO.puts("reset: #{length(items)} screen item(s) archived")

  _ ->
    running =
      MiniAppExecution
      |> Ash.Query.filter(user_id == ^kid_id and status == :running)
      |> Ash.read!(authorize?: false)
    IO.inspect(%{fun_seconds_today: Vnt.Screen.Accounting.fun_seconds_today(kid_id),
      running: Enum.map(running, &{&1.id, &1.screen_kind, &1.config}),
      items: Enum.map(items, &{&1.id, &1.title, Vnt.Screen.Item.kind(&1), &1.app_config})}, limit: :infinity)
end
