# 1/a + 1/b + 1/c = 1/2: Count Them All | AMC 10 Number Theory

## The question

One over three, plus one over seven, plus one over forty-two makes exactly one half!

Here's an AMC 10-style question. How many ordered triples of positive integers, a, b and c,

make one over a, plus one over b, plus one over c, equal one half?

Is it ten, thirty, forty-three, forty-five, or forty-six?

Hi, I'm Vantee.

Picture three friends sharing half a pizza. Their slices are one over a, one over b, and one over c.

Ordered means it matters who gets which slice. Swap two different slices: that's a new triple.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort, list, then order

Welcome back! Chasing every order at once gets messy. So first, let's sort each triple.

Say a is at most b, and b is at most c. We'll count the orders at the end.

Now a is the smallest number, so one over a is the biggest share.

If a were seven or more, the total would be at most three over seven. That's less than one half.

And one over two already uses up the whole half, so a is at least three. That's three, four, five, or six.

Let a be three. One half minus one over three leaves one over six for b and c.

One over b is less than one over six, but at least half of it. So b goes from seven to twelve.

If b is seven, what's left is one over forty-two. So c is forty-two!

In the same way, eight goes with twenty-four, nine with eighteen, and ten with fifteen.

But eleven leaves five over sixty-six. That's not one over a whole number, so it fails.

Twelve goes with twelve. So a equals three gives five triples.

Let a be four. Now one over four is left, so b goes from five to eight.

Five goes with twenty, six with twelve, and eight with eight.

Seven leaves three over twenty-eight, so it fails. That's three more triples.

Let a be five. Three over ten is left. If b were seven or more, two over seven would be too small.

So b is five or six. Five leaves one over ten, so c is ten. Six leaves two over fifteen, so it fails.

Let a be six. One over three is left. But b and c are at least six, so both must be exactly six.

Five plus three plus one plus one makes ten sorted triples. But we're not done yet!

Now, the orders. In three, seven, forty-two, all three numbers are different.

There are three choices for the first spot, two for the second, and one for the last. That's six orders.

In three, twelve, twelve, only the spot of the three matters. It has three spots, so three orders.

And six, six, six looks the same every way. That's just one order.

Six of our ten triples have three different numbers. Six times six is thirty-six orders.

Three have a matching pair: two twelves, two eights, or two fives. Three times three is nine orders.

And one is all sixes. Thirty-six plus nine plus one is forty-six. The answer is choice E!

## Solution 2: Factor pairs

Here's a faster way to fill the long lists. When a is three, one over b plus one over c is one over six.

Multiply everything by six times b times c. We get six c plus six b equals b times c.

Bring it all to one side, and add thirty-six to both sides. Now b minus six, times c minus six, is thirty-six!

Both brackets are positive, since one over b and one over c are each less than one over six.

Thirty-six has five factor pairs. Add six back to each number, and there are our five triples!

When a is four, the same steps give b minus four, times c minus four, equals sixteen.

Sixteen has three factor pairs, so three triples. Five and six still give one each. Ten again!

Equal factors, like six times six, make b equal c. So those triples get three orders, not six.

Pick the list when it's short. Pick factor pairs when the list gets long.

## Common traps

Choice A, ten, stops at the sorted list. But here, order matters.

Choice B, thirty, is three orders for every triple. But three different numbers have six orders.

Choice C, forty-three, leaves out the triple three, twelve, twelve.

Choice D, forty-five, misses six, six, six. All three CAN be equal!

## Your turn: a whole pizza

Your turn! Three friends share a WHOLE pizza, so the fractions add to one. How many ordered triples work?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Sort first. If the smallest number were four or more, we'd get at most three over four. Too small!

And one over one is the whole pizza already. So the smallest is two or three.

Two leaves one half. The next number is three or four: three goes with six, and four goes with four.

Three leaves two over three. No slice can beat one over three now, so both others are three.

Now the orders: six for two, three, six. Three for two, four, four. One for three, three, three.

Six plus three plus one is ten ordered triples!

## Recap

The big idea: sort first. The smallest number makes the biggest slice, so it can't go far.

Then count the orders: six if all different, three with a matching pair, one if all the same.

Happy solving!
