# Vantee Learn landing video (2026-12-11-vantee-learn-intro), local dev only. Run after seed.exs OUT learnintro:
#   cd /home/brad/code/vnt && mix run /home/brad/code/vnt_video/tools/screen_demo/shots/learn-intro.exs TOKENS.json
# 1. Reseeds the platform mini apps (the DB keeps the Quiz Challenge HTML of its last seed, not the checkout's).
# 2. Root flags skill_check + anonymous_trial on (the signed-out /skill-check/amc8 the .mjs plays first).
# 3. One Quiz Challenge task for Leo on the AMC 8 number theory bank, 5 questions, so the .mjs can play it signed in
#    and shoot the app's own review (missed question, help steps). Same quest/task calls as vnt's
#    mix vnt.seed_video_explainer_demo (which stops on an AMC 10 bank's server_units check, 2026-12-11).
# Writes the task id into TOKENS.json as "task_id".
require Ash.Query
alias Vnt.{FeatureFlags, MiniApps, Quests}
alias Vnt.FeatureFlags.Flags
alias Vnt.QuizBank.QuizBank, as: Bank

[tokens] = System.argv()
t = tokens |> File.read!() |> Jason.decode!()

:ok = MiniApps.PlatformSeeder.seed_all()
{:ok, root} = Vnt.Accounts.Utils.get_root_group_id()
for f <- [Flags.skill_check(), Flags.anonymous_trial()], do: FeatureFlags.enable!(root, f)

family = t["family_id"]
for f <- [Flags.mini_app_ai_sdk(), Flags.unlimited_active_challenges()], do: FeatureFlags.enable!(family, f)

kid = Vnt.Accounts.GroupMembership |> Ash.Query.filter(group_id == ^family and user_id == ^t["kid_id"]) |> Ash.read_one!(authorize?: false)
parent = Vnt.Accounts.GroupMembership |> Ash.Query.filter(group_id == ^family and user_id == ^t["parent_id"]) |> Ash.read_one!(authorize?: false)

app = MiniApps.MiniApp |> Ash.Query.filter(platform_seed_key == "quiz_challenge_mini_app") |> Ash.read_first!(authorize?: false)
MiniApps.assign_mini_app_to_group(app.id, family, authorize?: false)

path = Path.expand("priv/quiz_banks/amc_practice_amc8_number_theory_template.json")
Vnt.QuizBank.Curated.Loader.load_file(path)
hash = path |> File.read!() |> Jason.decode!() |> Map.fetch!("hash")
bank = Bank |> Ash.Query.filter(hash == ^hash) |> Ash.read_first!(authorize?: false)

title = "AMC 8 practice: number theory"
quest =
  Quests.create_quest!(%{title: title, description: "Number theory practice.", status: :active, min_goal_per_week: 1,
    duration_value: 1, duration_unit: :days, categories: ["Learning & Practice"], group_id: family,
    pending_assignee_ids: [kid.id], accept_required_input: false}, actor: parent, authorize?: false)
quest = if quest.status == :active, do: quest, else: Quests.approve_quest!(quest, %{}, authorize?: false)

if !(Quests.QuestAssignment |> Ash.Query.filter(quest_id == ^quest.id and group_membership_id == ^kid.id) |> Ash.exists?(authorize?: false)) do
  now = Vnt.Clock.utc_now()
  Quests.create_quest_assignment!(%{quest_id: quest.id, group_membership_id: kid.id, acceptance_status: :accepted,
    accepted_at: now, started_at: now}, authorize?: false)
end

task =
  Quests.create_task!(%{title: title, description: "Practice the number theory skills.", quest_id: quest.id,
    mini_app_id: app.id, mini_app_version_id: app.current_version_id, status: :active, repeat_type: :daily,
    starts_at: quest.starts_at, app_config: %{"topic" => bank.title, "question_count" => 5},
    quiz_bank_hashes: %{"default" => hash}}, actor: parent, authorize?: false)

if !(Quests.TaskAssignment |> Ash.Query.filter(task_id == ^task.id and user_id == ^kid.user_id) |> Ash.exists?(authorize?: false)),
  do: Quests.create_task_assignment!(%{task_id: task.id, group_membership_id: kid.id, user_id: kid.user_id}, authorize?: false)

File.write!(tokens, Jason.encode!(Map.put(t, "task_id", task.id)))
IO.puts("learn task #{task.id} -> /tasks/#{task.id}/execute")
