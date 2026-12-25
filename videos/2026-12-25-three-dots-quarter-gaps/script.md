# Can 3 Random Points Keep 1/4 Apart? | AMC 10 Probability

## The question

Two random points usually land over a quarter apart.

Add ONE more, and the chance crashes!

Three points are chosen at random, independently, on a segment of length one.

What's the probability that every two of the points are more than a quarter apart?

One over sixty-four, one over twenty-seven, one over sixteen, one over eight, or one over four?

Hi, I'm Vantee.

Let's picture a meter stick, one hundred centimeters long. A quarter of it is twenty-five.

Points at ten, forty-five and eighty-five win. The gaps are thirty-five and forty.

Points at ten, thirty and eighty-five lose. Ten and thirty are only twenty apart.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: squeeze out the gaps

Welcome back! First, let's name the points by where they land: left, middle and right.

We only need to check neighbors. If both of those gaps are big enough, left to right is even bigger.

So a winning trio has more than twenty-five centimeters in EACH of its two gaps.

All of that is space the points must always leave empty. What if we squeeze it out?

Take our winners: ten, forty-five and eighty-five.

Cut twenty-five out of the first gap. The middle and right points both slide left.

Now cut twenty-five out of the second gap. Only the right point slides.

We get ten, twenty and thirty-five. They're still in order, because each gap was MORE than twenty-five.

The right point moved fifty in all, so it can't end past fifty. Every winning trio fits in the left half!

Does it work backward? Let's test a crowded trio in the left half: twenty, twenty-one and twenty-two.

Put the gaps back. The middle point moves twenty-five, and the right point moves fifty.

Now they're at twenty, forty-six and seventy-two. Both gaps are twenty-six. A winner!

So every winning trio has one partner in the left half, and every left-half trio has one winner.

And sliding never stretches anything. So the winners take up just as much room as the left-half trios.

That means our chance equals the chance that all three points land in the left half.

So what's the chance that one point lands in the left half? One over two.

The three points are independent, so we multiply: one over two, three times.

That's one over eight, choice D!

## Solution 2: see it as a shape

Want to SEE that sliding? Let's warm up with just two points.

The first point goes across, and the second goes up. Each spot in this square is one random pair.

Pairs that are too close fill a band along the diagonal. The winners are two corner triangles.

Slide the triangles together, and they make a square with side three over four!

Its area is nine over sixteen. That's over half, just like I said at the start.

Now add the third point as the height. The square becomes a cube.

Three points can land in six different orders, so the winners form six matching pieces.

Slide out the two gaps in each piece, and the six pieces fit together into a smaller cube.

The side is one, minus one quarter for each of the two gaps. That's one over two.

So the volume is one over two, cubed. One over eight again!

Use the squeeze when you want speed. Use the shape when you want to see why it works.

## Common traps

Choice E, one over four, is one over two, squared. That multiplies for only two points.

Choice A, one over sixty-four, is what you'd get if you took out three quarters, one per point.

But three points have only TWO gaps between them. Count the gaps, not the points!

Choice C, one over sixteen, is a quarter times a quarter, one for each gap.

But a quarter is the length we take away, not the chance we're after.

Choice B, one over twenty-seven, is one over three, cubed. That fits a bigger gap, a third.

## Your turn: four points

Your turn! Now FOUR points are chosen at random, independently, on a segment of length one.

What's the probability that every two of them are more than one over nine apart?

Pause here, and count the gaps first!

*(Pause and try it: 5 s countdown)*

Four points in a row have three gaps between them.

Take out one over nine for each gap. That's three over nine, or one third.

So all four points must land in the two thirds that's left.

Multiply two over three, four times. That's sixteen over eighty-one!

## Recap

The big idea: squeeze out the space the points must leave empty.

Then ask for the chance that every point lands in the length that's left.

See you at the next one!
