# Short #6 "Can I Play Before Homework?", extra state for the `mustdo` demo family only (after seed.exs ... mustdo):
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/can-i-play-before-homework.exs TOKENS.json PHASE
# PHASE:
#   setup  - seeds the platform "Homework check-in" mini app (an on-screen app: the kid snaps the pages in Vantee) and gives
#            Leo a daily "Math homework" challenge on it, launched by Sarah through Vnt.Quests.ScratchLaunch (the real
#            from-scratch path) with priority :must_do (what the parent's "Must do" chip sets). Idempotent.
#            Leaves the must-dos-first toggle as it is: the parent turns it on in the real UI (the capture script).
#   done   - Leo finishes it: Quests.complete_task as his membership (the same call a finished on-screen run makes).
#   reset  - fresh take: must-dos-first off, today's completions of the challenge removed, planner intro "seen" cleared,
#            today's screen items archived.
#   status - toggle, Gate.fun_allowed?, the challenge and whether it is done today.
require Ash.Query
alias Vnt.Accounts.GroupMembership
alias Vnt.Quests

[tokens, phase | _] = System.argv()
t = tokens |> File.read!() |> Jason.decode!()
kid_id = t["kid_id"]
family_id = t["family_id"]
"leo.mustdo@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, kid_id, authorize?: false).email)
kid = Ash.get!(Vnt.Accounts.User, kid_id, authorize?: false)

m = fn uid -> GroupMembership |> Ash.Query.filter(group_id == ^family_id and user_id == ^uid) |> Ash.read_one!(authorize?: false) end
parent_m = m.(t["parent_id"])
kid_m = m.(kid_id)
title = "Math homework"

quest = fn ->
  Quests.Quest |> Ash.Query.filter(group_id == ^family_id and title == ^title and status == :active)
  |> Ash.read_one!(authorize?: false)
end

task = fn -> q = quest.(); q && (Quests.Task |> Ash.Query.filter(quest_id == ^q.id) |> Ash.read_one!(authorize?: false)) end
{tz, date} = Vnt.Screen.Accounting.day(kid_id, [])

done_today = fn tk ->
  Quests.TaskHistory |> Ash.Query.filter(task_id == ^tk.id and user_id == ^kid_id) |> Ash.read!(authorize?: false)
  |> Enum.filter(&(&1.completed_at && DateTime.to_date(DateTime.shift_zone!(&1.completed_at, tz)) == date))
end

policy = fn -> Vnt.Screen.get_policy_for_group!(family_id, authorize?: false) end

case phase do
  "setup" ->
    {:ok, _} = Vnt.MiniApps.PlatformSeeder.seed_entry(Vnt.MiniApps.PlatformSeeds.HomeworkCheckIn.entry())
    app = Vnt.MiniApps.MiniApp |> Ash.Query.filter(platform_seed_key == "homework_check_in_mini_app") |> Ash.read_one!(authorize?: false)

    # A failed earlier launch can leave a quest with no task: archive it so the launch below runs again.
    if (q = quest.()) && !task.(), do: Ash.Seed.update!(q, %{status: :archived, archived_at: DateTime.utc_now()})

    if quest.() do
      IO.puts("challenge already there")
    else
      {:ok, %{quest: q, task: tk}} =
        Quests.ScratchLaunch.launch(%{
          quest: %{title: title, group_id: family_id, status: :active, priority: :must_do, categories: ["Learning & Practice"],
            duration_value: 30, duration_unit: :days},
          task: %{title: title, repeat_type: :daily, mini_app_id: app.id, mini_app_version_id: app.current_version_id, app_config: %{}},
          membership_ids: [kid_m.id],
          actor: parent_m,
          mini_app: app,
          time_zone: tz
        })

      IO.puts("created #{q.id} priority=#{q.priority} task #{tk.id}")
    end

  "done" ->
    tk = task.()
    {:ok, _} = Quests.complete_task(tk, %{}, actor: kid_m)
    IO.puts("completed #{tk.id}")

  "reset" ->
    {:ok, _} = Vnt.Screen.update_policy(policy.(), %{must_dos_first: false}, authorize?: false)
    if tk = task.(), do: Enum.each(done_today.(tk), &Ash.destroy!(&1, authorize?: false))
    {:ok, tasks} = Quests.DueChallenges.for_date(kid_id, date, time_zone: tz, today: date, authorize?: false)
    now = DateTime.utc_now()

    for item <- tasks |> Enum.filter(&(Vnt.Screen.Item.kind(&1) in [:fun, :learning])) |> Ash.load!([:quest], authorize?: false) do
      Vnt.MiniApps.MiniAppExecution |> Ash.Query.filter(user_id == ^kid_id and task_id == ^item.id)
      |> Ash.read!(authorize?: false) |> Enum.each(&Ash.Seed.update!(&1, %{test_mode: true, status: :completed}))
      Ash.Seed.update!(item.quest, %{status: :archived, archived_at: now})
    end

    Ash.Seed.update!(kid, %{alert_preferences: Map.delete(kid.alert_preferences || %{}, "screen_planner_intro_seen")})
    IO.puts("reset")

  _ ->
    tk = task.()
    IO.inspect(%{must_dos_first: policy.().must_dos_first, gate: Vnt.Screen.Gate.fun_allowed?(kid_id),
      quest: quest.() && {quest.().id, quest.().priority}, task: tk && {tk.id, tk.mini_app_id},
      done_today: tk && length(done_today.(tk))})
end
