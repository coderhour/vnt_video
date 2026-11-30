# Parent setup tutorial (2026-11-23-tutorial-parent-setup): the `tutorial` demo family only (run seed.exs ... tutorial first).
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/tutorial.exs TOKENS.json
# Puts screen time setup back to "not started" (setup_step 1, no setup_completed_at), so Manage screen time opens the
# real setup wizard. Re-run before every re-shoot. Nothing else is touched.
require Ash.Query
[tokens | _] = System.argv()
t = tokens |> File.read!() |> Jason.decode!()
"sarah.tutorial@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, t["parent_id"], authorize?: false).email)
p = Vnt.Screen.Policy |> Ash.Query.filter(group_id == ^t["family_id"]) |> Ash.read_one!(authorize?: false)
Ash.Seed.update!(p, %{setup_step: 1, setup_completed_at: nil})
IO.puts("setup reset")
