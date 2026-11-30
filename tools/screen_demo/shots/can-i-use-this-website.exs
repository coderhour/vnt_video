# Short #4 "Can I Use This Website?", extra state for the "website" family only (after seed.exs):
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/can-i-use-this-website.exs TOKENS.json [reset]
# Turns the vantee_browser flag on for this family (off by default). With "reset", removes spaceplace.nasa.gov so the
# capture script can add it again through the real Allowlist websites dialog.
require Ash.Query
t = File.read!(hd(System.argv())) |> Jason.decode!()
"leo.website@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, t["kid_id"], authorize?: false).email)

Vnt.FeatureFlags.enable!(t["family_id"], Vnt.FeatureFlags.Flags.vantee_browser())

if "reset" in tl(System.argv()) do
  Vnt.Screen.SiteEntry
  |> Ash.Query.filter(group_id == ^t["family_id"] and host == "spaceplace.nasa.gov")
  |> Ash.read!(authorize?: false)
  |> Enum.each(fn s -> Ash.destroy!(s, authorize?: false); IO.puts("removed #{s.host}") end)
end

Vnt.Screen.SiteEntry
|> Ash.Query.filter(group_id == ^t["family_id"])
|> Ash.read!(authorize?: false)
|> Enum.each(&IO.puts("site #{&1.host} #{&1.kind}"))
