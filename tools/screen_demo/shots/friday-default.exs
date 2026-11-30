# Short #8 "Friday Is Different": a second fictional family that NEVER set up screen control (no Policy, no KidLimit row),
# so the parent's Screen time page shows Vantee's default line (45 weekday / 2 hours weekend, change `screen-time-default`).
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/friday-default.exs OUT.json
# Same shape as seed.exs (sarah.fridaydefault / leo.fridaydefault @vantee.test), minus the policy, limit, sites and sources.
# The screen_policy flag is not set: it ships on by default. Idempotent.

require Ash.Query
alias Vnt.Accounts
alias Vnt.Accounts.{Group, User}
alias Vnt.FeatureFlags
alias Vnt.FeatureFlags.Flags
alias Vnt.Screen.Welcome

[out | _] = System.argv()
key = "fridaydefault"
now = DateTime.utc_now() |> DateTime.truncate(:second)

user = fn email, attrs ->
  User |> Ash.Query.filter(email == ^email) |> Ash.read_one!(authorize?: false) ||
    Ash.Seed.seed!(User, Map.merge(%{email: email, confirmed_at: now, onboarding_completed_at: now}, attrs))
end

parent = user.("sarah.#{key}@vantee.test", %{name: "Sarah", username: "sarah_#{key}"})
kid = user.("leo.#{key}@vantee.test", %{name: "Leo", username: "leo_#{key}", time_zone: "America/Los_Angeles", time_zone_source: :manual, grade_level: 6})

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

for f <- [Flags.daily_schedule(), Flags.daily_plan()], do: FeatureFlags.enable!(family.id, f)
:ok = Welcome.dismiss(kid.id)

tok = fn u -> {:ok, t} = Vnt.Accounts.MobileToken.generate_mobile_token(u); t end
File.write!(out, Jason.encode!(%{kid_token: tok.(kid), parent_token: tok.(parent), family_id: family.id, kid_id: kid.id, parent_id: parent.id}))
IO.puts("default family #{family.id}: Sarah #{parent.id}, Leo #{kid.id} -> #{out}")
