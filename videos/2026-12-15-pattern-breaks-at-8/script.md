# Think P(8) Is 1/8? Nope! | AMC 10 Polynomial Problem

## The question

Think it's one over eight? It's wrong.

A pattern can hold six times and still break.

P of x is a polynomial of degree at most five.

P of k equals one over k, for k equals one through six.

What is P of eight?

Choice A: negative seven over eight. Choice B: negative three over four.

Choice C: one over eight. Choice D: three over four. Choice E: one.

Hi, I'm Vantee.

So P matches one over x at six points: one, two, three, four, five and six.

But P is a polynomial, and one over x is not. We need P at eight.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a difference table

Let's use a tool made for polynomials: a difference table.

Take the squares: one, four, nine, sixteen, twenty-five.

Subtract neighbors: three, five, seven, nine.

Subtract again: two, two, two. That row is constant!

Degree two gives a constant second row. Degree five gives a constant fifth row.

Fractions are messy, so let's multiply every value by sixty.

That makes sixty times P of k equal to sixty, thirty, twenty, fifteen, twelve and ten.

First row: negative thirty, negative ten, negative five, negative three, negative two.

Second row: twenty, five, two, one.

Third row: negative fifteen, negative three, negative one.

Fourth row: twelve and two. Fifth row: just negative ten.

That negative ten is our constant, so we can extend the table.

Put another negative ten in the fifth row, then build back up.

Two minus ten is negative eight. Negative one minus eight is negative nine.

One minus nine is negative eight. Negative two minus eight is negative ten.

Ten minus ten is zero. So sixty times P of seven is zero!

A surprise already: P of seven is zero, not one over seven.

One more column. Negative eight minus ten is negative eighteen.

Then negative twenty-seven, negative thirty-five, and negative forty-five.

So sixty times P of eight is negative forty-five.

P of eight is negative forty-five over sixty, which is negative three over four.

The answer is B!

## Solution 2: the x P(x) − 1 trick

Here's a faster way. At each k, k times P of k is one.

So x times P of x, minus one, is zero at all six points.

Call it Q of x. Times x adds one to the degree, so it's at most six.

It has six roots. Each root gives a factor, and there's only room for six.

So Q of x is a number c, times x minus one, up to x minus six.

To find c, put in x equals zero. Q of zero is negative one.

Negative one times negative two, up to negative six, is positive seven hundred twenty.

So seven hundred twenty c is negative one. c is negative one over seven hundred twenty.

Now put in x equals eight. Seven times six, down to two, makes five thousand forty.

Five thousand forty over negative seven hundred twenty is negative seven.

So eight times P of eight, minus one, is negative seven. Eight times P of eight is negative six.

P of eight is negative three over four. Same answer!

Pick this trick when x times P of x is the same at every point you know.

## Common traps

Choice C, one over eight, is what you'd get by trusting the pattern. Past six, P and one over x split apart.

Choice A, negative seven over eight, is negative seven divided by eight. It forgets to add the one back.

Choice E, one, is what you'd get with c as positive one over seven hundred twenty.

Choice D, three over four, is what you'd get if you drop the final minus sign.

## Your turn

Your turn! Now P has degree at most four.

P of k equals one over k, for k equals one through five. Find P of six.

Pause the video and try it. Watch the sign of c!

*(Pause and try it: 5 s countdown)*

Q of x is x times P of x, minus one. This time it has five roots.

At zero, five negatives give negative one hundred twenty, so c is one over one hundred twenty.

At six, five times four, down to one, is one hundred twenty.

So Q of six equals one. Then six times P of six is two, and P of six is one over three.

## Recap

When P of k is one over k, look at x times P of x, minus one.

Your points become its roots, and x equals zero gives the constant.

Keep exploring, and I'll see you next time!
