# 3 Equations in a Loop: How Many Triples? | AMC 10-Style Level 4

## The question

This fraction is never bigger than y, when y is zero or more.

That fact cracks this whole loop of equations.

Hi, I'm Vantee.

In this AMC 10-style problem, how many ordered triples x, y, z of real numbers work?

x equals two y squared over one plus y squared.

y equals two z squared over one plus z squared.

Last, z equals two x squared over one plus x squared.

Choice A, one. Choice B, two. Choice C, three. Choice D, four. Or choice E, eight.

All three equations use the same machine: put in t, get two t squared over one plus t squared.

y feeds x, z feeds y, and x feeds z. It's a loop!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: chase the order

First, can any of the numbers be negative?

Each right side is two times a square, over a positive number.

So each right side is zero or more. That makes x, y and z all zero or more.

Next, rewrite the machine as two, minus two over one plus t squared.

Check it: over one denominator, the plus two and minus two cancel, and the fraction comes back.

As t grows from zero, one plus t squared grows. Two over it shrinks, so we subtract less.

For inputs zero or more, a bigger input gives a bigger output.

Here's the chase. Suppose x is at least y.

Feed both into the machine. From x we get z, and from y we get x.

The bigger input wins, so z is at least x.

Now feed in z and x. From z we get y, and from x we get z. So y is at least z.

Line them up: x is at least y, y is at least z, and z is at least x.

If any step were strictly bigger, x would beat itself. So all three are equal!

If instead x is at most y, every sign flips, and we land in the same place.

x equals two x squared over one plus x squared.

Multiply both sides by one plus x squared: x plus x cubed equals two x squared.

Move everything left: x cubed minus two x squared plus x equals zero.

Factor out x: x times the square of x minus one equals zero.

So x is zero or one. That gives the triples zero, zero, zero and one, one, one.

Check one, one, one: two over two is one. It works!

So there are exactly two triples. The answer is B, two!

## Solution 2: the shrinking machine

Now the fast way, using the surprising fact from the start.

Take y minus x, and write it over one plus y squared.

The top is y cubed minus two y squared plus y. That's y times the square of y minus one.

y is zero or more, and a square is zero or more. So the gap is never negative.

So x is at most y. For inputs zero or more, this machine never makes a number bigger.

Around the loop, the same way: y is at most z, and z is at most x.

x is at most y, at most z, at most x. Squeezed! All three are equal.

Equal means the gap is zero, so y is zero or one. Two triples again!

When would you pick this one? When the machine never makes its input bigger.

## Common traps

Choice A, one, is what you'd get if you found one, one, one and stopped.

But zero, zero, zero works too: zero over one is zero.

Choice C, three, is what you'd get counting the repeated root one twice. It's one number, so one triple.

Choice D, four, would need triples whose numbers aren't all equal. We proved there are none.

Choice E, eight, is what you'd get if each number could be one or minus one.

But no right side can be negative. Minus one squared is one, so the machine gives one, not minus one.

## Your turn: a variant

Your turn! Now x equals three y squared over two plus y squared.

Same loop: y comes from z the same way, and z comes from x. How many triples now?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

This machine is three, minus six over two plus t squared. It still only goes up.

But the shrinking trick fails here: put in three over two, and twenty-seven over seventeen comes out, which is bigger.

The chase still works, so x, y and z are equal.

Clear the bottom: two x plus x cubed equals three x squared.

That factors as x times x minus one times x minus two, equals zero.

So x is zero, one or two. Three triples!

## Recap

First, check signs. Here no number could be negative.

Then, in a loop built from one machine that only goes up, chase the order around the loop.

It comes back to where it started, so every number must be equal.

Keep that pencil moving!
