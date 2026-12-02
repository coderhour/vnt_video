# Coin Flips on a Street Grid | AMC 8-Style Level 5

## The question

This walker's coin is useless at six corners. Guess her chance of passing P!

Hi, I'm Vantee.

Today's AMC 8-style puzzle: Ava walks the streets of this grid, from corner A to corner B.

At each corner, a fair coin picks right or up. If one leaves the grid, she takes the other.

What's the chance that she passes through point P?

Three over sixteen, one over five, one over four, five over sixteen, or three over eight?

Point P sits on the right edge, three blocks right and one block up from corner A.

On the right edge she must go up, and on the top edge, right. Those are the six useless coins.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two ways into P

Welcome back! Let's work backwards. Her last step into P comes from one of two corners.

She steps right from the corner just left of P, or up from the corner just below it.

She can't do both, so we find the chance of each way and add them.

First, the corner left of P, two blocks right and one block up. Three short routes reach it.

Right, right, up. Right, up, right. And up, right, right.

No forced moves on the way, so each route is three coin flips, with chance one over eight.

Three routes, so the chance of reaching that corner is three over eight.

There she needs one more right. Three over eight times one over two is three over sixteen.

Now the corner below P. That's the bottom right corner, three blocks right of corner A.

Only one route reaches it: right, right, right. Three flips, so the chance is one over eight.

From there, a right would leave the grid. So she goes up to P every time, coin or no coin!

Now add the two chances. One over eight is the same as two over sixteen.

Three over sixteen plus two over sixteen gives a total of…

Five over sixteen!

## Solution 2: four coins at once

A slicker way: imagine she flips four coins before she starts, then follows them in order.

If a coin would take her off the grid, she skips it and takes the forced move.

She passes P exactly when she makes three rights before her second up.

With four coins, that happens when at least three of them say right.

Three rights and one up: the up can be first, second, third or fourth. That's four strings.

Four rights in a row: one more string. So five strings work.

Four coins make two times two times two times two, sixteen strings, all equally likely.

Five out of sixteen. Same answer, and no routes to list!

Pick this way when the question is a race, like three rights before two ups.

## Common traps

First trap: three over sixteen counts only the way in from the left, not the way from below.

One over five treats all twenty routes, every order of three rights and three ups, as equally likely. Four of them pass P.

But routes aren't equally likely. Right, right, right, up, up, up has chance one over eight.

Right, up, right, up, right, up needs five flips, so its chance is only one over thirty-two.

One over four is what you'd get if you flipped a coin at the bottom right corner too.

Then the way from below is one over sixteen. Three over sixteen plus one over sixteen is one over four.

Three over eight is what you'd get if you stopped at the corner left of P and forgot the last flip.

## Your turn: a variant

Your turn! Same grid, same coin. What's the chance she passes point Q, one block above P?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Two ways into Q again. From the left: the corner two blocks right and two blocks up.

Six routes reach it, four flips each: six over sixteen. One more right halves it to three over sixteen.

From below: she must pass P, and then the edge sends her up. That's five over sixteen.

Three over sixteen plus five over sixteen makes eight over sixteen, which is…

One over two!

## Recap

Big idea: multiply the chances along each path, then add the paths that reach your point.

Grab a coin, sketch a street grid, and take a walk of your own. See you at the next corner!
