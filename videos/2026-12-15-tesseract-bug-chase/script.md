# Two Bugs on a 4D Cube: When Do They Meet? | AMC 10-Style Level 5

## The question

Leon set two bugs loose on a four-dimensional cube. When do they finally meet?

Hi, I'm Vantee.

A four-dimensional cube has sixteen corners: the strings of four digits, each zero or one.

Two corners share an edge when their strings differ in exactly one digit.

One bug starts at zero zero zero zero. The other starts at one one zero zero.

Each minute, each bug walks along one of its four edges, picked at random, independently.

What is the expected number of minutes until both bugs are on the same corner?

Choice A: fourteen over three. Choice B: twenty-eight over three. Choice C: fifty-six over three.

Choice D: sixty-four over three. Choice E: seventy over three.

Expected number means the average wait, over many, many runs of this chase.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the difference

Two moving bugs are hard to follow. So let's follow one thing: where their strings differ.

Zero zero zero zero and one one zero zero differ in the first two places. That's two marks.

The bugs meet exactly when the marks drop to zero.

Each minute, bug one picks a place to flip, and so does bug two. That's sixteen pairs of picks.

Same place? The marks don't change. Different places? Two marks flip, so the count stays even.

From two marks, they meet only if they take the two marked places, one each, in either order.

That's two pairs out of sixteen: a chance of one over eight.

Both take the two unmarked places, one each? Also one over eight, and the marks jump to four.

Every other pair keeps two marks: a chance of three over four.

From four marks, different picks bring it to two, with chance three over four. Or it stays, one over four.

Now one equation for each count. Each one starts with one, for the minute that just passed.

Then add each chance times the average wait from where you land.

The second equation tidies up: the time from four is the time from two, plus four over three.

Put that into the first one, and one over eight of E two equals seven over six.

So the expected number of minutes is…

Twenty-eight over three!

## Solution 2: count the waits

Here's a faster way. At two marks, something changes with a chance of one over four.

A chance of one over four each minute means four minutes on average.

Then it's a coin flip: meet, or jump to four. So we expect two tries, and one detour.

Two tries cost eight minutes. Each detour back from four has chance three over four, adding four over three.

Eight plus four over three is twenty-eight over three, again!

Use this way when the chase keeps coming back to the same state.

## Common traps

Choice C, fifty-six over three, is what you get if only one bug moves.

With both bugs moving, the marks change like one bug taking two steps each minute.

So one bug alone takes exactly twice as long: two times twenty-eight over three.

Choice A, fourteen over three, is what you'd get if they met with chance one over four.

That's two over four times two over four. But it counts both bugs taking the SAME marked place.

Choices D and E are even longer than the one-bug time, so they're just too long.

## Your turn: an ordinary cube

Your turn! Same chase on an ordinary cube, with bugs at zero zero zero and one one zero.

Each minute, each bug picks one of its three edges at random. What's the expected wait?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now there are nine pairs of choices. They meet only by taking the two marked places, one each.

There's only one unmarked place, so the marks can never climb to four.

A chance of two over nine each minute means an average wait of…

Nine over two minutes!

## Recap

When two things wander at random, follow the difference, and write one equation per state.

Go chase a puzzle of your own, and happy bug hunting!
