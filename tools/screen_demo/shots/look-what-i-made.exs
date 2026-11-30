# Short #9 "Look What I Made", extra state for the `made` demo family only (after seed.exs ... made):
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/look-what-i-made.exs TOKENS.json
# Renames the family's learning YouTube source (seed: "Art for Kids Hub") and its one video to "Origami for Kids", so the
# parent's Videos page and the planner show a craft lesson source. Fictional dev data; the kind stays :learning.
require Ash.Query
t = File.read!(hd(System.argv())) |> Jason.decode!()
"leo.made@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, t["kid_id"], authorize?: false).email)
title = "Origami for Kids"

for s <- Vnt.Screen.VideoSource |> Ash.Query.filter(group_id == ^t["family_id"] and kind == :learning) |> Ash.read!(authorize?: false) do
  Ash.Seed.update!(s, %{title: title})
  for v <- Vnt.Screen.Video |> Ash.Query.filter(source_id == ^s.id) |> Ash.read!(authorize?: false) do
    Ash.Seed.update!(v, %{title: title})
  end
  IO.puts("learning source #{s.id}: #{s.title} -> #{title}")
end
