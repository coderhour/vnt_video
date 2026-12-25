# Which Grid Points Can You See? | AMC 8 Number Theory

## The question

You're standing on a grid dot. Which other dots can you see?

Hi, I'm Vantee.

In this AMC 8-style puzzle, a point has coordinates x and y, each a whole number from one to six.

Draw the segment from zero, zero to that point.

For how many points does it pass through no other point with whole-number coordinates?

Eighteen, twenty-one, twenty-three, twenty-five, or thirty-six?

Picture a thin post on every dot. From zero, zero, a near post hides the ones right behind it.

We're counting the dots you can see, the ones with nothing in the way.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: column by column

Welcome back! Let's test two dots. The segment to four, two passes through two, one. Blocked!

Four and two are both even. Halve them, and you land on a closer dot, right on the segment.

Now try four, three. A closer dot on the segment would be just as steep, with smaller numbers.

But three over four can't be reduced. So the dot at x four, y three is clear!

So here's the test. A dot is blocked exactly when x and y share a factor bigger than one.

Now go column by column. When x is one, there's nothing to share. All six dots are clear.

When x is two, y must be odd: one, three or five. Three dots.

When x is three, skip three and six. That leaves one, two, four and five. Four dots.

When x is four, y must be odd again. Three dots.

When x is five, only five is blocked. Five dots.

When x is six, skip the evens and three. Only one and five are left. Two dots.

Six plus three plus four plus three plus five plus two. The dots you can see come to…

Twenty-three dots!

## Solution 2: count the blocked dots

Let's check it backwards. There are six times six, thirty-six dots in all. Count the blocked ones.

Both even: three choices for x, three for y. That's nine dots.

Both multiples of three: three or six for x, and for y. That's four dots.

But six, six is on both lists. Nine plus four, minus one, is twelve.

Both multiples of five: only the dot with x five and y five. In all, that's thirteen blocked dots.

Sharing a four or a six means both are even, so there's nothing new to add.

Thirty-six minus thirteen is twenty-three again!

When would you pick this one? When the grid is big, and few prime factors can be shared.

## Common traps

Now the traps. Choice E, thirty-six, is every dot, with no check for blocked ones.

Choice D, twenty-five, is what you'd get if you took out the nine evens, plus three, three and five, five.

That misses two sneaky ones: three, six and six, three. Both share a three.

Choice A, eighteen, is what you'd get if you kept only dots with one even and one odd number.

But two odd numbers can work too, like three, five.

Choice B, twenty-one, is what you'd get if you never checked for blocked dots,

and counted pairs like one, two and two, one only once. But they're two different dots.

## Your turn: a bigger grid

Your turn! Now x and y each go from one to seven. How many dots can you see from zero, zero?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Bigger grid: the answer

The dots we already found are still clear. So just check the new column and the new row.

Seven is prime, so nothing from one to six shares a factor bigger than one with it.

So the new column adds six dots, and the new row adds six. Of the new dots, only seven, seven is blocked.

Twenty-three plus six plus six. The dots you can see come to…

Thirty-five dots!

## Recap

The big idea: you can see a dot from zero, zero exactly when x and y share only the factor one.

Next time you pass rows of trees, look for the ones that line up. Keep your eyes open!
