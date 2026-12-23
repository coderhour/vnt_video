# Vantee Day App Store preview (2026-12-20-vantee-day-appstore): after seed.exs OUT.json <new key> (one per run). Grants :day
# like day-intro.exs, moves the family to Australia/Sydney (TZ_DEMO) so local dev shows a weekday afternoon whenever it is captured
# (ponytail: a time zone instead of the VM-wide clock override, which would move the whole dev server), and adds everyday
# routines (every day) for the Routines beat.
#   cd /home/brad/code/vnt && mix run …/seed.exs OUT.json dayasN && mix run …/shots/day-appstore.exs OUT.json
require Ash.Query
alias Vnt.Accounts.{GroupMembership, User}
t = Jason.decode!(File.read!(hd(System.argv())))
:ok = Vnt.Product.grant(t["parent_id"], :day)
Vnt.Screen.Policy
|> Ash.Query.filter(group_id == ^t["family_id"])
|> Ash.read_one!(authorize?: false)
|> Ash.Seed.update!(%{grandfathered_at: DateTime.utc_now() |> DateTime.truncate(:second)})
tz = System.get_env("TZ_DEMO", "Australia/Sydney")
for id <- [t["parent_id"], t["kid_id"]] do
  User |> Ash.get!(id, authorize?: false) |> Ash.Seed.update!(%{time_zone: tz, time_zone_source: :manual})
end
m = fn uid -> GroupMembership |> Ash.Query.filter(group_id == ^t["family_id"] and user_id == ^uid) |> Ash.read_one!(authorize?: false) end
{parent, kid} = {m.(t["parent_id"]), m.(t["kid_id"])}
for {name, time, min} <- [{"Soccer practice", "17:00", 45}, {"Feed the dog", "18:30", 10}] do
  {:ok, _} = Vnt.DayApp.Routines.add_for_kid(parent, kid, %{name: name, days: [1, 2, 3, 4, 5, 6, 7], time: time, minutes: min})
end
IO.puts("day granted, #{tz}, routines added")
