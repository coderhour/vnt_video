# Vantee Day landing video (2026-12-11-vantee-day-intro): after seed.exs OUT.json <new key> (one per run), gives the family :day
# (must-dos-first turns on) and grandfathers screen control (no trial checkout in dev).
#   cd /home/brad/code/vnt && mix run …/seed.exs OUT.json dayintro && mix run …/shots/day-intro.exs OUT.json
require Ash.Query
t = Jason.decode!(File.read!(hd(System.argv())))
:ok = Vnt.Product.grant(t["parent_id"], :day)
Vnt.Screen.Policy
|> Ash.Query.filter(group_id == ^t["family_id"])
|> Ash.read_one!(authorize?: false)
|> Ash.Seed.update!(%{grandfathered_at: DateTime.utc_now() |> DateTime.truncate(:second)})
IO.puts("day granted")
