# The Middle of Three Random Points

## The question

Three birds land at random spots on a wire.

How often is the middle bird in the middle third?

Here's our AMC 10-style question.

Three points are chosen independently and at random on a segment of length one.

What is the probability that the middle one of the three points lies in the middle third of the segment?

Here are the five choices.

Hi, I'm Vantee.

Think of the segment as our wire, and each point as a bird that picks its own spot.

Cut the wire into three equal parts: left, middle and right.

The middle bird has one bird on each side. We want it in the middle part.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count the middle

Let's color the birds pink, blue and gold, so we can tell them apart.

The three parts have equal length. So each bird is equally likely to land in any of them.

That's three choices for pink, three for blue and three for gold.

Three times three times three is twenty-seven cases, all equally likely.

What if a bird lands exactly on a cut? That has zero chance, so we can skip it.

Our strategy: sort the cases by how many birds land in the middle part.

No birds there? Then the middle bird isn't there either. That gives no cases.

All three birds there? Then the middle bird is there too. That's one case.

Exactly two birds there? The third bird is off to one side.

So it's at the end of the line of birds, and the middle bird is one of our two. That works!

Three choices for the bird that's off, times two sides for it. That's six cases.

Exactly one bird there? Now let's be careful.

If the other two are both on the same side, our bird is at the end of the line. That fails.

So the other two must be on opposite sides: one left, one right.

Three choices for the bird in the middle part, times two ways to place the others. Six more cases.

One plus six plus six is thirteen. The probability is thirteen over twenty-seven. Choice C!

## Solution 2: Use the mirror

Here's a faster way. Let's count the cases we DON'T want.

When is the middle bird in the left part? Exactly when at least two birds are there.

Count the birds from the left: the second bird is the middle one. So we need two on the left.

Exactly two on the left: three choices for the other bird, times two parts for it. Six cases.

All three on the left: one more case. So that's seven cases.

Now flip the wire like a mirror. The right part must have seven cases too.

The middle bird can't be in both parts at once, so we can add. Fourteen bad cases.

Twenty-seven minus fourteen is thirteen. Thirteen over twenty-seven again!

Pick this way when the two ends match. Count one end, then double it.

## Common traps

Now let's look at the wrong choices.

Choice A: seven over twenty-seven. That's the chance for the left part, not the middle part.

Choice B: one third. That's right for one bird you pick before they land, like the pink one.

But we pick the middle bird AFTER they land. Being in between makes a spot near the center more likely.

Choice D: one half. The middle bird is left of the wire's center half the time.

But that cuts the wire into halves. Our question is about thirds.

Choice E: twenty over twenty-seven. You'd get that if you take away the left cases but forget the right.

## Your turn: four parts

Your turn! This time, cut the wire into four equal parts.

Three birds land at random again.

What's the probability that the middle bird is in one of the two inner parts?

Pause the video and use the mirror idea!

*(Pause and try it: 5 s countdown)*

Four choices for each bird: four times four times four is sixty-four cases.

A bad case on the left has at least two birds in the first part.

Exactly two: three choices for the other bird, times three parts for it. That's nine cases.

All three birds there: one more. So ten bad cases on the left.

The mirror gives ten bad cases on the right. That's twenty in all.

Sixty-four minus twenty leaves forty-four good cases.

Forty-four over sixty-four is eleven over sixteen. Great work if you got it!

## Recap

Here's the big idea. The middle bird is in an end part exactly when at least two birds are there.

So count one end, double it with the mirror, and take that away from all the cases.

Thanks for bird-watching with me. See you at the next one!
