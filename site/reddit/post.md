# Reddit profile: bio + 4 posts to pin

Post to your own profile (u/you), one a day, in this order. Pin all four (if Reddit caps pins lower, keep 1–3).
The images are the normal question cards without the "most adults miss it" chip, which reads as clickbait on Reddit.
Paste bodies in the Markdown editor ("Switch to Markdown Editor" in the post box), or the spoiler tags (`>!…!<`) may show as plain text. Use no hashtags or emoji. Check the "I" statements are true for you before posting.

## Bio

Display name: your name or handle, not "Vantee" (people reply to a person).

About (under 200 characters):
> I build Vantee, a math app for kids. I like puzzles where the obvious answer is wrong. Happy to talk AMC 8/10 prep, or how to explain a math idea to a kid.

Social link (label "Vantee"):
> https://vantee.ai/landing?utm_source=reddit&utm_medium=social&utm_campaign=profile

## 1. Fern (video: `videos/2026-12-30-dice-drew-a-fern/short.mp4`, upload the file, don't link YouTube)

Title:
> Pick a random corner, jump halfway there, leave a dot. What do 10,000 jumps draw?

Body, or first comment if the video post has no text box:
> This is the "chaos game". Each jump shrinks the whole triangle to half size, into one corner. Three corners give three half-size copies, and none of them covers the middle. The next jump copies that hole into every corner, and so on, which gives the Sierpinski triangle.
>
> So the randomness only picks which copy you land in. The pattern comes from the halfway rule. Swap in four different shrink-and-tilt rules and the same process draws a fern (Michael Barnsley's, from *Fractals Everywhere*).
>
> One to try: use a square, jump halfway to a random corner, but never pick the same corner twice in a row. What do you think it draws?
>
> I made this. It's animated in code, and the narration is an AI voice. The longer version, including how the fern works: https://www.youtube.com/watch?v=m8sNTvbhDsw

## 2. Triangles (image: `site/reddit/triangles.png`)

Title:
> The three corner triangles have areas 15, 9 and 12. What's the area of the middle one?

Body:
> ABCD is a rectangle, E is on BC and F is on DC. It looks like there isn't enough information, but there is.
>
> Solution:
>
> >!Let the rectangle be w by h, with area S. Triangle ABE is 15, so BE = 30/w. Triangle ADF is 12, so DF = 24/h.!<
>
> >!Triangle ECF is 9, so (h − 30/w)(w − 24/h) = 18. Multiply out: S − 54 + 720/S = 18, or S² − 72S + 720 = 0.!<
>
> >!So S = 60 or S = 12. The corners alone add up to 36, so S = 60, and the middle triangle is 60 − 36 = 24.!<
>
> Is there a neater way, without the quadratic? I'd like to see it.
>
> (I build a kids' math app, and this is one of our puzzles. Animated solution, AI voice: https://vantee.ai/v/2026-11-19-rectangle-three-triangles?utm_source=reddit&utm_medium=social&utm_campaign=42-rectangle-three-triangles)

## 3. Ring (image: `site/reddit/ring.png`)

Title:
> A ring of radius 2 rolls once around the inside of a hoop of radius 10. How many times does it turn? (It isn't 5.)

Body:
> >!It turns 4 times. 10 ÷ 2 = 5 would be right on a straight road as long as the hoop's rim. But the ring's center only travels around a circle of radius 10 − 2 = 8, and each full turn moves the center 2π × 2. So it's 8 ÷ 2 = 4.!<
>
> >!Roll it around the outside instead and the center's circle has radius 12, so it turns 6 times.!<
>
> You can check the outside version with two equal coins: roll one around the other and count the turns.
>
> (From the kids' math app I build. Animated version, AI voice: https://vantee.ai/v/2026-10-30-rolling-ring?utm_source=reddit&utm_medium=social&utm_campaign=18-rolling-ring)

## 4. Pizza (image: `site/reddit/pizza.png`)

Title:
> Same price: one 18-inch pizza or two 12-inch pizzas?

Body (no link on this one):
> >!The single 18-inch. Pizza sizes are diameters, so it's π × 9² ≈ 254 square inches, against 2 × π × 6² ≈ 226 for the two 12-inch ones. That's 12.5% more pizza.!<
>
> It's my favorite way to show a kid why area grows with the square of the size: they already care about the answer.

## After posting

- Open each post on your phone and check that the spoilers are hidden until tapped.
- Results: analytics for `utm_source=reddit`, `utm_campaign` = `profile`, `42-rectangle-three-triangles` or `18-rolling-ring`.
- Before any subreddit, read its rules on self-promotion and AI content, and drop the last line (the link) unless they allow it.
