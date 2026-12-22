# Two Frogs on a Ten-Sided Polygon: When Do They Meet? | AMC 10-Style Level 5

## The question

Two frogs jump every second, yet half the time their gap doesn't change.

So when do they finally land on the same corner?

Hi, I'm Vantee.

Two frogs sit on the corners of a regular ten-sided polygon, two corners apart.

Each second, each frog jumps to one of its two neighboring corners, picked at random.

The two frogs choose independently.

What is the expected number of seconds until both frogs are on the same corner?

Choice A: four. Choice B: six. Choice C: eight. Choice D: twelve. Choice E: sixteen.

Expected number means the average wait, over many, many runs of this game.

And no frog ever sits still: both of them jump every single second.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the gap

Two jumping frogs are hard to follow. So let's follow one number: the gap between them.

The gap is how many steps apart they are, going the short way around.

Each frog jumps clockwise or counterclockwise. That's four pairs of jumps, all equally likely.

Both jump the same way? The gap stays the same. That's two pairs out of four.

They jump toward each other? The gap shrinks by two. That's one pair out of four.

They jump away from each other? The gap grows by two. Also one pair out of four.

The gap starts at two and changes by two, so it always stays even.

On ten corners, the short way is at most five steps. So the only gaps are zero, two and four.

Here's the twist. At a gap of four, growing by two gives six steps one way.

But six steps one way is four steps the other way. So the gap stays at four!

So from a gap of four, it drops to two with a chance of one over four.

Otherwise, with a chance of three over four, it stays at four.

Let E two be the average waiting time from a gap of two, and E four the waiting time from a gap of four.

Each equation starts with one, for the second that just passed.

Then add each chance times the average waiting time from where you land. If the frogs meet, add zero.

From a gap of two: E two equals one, plus one over two E two, plus one over four E four.

From a gap of four: E four equals one, plus three over four E four, plus one over four E two.

Take three over four E four from both sides, then multiply by four. E four equals E two plus four.

Swap that into the first equation: E two equals two, plus three over four E two.

So one over four of E two equals two, and the expected number of seconds is…

Eight!

## Solution 2: tries and detours

Here's a faster way. At a gap of two, the gap changes with a chance of one over two each second.

A chance of one over two each second means two seconds on average. That's one try.

When the gap changes, it's a coin flip: they meet, or the gap grows to four.

A coin flip takes two tries on average. So we expect two tries, and one detour to four.

Two tries at two seconds each make four seconds.

At a gap of four, the gap shrinks with a chance of one over four, so the detour takes four seconds.

Four plus four is eight, again!

Use this way when the chase keeps coming back to the same spot.

## Common traps

Choice A, four, is what you'd get if every second were a fresh one-in-four shot at meeting.

But a miss can push the gap out to four, and the trip back costs time.

Choice B, six, is what you'd get if the detour took two seconds, like a try at a gap of two.

But at a gap of four, growing wraps around. Only one pair in four brings the frogs closer.

Choice D, twelve, is E four: the wait if the frogs start four apart. Watch which letter you solve for!

Choice E, sixteen, is what you'd get by counting each second as two jumps, one for each frog.

## Your turn: an eight-sided polygon

Your turn! Same frogs, now on a regular eight-sided polygon, still two corners apart.

What is the expected number of seconds until they land on the same corner?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The gaps are still zero, two and four, and a gap of two works just like before.

But four is now straight across. Jumping toward OR away brings the gap back to two.

So from four, the gap returns to two with a chance of one over two. The detour takes two seconds.

Two tries at two seconds each, plus one detour of two seconds, make…

Six seconds!

## Recap

When two walkers wander at random, follow the gap between them. The gap is a walk of its own.

Then ask: which gaps can happen, and where does the gap wrap around?

See you at the next one!
