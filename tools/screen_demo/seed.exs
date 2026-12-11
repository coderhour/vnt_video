# Fictional demo family for the screen-control shorts, in vnt's LOCAL DEV database only:
#   cd /home/brad/code/vnt && mix run /home/brad/code/vnt_video/tools/screen_demo/seed.exs OUT.json [KEY]
# KEY (default "demo") = one separate family per short (sarah.KEY@vantee.test / leo.KEY@vantee.test), so shorts never share
# planner or gem state. Extend per short in its own script (tools/screen_demo/shots/), not here.
# Parent Sarah + kid Leo (America/Los_Angeles), screen control set up: 45 min weekday / 120 min weekend fun,
# a gem rule, one learning + one fun site, one learning + one fun YouTube source. Idempotent (looks users up by email).
# Writes OUT.json: {"kid_token", "parent_token"} = mobile tokens for /auth/webview/exchange (how the iPad app signs in).
# ponytail: Ash.Seed bypasses actions (like the e2e Factory); it is dev data for screenshots, nothing else.

require Ash.Query
alias Vnt.Accounts
alias Vnt.Accounts.{Group, User}
alias Vnt.FeatureFlags
alias Vnt.FeatureFlags.Flags
alias Vnt.Screen
alias Vnt.Screen.{KidLimit, Policy, Welcome}
alias Vnt.MiniApps.PlatformSeeder
alias Vnt.MiniApps.PlatformSeeds.{VanteeBrowser, YoutubeLibrary}

[out | rest] = System.argv()
key = List.first(rest) || "demo"
tz = "America/Los_Angeles"
now = DateTime.utc_now() |> DateTime.truncate(:second)

user = fn email, attrs ->
  User |> Ash.Query.filter(email == ^email) |> Ash.read_one!(authorize?: false) ||
    Ash.Seed.seed!(User, Map.merge(%{email: email, confirmed_at: now, onboarding_completed_at: now}, attrs))
end

parent = user.("sarah.#{key}@vantee.test", %{name: "Sarah", username: "sarah_#{key}"})
kid = user.("leo.#{key}@vantee.test", %{name: "Leo", username: "leo_#{key}", time_zone: tz, time_zone_source: :manual, grade_level: 6})

family =
  case Accounts.get_default_group_for_user(kid) do
    %Group{type: :family} = g ->
      g

    _ ->
      g = Ash.Seed.seed!(Group, %{type: :family, name: "The Demo Family"})
      for {u, roles} <- [{parent, [:parent, :app_builder]}, {kid, [:student]}] do
        {:ok, _} = Accounts.create_group_membership(%{group_id: g.id, user_id: u.id, roles: roles}, authorize?: false)
      end
      g
  end

parent_m =
  Accounts.GroupMembership
  |> Ash.Query.filter(group_id == ^family.id and user_id == ^parent.id)
  |> Ash.read_one!(authorize?: false)

for f <- [Flags.daily_schedule(), Flags.daily_plan(), Flags.screen_policy()], do: FeatureFlags.enable!(family.id, f)

if !(Policy |> Ash.Query.filter(group_id == ^family.id) |> Ash.read_one!(authorize?: false)) do
  Ash.Seed.seed!(Policy, %{group_id: family.id, setup_step: 7, setup_completed_at: now,
    gem_preset: :balanced, minutes_per_gem: 5})
  Ash.Seed.seed!(KidLimit, %{user_id: kid.id, group_id: family.id, weekday_minutes: KidLimit.expand(45, 120)})

  {:ok, _} = PlatformSeeder.seed_entry(VanteeBrowser.entry())
  {:ok, _} = PlatformSeeder.seed_entry(YoutubeLibrary.entry())

  for {host, label, kind} <- [{"khanacademy.org", "Khan Academy", :learning}, {"coolmathgames.com", "Cool Math Games", :fun}] do
    {:ok, _} = Screen.create_site_entry(%{group_id: family.id, host: host, label: label, kind: kind}, actor: parent_m)
  end

  for {list, title, kind} <- [{"PLdemoLearn", "Art for Kids Hub", :learning}, {"PLdemoFun", "Lego Builds", :fun}] do
    Screen.create_video_source!(%{group_id: family.id, type: :link, source_url: "https://www.youtube.com/playlist?list=#{list}",
      youtube_id: list, title: title, kind: kind}, actor: parent_m)
    |> then(&Screen.create_video!(%{source_id: &1.id, video_id: String.slice(list <> "xxxxxxxxxxx", 0, 11), title: title}, actor: parent_m))
  end
end

if Code.ensure_loaded?(Welcome), do: :ok = Welcome.dismiss(kid.id)  # ponytail: module gone in vnt after 2026-12; kept for old checkouts

kid_m = Accounts.GroupMembership |> Ash.Query.filter(group_id == ^family.id and user_id == ^kid.id) |> Ash.read_one!(authorize?: false)
{:ok, _} = Accounts.update_group_membership(kid_m, %{gems_balance: 24}, authorize?: false)

tok = fn u -> {:ok, t} = Vnt.Accounts.MobileToken.generate_mobile_token(u); t end
File.write!(out, Jason.encode!(%{kid_token: tok.(kid), parent_token: tok.(parent), family_id: family.id, kid_id: kid.id, parent_id: parent.id}))
IO.puts("demo family #{family.id}: Sarah #{parent.id}, Leo #{kid.id} -> #{out}")
