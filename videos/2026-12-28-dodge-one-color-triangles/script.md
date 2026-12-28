# Can You Dodge Every One-Color Triangle? | AMC 10 Counting

## The question

With six points, a one-color triangle always appears.

With five, some colorings escape. How many?

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. Five points are marked, no three on a line.

Every two points are joined. That makes ten segments, each colored red or blue.

How many colorings have no triangle whose three sides are all the same color?

Is it twelve, twenty-four, sixty, one hundred twenty, or one thousand twenty-four?

A triangle here has corners at three of the five points. Crossings don't count as corners.

Every one of those triangles must use both colors.

Colorings count as different if even one segment has a different color.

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

So the red segments form one loop through all five points. Let's draw it as a pentagon.

Then the blue segments make a star. That's one loop of five too, so there's no blue triangle.

So every red loop gives a good coloring, and every good coloring is a red loop.

Now let's count the loops. Write the five points in the order the loop visits them.

Five choices, then four, three, two, one. That's one hundred twenty orders.

But each loop gets written many times. It could start at any of its five points.

And it can be walked in either direction, clockwise or counterclockwise.

One hundred twenty, over five, over two, gives…

Twelve! The answer is choice A.

## Solution 2: pick the partners

Here's a second way to count the loops. Look at point A again.

Its two red partners can be any two of the other four points.

Choosing two of four points gives six ways. Say A's partners are B and C.

Then D and E must sit on the far side of the loop, between B and C.

Either B joins D and C joins E, or B joins E and C joins D. That's two ways.

Six times two is twelve again!

Pick this way when you'd rather not divide out repeats.

## Common traps

Choice B, twenty-four: that counts each loop twice, once for each direction.

Choice C, sixty: that divides one hundred twenty by two only. A new starting point isn't a new loop.

Choice D, one hundred twenty, counts every order of the points, with no repeats removed.

Choice E, one thousand twenty-four, is two to the tenth: every coloring, with no rule at all.

Careful: swapping red and blue makes a different coloring, so don't cut twelve in half.

## Your turn: one red, one blue

Your turn! Same five points, same rule: no one-color triangle.

This time, segment A B must be red, and segment A C must be blue. How many colorings work now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## One red, one blue: the answer

Every good coloring is still a red loop, so A has exactly two red partners.

One partner is B. The other can't be C, because segment A C is blue.

So the second partner is D or E. That's two choices.

Say it's D. Then C and E fill the far side of the loop, in either order. That's two ways.

If it's E instead, then C and D fill the far side, again in two ways.

Two times two gives…

Four. That's the answer!

Here are all four loops. In each one, A is joined to B, and never to C.

## Recap

When a coloring must avoid a pattern, zoom in on one point first.

Here, the rule forced two red and two blue at every point. Then we only had to count loops.

Keep that pencil moving!
