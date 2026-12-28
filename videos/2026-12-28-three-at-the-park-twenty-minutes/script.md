# Can All 3 Friends Meet in the Park? | AMC 10-Style Level 5

## The question

Three friends, one park, twenty minutes each. Will all three ever be there together?

At a random time between one o'clock and two o'clock, Ann, Ben and Cy each arrive at a park.

They arrive independently. Each one stays exactly twenty minutes, then leaves.

What is the probability that at some moment, all three are there together?

The choices are one over twenty-seven, seven over twenty-seven, one over three, five over nine and twenty over twenty-seven.

Hi, I'm Vantee.

Draw each visit as a bar on a timeline, twenty minutes long.

We want a moment where all three bars overlap. How likely is that?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a box of times

Let's measure time in twenty-minute units. The hour from one to two is three units long.

Each visit is a bar one unit long, starting when that friend arrives.

Look at whoever arrives first. Their bar ends one unit later.

All three are together exactly when the last friend arrives before the first one leaves.

So the last arrival must come within one unit of the first arrival.

Now picture a box. Ann's arrival goes across, Ben's goes back, and Cy's goes up.

Each edge is three units long, so the box has volume twenty-seven.

Every point in the box is one way the hour can go, and all are equally likely.

So the chance we want is the good volume, over twenty-seven.

Say Ann arrives first, at time t. Ben and Cy must both arrive between t and t plus one.

That's a one by one square of choices for Ben and Cy.

For any t below two, the whole square fits. Stack those squares: a slanted stick, two units across.

A pushed deck of cards keeps its volume. So the stick is still two times one times one: two.

After time two, the hour ends first. The square shrinks down to a point at three.

Those shrinking squares stack into a leaning pyramid, with a one by one base and height one.

Any pyramid is one over three of its box, even a leaning one. So this tip has volume one over three.

With Ann first, we get two plus one over three. That's seven over three.

Ben first or Cy first gives the same shape, turned. That's three shapes in all.

Total good volume: three times seven over three. That's seven.

Good volume over the whole box is seven over twenty-seven. Choice B!

## Solution 2: rough, then fix the edge

Here's a faster way. First, ignore two o'clock and pretend every window fits.

For any time Ann picks, Ben and Cy each land in her next twenty minutes with chance one over three.

Both: one over nine. Any of the three could be first, so the rough answer is three over nine.

Now fix the edge. If Ann comes after one forty, her window gets cut off.

That happens one over three of the time. The window shrinks to nothing, like the pyramid tip.

By the pyramid rule, both then fit only one over three as often: one over twenty-seven, not one over nine.

Each person's overcount is one over three, times one over nine minus one over twenty-seven.

That's one over three times two over twenty-seven: two over eighty-one for each person.

Three people make two over twenty-seven too much. Our rough three over nine is nine over twenty-seven.

Nine over twenty-seven minus two over twenty-seven is seven over twenty-seven!

Pick this way when the stay length changes. Rough guess first, then trim the edge.

## Common traps

Choice C, one over three, is that rough three over nine. It forgets that two o'clock cuts the late windows short.

Choice D, five over nine, is the chance that two friends you name, like Ben and Cy, meet.

They miss when their arrivals are over twenty minutes apart: the two red corners.

Together they make a two by two square, four of the nine parts. That leaves five over nine.

The third friend has to fit in too, so the real answer must be smaller.

Choice E, twenty over twenty-seven, is what's left of the box: the chance all three are NEVER together.

Choice A, one over twenty-seven, is one over three, cubed: all three in one set third of the hour, like one to one twenty.

But they can meet at any time in the hour, so that's far too small.

## Your turn: thirty-minute stays

Your turn! Same park, same hour, but now each friend stays thirty minutes.

What is the chance that all three are there together at some moment?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Thirty minutes: the answer

Now use thirty-minute units. The hour is two units long, so the box has volume eight.

Say Ann arrives first, and we get a stick one unit across, volume one, plus a pyramid tip of one over three.

That's four over three. Times three people: four. The chance is four over eight, or one over two!

Check with the fast way: three over four, minus one over four for the edge. Also one over two!

## Recap

Everyone overlaps exactly when the last arrival comes before the first one leaves.

Put the arrival times in a box. The good part is a stick plus a pyramid, three times over.

You have got this!
