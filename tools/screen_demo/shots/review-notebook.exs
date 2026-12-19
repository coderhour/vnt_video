# Review notebook (错题本, vnt change `goal-mistake-notebook`, /my_goals/:id/tricky), local dev only. Run after seed.exs OUT notebook:
#   cd /home/brad/code/vnt && mix run /home/brad/code/vnt_video/tools/screen_demo/shots/review-notebook.exs TOKENS.json
# 1. Reseeds Quiz Challenge (focus mode is app code; the DB keeps the HTML of its last seed, not the checkout's).
# 2. Flags goal_plans + mistake_notebook (+ AI SDK) on for the family; loads the AMC 8 geometry bank.
# 3. Leo gets an active "Get ready for AMC 8" goal plan whose one quest holds a Quiz Challenge task on that bank.
# 4. Three graded sittings over the last week, rows stored as the e2e test does (Ash.Seed MiniAppExecution with
#    `result.graded_sitting` + `server_units`; rows from Vnt.QuizBank.Grading like the app's own): 7 real questions missed across
#    3 skills (area/perimeter, triangle angles, parallel lines). Fixed: c1-205 (right in a later sitting) and c1-012
#    (a right Try again). Reason "Slipped up" tapped on c1-057, the question page the .mjs shoots.
# Idempotent: skips the plan when it exists. Writes plan_id, bank_hash and question_id into TOKENS.json; prints the list.
require Ash.Query
alias Vnt.{FeatureFlags, MiniApps, Quests}
alias Vnt.FeatureFlags.Flags
alias Vnt.Goals.MistakeNotebook
alias Vnt.Goals.MistakeNotebook.KidList
alias Vnt.MiniApps.MiniAppExecution
alias Vnt.MiniApps.PlatformSeeds.QuizChallenge
alias Vnt.QuizBank.Grading
alias Vnt.QuizBank.QuizBank, as: Bank

[tokens] = System.argv()
t = tokens |> File.read!() |> Jason.decode!()
family = t["family_id"]
"leo.notebook@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, t["kid_id"], authorize?: false).email)

{:ok, _} = MiniApps.PlatformSeeder.seed_entry(QuizChallenge.entry())
for f <- [Flags.goal_plans(), Flags.daily_plan(), Flags.daily_schedule(), Flags.mistake_notebook(), Flags.mini_app_ai_sdk()],
  do: FeatureFlags.enable!(family, f)

kid = Vnt.Accounts.GroupMembership |> Ash.Query.filter(group_id == ^family and user_id == ^t["kid_id"]) |> Ash.read_one!(authorize?: false)
parent = Vnt.Accounts.GroupMembership |> Ash.Query.filter(group_id == ^family and user_id == ^t["parent_id"]) |> Ash.read_one!(authorize?: false)

app = MiniApps.MiniApp |> Ash.Query.filter(platform_seed_key == "quiz_challenge_mini_app") |> Ash.read_first!(authorize?: false)
MiniApps.assign_mini_app_to_group(app.id, family, authorize?: false)

path = Path.expand("priv/quiz_banks/amc_practice_amc8_geometry_template.json")
Vnt.QuizBank.Curated.Loader.load_file(path)
hash = path |> File.read!() |> Jason.decode!() |> Map.fetch!("hash")
bank = Bank |> Ash.Query.filter(hash == ^hash) |> Ash.read_first!(authorize?: false)
pool = Map.new(bank.questions["questions"], &{&1["id"], &1})

name = "Get ready for AMC 8"
shown = "c1-057"

