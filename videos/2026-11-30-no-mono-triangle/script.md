# 5 Points, No One-Color Triangle? | AMC 10 Counting

## The question

With six points, a one-color triangle always appears.

With five, some colorings escape. How many?

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. Five points, and every two are joined by a segment.

That makes ten segments. Each one is colored red or blue.

How many colorings have no triangle whose three sides are all the same color?

Is it ten, twelve, twenty-four, thirty, or sixty?

A triangle here is any three of the points, with the three segments joining them.

Every one of those triangles must use both colors.

There are two to the tenth, or one thousand twenty-four, colorings in all. Which ones survive?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two of each at every point

Welcome back! Let's zoom in on one point. Call it A.

Four segments leave A, one to each of the other points.

What if three of them are red? Say A to B, A to C, and A to D.

Now look at triangle B C D. If any side of it is red, that side makes a red triangle with A.

So all three sides of B C D must be blue. But that's a blue triangle!

So no point can have three red segments. By the same reasoning, no point has three blue.

Four segments, at most two of each color. So every point has exactly two red and two blue.

Now follow the red segments. Every point has two: one way in, one way out.

Start anywhere and walk along red. You never get stuck, so you come back to the start.

Could the red path close up after three points? That's a red triangle. Not allowed.

After four points? Then the fifth point's red segments would hit points that already have their two.

So the red segments form one loop through all five points, a pentagon.

The blue segments then make a five-pointed star, and a star has no triangle either.

So every red loop gives a good coloring, and every good coloring is a red loop.

Now let's count the loops. Write the five points in the order the loop visits them.

Five choices, then four, three, two, one. That's one hundred twenty orders.

But each loop gets written many times. It could start at any of its five points.

And it can be walked in either direction, clockwise or counterclockwise.

One hundred twenty, over five, over two, gives…

Twelve! The answer is choice B.

## Solution 2: pick the partners

Here's a second way to count the loops. Look at point A again.

Its two red partners can be any two of the other four points.

Choosing two of four points gives six ways. Say A's partners are B and C.

Then D and E must sit on the far side of the loop, between B and C.

Either B joins D and C joins E, or B joins E and C joins D. That's two ways.

Six times two is twelve again!

Pick this way when you'd rather not divide out repeats.

## Common traps

Choice C, twenty-four: that counts each loop twice, once for each direction.

Choice E, sixty: that divides one hundred twenty by two only. A new starting point isn't a new loop.

Choice D, thirty, is what you'd get if you halved sixty again, for swapping red and blue.

Careful: swapping colors makes a different coloring. The red pentagon becomes a red star.

Choice A, ten, is the number of segments, and of triangles. It doesn't count colorings.

## Your turn: segment A B is red

Your turn! Same five points, same rule: no one-color triangle.

This time, segment A B must be red. How many colorings work now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Segment A B red: the answer

Every good coloring is still a red loop. Now the loop must use segment A B.

From B, the loop visits C, D and E in some order, then returns to A.

Three choices, then two, then one. That gives…

Six!

Here's a check. Swapping red and blue turns each good coloring into another good one.

Each swap flips segment A B, so exactly half of the twelve have it red. Six again!

## Recap

When a coloring must avoid a pattern, zoom in on one point first.

Here, the rule forced two red and two blue at every point. Then we only had to count loops.

See you at the next one!
