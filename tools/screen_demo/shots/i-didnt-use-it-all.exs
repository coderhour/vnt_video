# Short #13 "I Didn't Use It All": real state for the `refund` demo family only (run seed.exs ... refund first).
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/i-didnt-use-it-all.exs TOKENS.json PHASE
# PHASE:
#   fix    - remove the family's learning YouTube source (today's vnt planner crashes on one: PlanItems.learning_sources/1
#            hands VideoSources.title/1 a map). The short shows no learning source.
#   (the start, the charge and the ~8 min of watching happen in the real UI: i-didnt-use-it-all.mjs PHASE=start)
#   refund - GemCharge.refund/1 with the real clock, only if the Oban job (item end + 2 min) has not run; prints the result.
#   status - balance, fun used today, the item's GemSpend.
# No timestamps are faked: every step runs at the real time.
require Ash.Query
alias Vnt.Accounts.{GroupMembership, User}
alias Vnt.Screen.{Accounting, GemCharge, Item, VideoSource}

[tokens, phase | _] = System.argv()
t = tokens |> File.read!() |> Jason.decode!()
kid = Ash.get!(User, t["kid_id"], authorize?: false)
family_id = t["family_id"]


# The kid's fun YouTube plan item for today (the one planned in the real planner).
item = fn ->
  {tz, date} = Accounting.day(kid.id, [])
  {:ok, tasks} = Vnt.Quests.DueChallenges.for_date(kid.id, date, time_zone: tz, today: date, authorize?: false)
  tasks |> Enum.filter(&(Item.kind(&1) == :fun and not Item.app_time?(&1))) |> List.last()
end

case phase do
  "fix" ->
    VideoSource |> Ash.Query.filter(group_id == ^family_id and kind == :learning) |> Ash.read!(authorize?: false)
    |> Enum.each(fn s -> Ash.destroy!(s, authorize?: false); IO.puts("removed learning source #{s.title}") end)

  "refund" ->
    IO.inspect(GemCharge.refund(GemCharge.spend_for(item.().id)), label: "refund")

  "status" ->
    task = item.()
    m = GroupMembership |> Ash.Query.filter(group_id == ^family_id and user_id == ^kid.id) |> Ash.read_one!(authorize?: false)
    IO.inspect(%{balance: m.gems_balance, fun_seconds_today: Accounting.fun_seconds_today(kid.id),
      task: task && {task.id, task.app_config}, spend: task && GemCharge.spend_for(task.id),
      refund_due: (s = task && GemCharge.spend_for(task.id)) && GemCharge.refund_due_at(Ash.load!(s, :task, authorize?: false), kid.id)})
end
