# Short #5 "What Did They Do Today?": today's usage for the `report` demo family only (run seed.exs ... report first).
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/what-did-they-do-today.exs TOKENS.json
# Leo's day so far, recorded the way vnt records it (as the e2e fixtures do, test/support/screen_fun_fixtures.ex):
# finished sittings = MiniAppExecution + server-stamped MiniAppExecutionSegment on the real platform apps (YouTube Library,
# Vantee Browser) and site time through Vnt.Screen.Visits.record/4 (host + seconds only). No App time window: the full
# report (Vnt.Screen.Report) does not count AppWindows, so one would make the pie and the report disagree.
# All sittings lie earlier in Leo's local today (America/Los_Angeles). Each sitting hangs on its own task of an archived
# "Report demo" quest, so nothing shows up on Leo's Home. Turns the Vantee Browser flag on for this family.
# Idempotent: skips when the demo quest already exists; prints today's pie numbers.
require Ash.Query
alias Vnt.Accounts.GroupMembership
alias Vnt.MiniApps.{MiniApp, MiniAppExecution, MiniAppExecutionSegment, MiniAppVersion}
alias Vnt.Screen

t = File.read!(hd(System.argv())) |> Jason.decode!()
kid_id = t["kid_id"]
family_id = t["family_id"]
tz = "America/Los_Angeles"

Vnt.FeatureFlags.enable!(family_id, Vnt.FeatureFlags.Flags.vantee_browser())

kid_families = GroupMembership |> Ash.Query.filter(user_id == ^kid_id and group.type == :family) |> Ash.read!(authorize?: false)
1 = length(kid_families)
"leo.report@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, kid_id, authorize?: false).email)

parent_m = GroupMembership |> Ash.Query.filter(group_id == ^family_id and user_id == ^t["parent_id"]) |> Ash.read_one!(authorize?: false)

if !(Screen.SiteEntry |> Ash.Query.filter(group_id == ^family_id and host == "kids.nationalgeographic.com") |> Ash.read_one!(authorize?: false)) do
  {:ok, _} = Screen.create_site_entry(%{group_id: family_id, host: "kids.nationalgeographic.com", label: "Nat Geo Kids", kind: :learning}, actor: parent_m)
end

title = "Report demo"
existing = Vnt.Quests.Quest |> Ash.Query.filter(group_id == ^family_id and title == ^title) |> Ash.read!(authorize?: false)

if existing == [] do
  app = fn key -> MiniApp |> Ash.Query.filter(platform_seed_key == ^key) |> Ash.read_one!(authorize?: false) end
  version = fn a ->
    MiniAppVersion |> Ash.Query.filter(mini_app_id == ^a.id and content_review_status == :approved)
    |> Ash.Query.sort(inserted_at: :desc) |> Ash.Query.limit(1) |> Ash.read_one!(authorize?: false)
  end

  {:ok, quest} = Vnt.Quests.create_quest(%{categories: ["Learning & Practice"], title: title, description: "Screen report demo",
    status: :active, group_id: family_id, min_goal_per_week: 1, duration_value: 1, duration_unit: :weeks}, actor: parent_m, authorize?: false)

  task = fn a, name ->
    now = DateTime.utc_now()
    {:ok, task} = Vnt.Quests.create_task(%{quest_id: quest.id, title: name, description: name, mini_app_id: a.id,
      mini_app_version_id: version.(a).id, app_config: %{}, starts_at: now, ends_at: DateTime.add(now, 1, :day), status: :pending},
      actor: parent_m, authorize?: false)
    task
  end

  today = Vnt.Utils.DateUtils.today_in_time_zone(tz)
  at = fn h, m -> DateTime.new!(today, Time.new!(h, m, 0), tz) |> DateTime.shift_zone!("Etc/UTC") end

  # One finished sitting: execution + one server-stamped segment, then its site visits.
  sitting = fn a, kind, {h, m}, minutes, visits ->
    from = at.(h, m)
    to = DateTime.add(from, minutes * 60)
    tk = task.(a, "#{a.name} #{kind}")
    e = Ash.Seed.seed!(MiniAppExecution, %{user_id: kid_id, mini_app_id: a.id, mini_app_version_id: version.(a).id, task_id: tk.id,
      status: :completed, screen_kind: kind, config: %{"minutes" => minutes}, result: %{}, started_at: from, completed_at: to})
    Ash.Seed.seed!(MiniAppExecutionSegment, %{execution_id: e.id, user_id: kid_id, mini_app_id: a.id, started_at: from, ended_at: to})
    for {host, min} <- visits, do: {:ok, _} = Screen.Visits.record(e.id, kid_id, host, min * 60)
  end

  yt = app.("youtube_library_mini_app")
  br = app.("vantee_browser")
  sitting.(yt, :fun, {7, 20}, 15, [])
  sitting.(br, :learning, {8, 0}, 28, [{"khanacademy.org", 20}, {"kids.nationalgeographic.com", 8}])
  sitting.(br, :fun, {12, 10}, 10, [{"coolmathgames.com", 10}])

  Ash.Seed.update!(quest, %{status: :archived, archived_at: DateTime.utc_now()})
  IO.puts("report family #{family_id}: today's sittings recorded")
else
  IO.puts("report family #{family_id}: already recorded")
end

IO.inspect(Screen.TodayUsage.for_kid(kid_id), label: "today (seconds)")
