# Homepage product video (2026-11-23-vantee-product-intro), extra state for the `product` demo family only (after seed.exs ... product):
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/product-intro.exs TOKENS.json
# Adds Leo's daily "Read for 10 minutes" check-in challenge (created by Sarah), once. Prints Leo's gem balance.
require Ash.Query
alias Vnt.Quests.{Quest, Task, TaskAssignment}
alias Vnt.Accounts.GroupMembership

[tokens | _] = System.argv()
t = tokens |> File.read!() |> Jason.decode!()
"leo.product@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, t["kid_id"], authorize?: false).email)
kid_m = GroupMembership |> Ash.Query.filter(group_id == ^t["family_id"] and user_id == ^t["kid_id"]) |> Ash.read_one!(authorize?: false)
title = "Read for 10 minutes"

if !(Quest |> Ash.Query.filter(group_id == ^t["family_id"] and title == ^title) |> Ash.read_one!(authorize?: false)) do
  now = DateTime.utc_now() |> DateTime.truncate(:second)
  q = Ash.Seed.seed!(Quest, %{group_id: t["family_id"], creator_id: t["parent_id"], title: title, status: :active,
    duration_value: 30, duration_unit: :days, categories: [Vnt.Templates.Categories.learning_and_practice()]})
  task = Ash.Seed.seed!(Task, %{quest_id: q.id, title: title, repeat_type: :daily, status: :pending, gems_contributed: 1,
    starts_at: DateTime.add(now, -1, :day), ends_at: DateTime.add(now, 30, :day)})
  Ash.Seed.seed!(TaskAssignment, %{task_id: task.id, group_membership_id: kid_m.id, user_id: kid_m.user_id})
  IO.puts("added #{title}")
end
IO.puts("balance #{kid_m.gems_balance}")