plan =
  Quests.GoalPlan |> Ash.Query.filter(subject_user_id == ^kid.user_id and name == ^name) |> Ash.read_one!(authorize?: false) ||
    (
      slot = %{"slot_key" => "practice", "template_key" => nil, "build" => nil, "mode" => "personal", "priority" => nil,
        "per_week" => 3, "minutes" => 15, "on_screen" => true, "level" => 1, "weight" => 1.0, "feeds_measure" => true}
      plan = Ash.Seed.seed!(Quests.GoalPlan, %{name: name, goal_text: "Get ready for the AMC 8 in January", goal_kind: :outcome,
        source: :scratch, status: :active, created_by_role: :parent, created_by_id: parent.user_id,
        subject_user_id: kid.user_id, group_id: family,
        plan: %{"phases" => [%{"key" => "main", "weeks" => nil, "slots" => [slot]}], "round_weeks" => 2, "kid_choices" => [], "placement" => []}})

      title = "AMC 8 practice: geometry"
      quest =
        Quests.create_quest!(%{title: title, description: "Geometry practice for the AMC 8.", status: :active, min_goal_per_week: 3,
          duration_value: 1, duration_unit: :days, categories: ["Learning & Practice"], group_id: family,
          pending_assignee_ids: [kid.id], accept_required_input: false}, actor: parent, authorize?: false)
      quest = if quest.status == :active, do: quest, else: Quests.approve_quest!(quest, %{}, authorize?: false)
      quest = Ash.Seed.update!(quest, %{goal_plan_id: plan.id, slot_key: "practice"})

      task =
        Quests.create_task!(%{title: title, description: "Practice the geometry skills.", quest_id: quest.id,
          mini_app_id: app.id, mini_app_version_id: app.current_version_id, status: :active, repeat_type: :daily,
          starts_at: DateTime.add(DateTime.utc_now(), -10, :day), app_config: %{"topic" => bank.title, "question_count" => 5},
          quiz_bank_hashes: %{"default" => hash}}, actor: parent, authorize?: false)

      if !(Quests.TaskAssignment |> Ash.Query.filter(task_id == ^task.id and user_id == ^kid.user_id) |> Ash.exists?(authorize?: false)),
        do: Quests.create_task_assignment!(%{task_id: task.id, group_membership_id: kid.id, user_id: kid.user_id}, authorize?: false)

      # A wrong pick: one with a trap note when there is one (the app shows it).
      wrong = fn q ->
        others = for i <- 0..(length(q["choices"]) - 1), i != q["correct_index"], do: i
        Enum.find(others, &(q["choice_notes"] || %{})["#{&1}"]) || hd(others)
      end

      letter = fn q, value -> case Enum.find_index(q["choices"], &(&1 == value)), do: (nil -> nil; i -> <<?A + i>>) end

      # {days ago, local hour, [{qid, :right | :miss}]}
      sittings = [
        {6, 16, [{"c1-205", :miss}, {"c1-056", :miss}, {"c1-012", :miss}, {"c1-196", :right}, {"c1-188", :right}]},
        {4, 17, [{"c1-197", :miss}, {"c1-057", :miss}, {"c1-019", :right}, {"c1-054", :right}, {"c1-002", :right}]},
        {2, 16, [{"c1-202", :miss}, {"c1-065", :miss}, {"c1-205", :right}, {"c1-017", :right}, {"c1-190", :right}]}
      ]

      tz = "America/Los_Angeles"
      today = Vnt.Utils.DateUtils.today_in_time_zone(tz)

      for {days, hour, picks} <- sittings do
        done = DateTime.new!(Date.add(today, -days), Time.new!(hour, 20, 0), tz) |> DateTime.shift_zone!("Etc/UTC")
        seed = "notebook:#{hash}:#{days}"

        rows =
          for {qid, how} <- picks do
            q = Map.fetch!(pool, qid)
            row = Grading.grade_question(q, if(how == :right, do: q["correct_index"], else: wrong.(q)), seed)
            row
            |> Map.merge(%{"figure" => q["figure"], "answer_letter" => letter.(q, row["answer"]),
              "correct_letter" => letter.(q, row["correct_answer"])})
            |> Map.reject(fn {_k, v} -> is_nil(v) end)
          end

        ids = Enum.map(picks, &elem(&1, 0))
        missed = for {qid, :miss} <- picks, do: qid
        score = length(ids) - length(missed)
        pct = round(score / length(ids) * 100)

        Ash.Seed.seed!(MiniAppExecution, %{user_id: kid.user_id, mini_app_id: app.id, mini_app_version_id: app.current_version_id,
          task_id: task.id, status: :completed, test_mode: false, is_group_practice: false,
          config: task.app_config, started_at: DateTime.add(done, -14 * 60), completed_at: done,
          result: %{"completed" => true, "passed" => true, "score_percentage" => pct,
            "card" => %{"title" => "Quiz: " <> String.slice(bank.title, 0, 60),
              "brief" => "Answered #{length(ids)} questions and got #{score} right (#{pct}%)."},
            "metrics" => %{"questions_answered" => length(ids), "correct_answers" => score, "paper_questions" => 0},
            "paper_check" => nil, "graded_sitting" => rows},
          server_units: %{"bank" => hash, "served" => ids, "graded_ids" => ids, "missed" => missed, "blank" => [], "clued" => [],
            "answers" => Map.new(rows, &{&1["id"], &1["answer"]})}})
      end

      # c1-012: a right Try again yesterday (no clue) -> Fixed. c1-057: the kid tapped "Slipped up".
      try_at = DateTime.new!(Date.add(today, -1), Time.new!(18, 5, 0), tz) |> DateTime.shift_zone!("Etc/UTC")
      {:ok, _} = Quests.record_tricky_question_try(%{goal_plan_id: plan.id, user_id: kid.user_id, bank_hash: hash,
        question_id: "c1-012", last_try_right: true, last_try_at: try_at}, authorize?: false)
      {:ok, _} = Quests.set_tricky_question_reason(%{goal_plan_id: plan.id, user_id: kid.user_id, bank_hash: hash,
        question_id: shown, reason: :slipped}, authorize?: false)

      plan
    )

list = plan |> MistakeNotebook.items() |> KidList.build()
for g <- list.groups do
  IO.puts("#{g.label || "(no skill)"} [#{g.state}]")
  for r <- g.items, do: IO.puts("  #{r.question_id} #{r.status} #{r.reason} #{r.date} #{String.slice(r.prompt || "", 0, 60)}")
end
7 = list.groups |> Enum.flat_map(& &1.items) |> length()
2 = list.fixed_count
true = MistakeNotebook.enabled?(plan)

File.write!(tokens, Jason.encode!(Map.merge(t, %{"plan_id" => plan.id, "bank_hash" => hash, "question_id" => shown})))
IO.puts("notebook: /my_goals/#{plan.id}/tricky  question: /my_goals/#{plan.id}/tricky/#{hash}/#{shown}")
