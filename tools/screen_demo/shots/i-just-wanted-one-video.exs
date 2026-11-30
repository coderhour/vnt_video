# Short #2 "I Just Wanted One Video", extra state for the "onevideo" family only (after seed.exs):
#   cd /home/brad/code/vnt && mix run --no-compile /home/brad/code/vnt_video/tools/screen_demo/shots/i-just-wanted-one-video.exs TOKENS.json
# Replaces the seed's two demo YouTube sources (fake ids, broken thumbnails) with two real public Art for Kids Hub drawing
# playlists, their first videos snapshotted with real ids, titles and durations (read from YouTube on 2026-11-23), so the
# thumbnails on the parent's "Approved content" list load from i.ytimg.com. The animals playlist's 8th video is :held
# (= what the daily refresh does with a video found later), so the page shows "1 new video to review". Idempotent.
require Ash.Query
alias Vnt.Screen
t = File.read!(hd(System.argv())) |> Jason.decode!()
"leo.onevideo@vantee.test" = to_string(Ash.get!(Vnt.Accounts.User, t["kid_id"], authorize?: false).email)
fam = t["family_id"]

parent_m =
  Vnt.Accounts.GroupMembership
  |> Ash.Query.filter(group_id == ^fam and user_id == ^t["parent_id"])
  |> Ash.read_one!(authorize?: false)

Screen.VideoSource
|> Ash.Query.filter(group_id == ^fam)
|> Ash.read!(authorize?: false)
|> Enum.each(&Ash.destroy!(&1, authorize?: false))

sources = [
  {"PLnoO3k54vcBTWDArEYxKGDBZXkVv7GM1F", "How To Draw Animals", :learning,
   [
     {"ADYpYw8nPYU", "How To Draw A Pizza Delivery Turkey", 547},
     {"uRqUixWz7R0", "How To Draw Flufferson Squirrel Mailman", 509},
     {"Mux6Lzw0QC4", "How To Draw Cosmo The Space Mouse", 579},
     {"Tsf8JX_pGPw", "How To Draw A Parasaurolophus Dinosaur", 430},
     {"2CiVR8ZOwbM", "How To Draw The Frog Life Cycle", 532},
     {"Hh438OyVVXk", "How To Draw A Classroom Pet Hamster", 551},
     {"-vQ2_umdFRw", "How To Draw Back To School Pickle The Axolotl", 521},
     {"SPZTd6e3rsQ", "How To Draw Super Bean Capybara", 640, :held}
   ]},
  {"PLnoO3k54vcBRbmRUP_vTHK49Q02JVdsKF", "How To Draw Food", :fun,
   [
     {"UW6H5dAPuhY", "How To Draw A Cute Ice Cream Cone", 213},
     {"vzaUdSnUWS4", "How To Draw An Ice Cream Tower (Folding Surprise)", 545},
     {"1gTJQOChf94", "How To Draw Pizza - Preschool", 563},
     {"UFHt-tbBG98", "How To Draw A Cartoon Popsicle", 255},
     {"WLoPNgIp6go", "How To Draw A Cute Unicorn Doughnut", 370}
   ]}
]

for {list, title, kind, videos} <- sources do
  s =
    Screen.create_video_source!(
      %{group_id: fam, type: :link, source_url: "https://www.youtube.com/playlist?list=#{list}", youtube_id: list,
        title: title, kind: kind},
      actor: parent_m
    )

  videos
  |> Enum.with_index()
  |> Enum.each(fn {v, i} ->
    {id, vt, dur, status} = if tuple_size(v) == 4, do: v, else: Tuple.insert_at(v, 3, :approved)
    Screen.create_video!(%{source_id: s.id, video_id: id, title: vt, duration_seconds: dur, status: status, position: i},
      actor: parent_m)
  end)

  IO.puts("source #{title}: #{length(videos)} videos")
end
