# Four 0s and 1s. How Many Next Values? | AMC 10 Polynomials

## The question

This curve hits one, zero, one, zero.

Its very next value is negative seven!

Here's the AMC 10-style question. A polynomial P of x has degree at most three.

P of zero, P of one, P of two and P of three are each equal to zero or one.

How many different values can P of four take?

Is it six, eight, nine, twelve, or sixteen?

Hi, I'm Vantee.

Think of four switches. Each one is off, for zero, or on, for one.

Two settings for each switch makes two times two times two times two, or sixteen settings.

We want the different results at x equals four. Two settings might give the same one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a difference table

Welcome back! Let's warm up with the cubes: zero, one, eight, twenty-seven, sixty-four.

Subtract neighbors, and you get one, seven, nineteen, thirty-seven.

Subtract again: six, twelve, eighteen. Once more: six and six. The third row is constant!

That's no accident. When you subtract neighbors, the top power cancels, so the degree drops.

So for any polynomial of degree at most three, the third row is constant.

Now do the same with our five values, P of zero up to P of four.

Row two starts with P of two, minus two P of one, plus P of zero.

Row three starts with P of three, minus three P of two, plus three P of one, minus P of zero.

Next to it is P of four, minus three P of three, plus three P of two, minus P of one.

The third row is constant, so those two are equal. Now solve for P of four by itself.

P of four equals four P of three, minus six P of two, plus four P of one, minus P of zero.

So each switch has a weight: negative one, four, negative six, and four.

Add the weights of the switches that are on. That total is P of four.

Start with negative one and negative six. They make zero, negative one, negative six, or negative seven.

Now the two fours. Together they add zero, four, or eight.

Add four to our row: four, three, negative two, negative three.

Add eight to our row instead: eight, seven, two, one.

Three rows of four, and no number repeats. The answer is choice D: twelve!

## Solution 2: building blocks

Here's another way. Build the polynomial from four blocks, one for each switch.

The block for x equals one must be one there, and zero at zero, two and three.

Zeros give factors. So multiply x, x minus two, and x minus three.

At x equals one, that makes two. We need one, so divide by two.

At x equals four, it's four times two times one, all over two. That makes four, the weight we found!

Build the other three blocks the same way. Their weights are negative one, negative six and four.

Add up the blocks that are on, and you hit any setting you like. So all sixteen settings work.

Could two polynomials share a setting? Their difference would be zero at four places.

Degree at most three allows only three zeros, unless it's zero everywhere. So there's just one.

Now hunt for repeats. Switch one and switch three both weigh four, so they're twins.

If just one twin is on, swap it for the other. P of four stays the same.

The other two switches have four settings, so that's four repeats.

Any more? Zero, negative one, negative six and negative seven never differ by four or eight. So no more repeats.

Sixteen minus four is twelve. It matches!

Pick the table when the x values are evenly spaced. Blocks work even when they aren't.

## Common traps

Choice E, sixteen, counts settings, not values. The twins make four repeats.

Choice B, eight, is the largest value of P of four. We want how many values there are.

Choice A, six, is what you'd get with the rule for degree at most two. Degree three needs one more weight.

Choice C, nine, is what you'd get with one, three, three, one. That's row three without its minus signs.

## Your turn: a variant

Your turn! Now the degree is at most two, and P of zero, P of one and P of two are each zero, one, or two.

How many different values can P of three take?

Pause here, and find the weights first!

*(Pause and try it: 5 s countdown)*

For degree at most two, row two is constant. So its two entries are equal.

That gives P of three equals three P of two, minus three P of one, plus P of zero.

P of two minus P of one runs from negative two to two. Times three, that's negative six, negative three, zero, three, or six.

Then add P of zero: zero, one, or two. That fills in every gap, from negative six to eight.

Five groups of three makes fifteen different values!

## Recap

If a polynomial has degree at most three, four values in a row decide the next one.

Find the weights with a difference table. Then count different totals, not settings.

Keep that pencil moving!
