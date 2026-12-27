# Vantee Day short "Put screens away on time" (2026-12-26-vantee-day-screens-away): after seed.exs OUT.json <new key> (one per run).
# Grants :day, grandfathers screen control, and picks a time zone (TZ_DEMO) where it is afternoon when captured.
#   cd /home/brad/code/vnt && mix run …/seed.exs OUT.json awayN && mix run …/shots/day-screens-away.exs OUT.json
require Ash.Query
t = Jason.decode!(File.read!(hd(System.argv())))
:ok = Vnt.Product.grant(t["parent_id"], :day)
{:ok, _} = Vnt.MiniApps.PlatformSeeder.seed_entry(Vnt.MiniApps.PlatformSeeds.VanteeAppTime.entry())
Vnt.Screen.Policy
|> Ash.Query.filter(group_id == ^t["family_id"])
|> Ash.read_one!(authorize?: false)
|> Ash.Seed.update!(%{grandfathered_at: DateTime.utc_now() |> DateTime.truncate(:second)})
# 60 min every day, so the numbers don't depend on the day it is captured
Vnt.Screen.KidLimit
|> Ash.Query.filter(user_id == ^t["kid_id"])
|> Ash.read_one!(authorize?: false)
|> Ash.Seed.update!(%{weekday_minutes: Vnt.Screen.KidLimit.expand(60, 60)})
for id <- [t["parent_id"], t["kid_id"]] do
  Vnt.Accounts.User |> Ash.get!(id, authorize?: false)
  |> Ash.Seed.update!(%{time_zone: System.get_env("TZ_DEMO", "America/Los_Angeles"), time_zone_source: :manual})
end
IO.puts("day granted")
# the family's answers of the parent flow (setup p-limits), written straight: 30 min a sitting, 5 more minutes with a parent, 5-min heads-up
Vnt.Screen.Policy
|> Ash.Query.filter(group_id == ^t["family_id"])
|> Ash.read_one!(authorize?: false)
|> Ash.Seed.update!(%{max_sitting_minutes: 30, extra_time_request: :five_minutes, fun_warning: true})
# weekend must-dos so the day isn't empty
m = fn uid -> Vnt.Accounts.GroupMembership |> Ash.Query.filter(group_id == ^t["family_id"] and user_id == ^uid) |> Ash.read_one!(authorize?: false) end
{parent, kid} = {m.(t["parent_id"]), m.(t["kid_id"])}
for {name, time, min} <- [{"Feed the dog", "18:15", 10}, {"Take a shower", "19:30", 15}] do
  {:ok, _} = Vnt.DayApp.Routines.add_for_kid(parent, kid, %{name: name, days: [1, 2, 3, 4, 5, 6, 7], time: time, minutes: min})
end
{:ok, _} = Vnt.DayApp.ParentPin.initialize(t["parent_id"], t["family_id"], "2580", VntWeb.DayApp.ParentPinAccess.secret())
