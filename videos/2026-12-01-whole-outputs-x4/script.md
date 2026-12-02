# Whole Outputs, Fraction Coefficient? | AMC 10 Polynomials

## The question

Whole-number outputs. How tiny can the x to the fourth coefficient be?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a polynomial P has degree at most four and real coefficients.

P gives an integer at x equals zero, one, two, three and four.

What is the smallest positive value its x to the fourth coefficient can have?

Choice A, one over forty-eight. Choice B, one over twenty-four. Choice C, one over twelve.

Choice D, one over six. Or choice E, one over four.

So we know five outputs, and every one is a whole number.

The coefficients do NOT have to be whole. They can be fractions.

We want the x to the fourth coefficient as small as possible, but still above zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a difference table

Welcome back! Let's use a strategy called a difference table.

x to the fourth alone gives zero, one, sixteen, eighty-one, two hundred fifty-six.

Subtract each pair of neighbors: one, fifteen, sixty-five, one hundred seventy-five.

Subtract again: fourteen, fifty, one hundred ten.

Again: thirty-six, sixty. One last time leaves a single number, twenty-four.

Twenty-four is four times three times two times one. We call that four factorial.

Now x cubed: zero, one, eight, twenty-seven, sixty-four.

Its third row is six, six. So its fourth row is zero.

Each row knocks the degree down by one. So x cubed and everything lower is zero by row four.

Now let P be c times x to the fourth, plus lower terms.

Scaling scales every row, and sums add row by row. So P's last number is twenty-four c.

But P's outputs are whole numbers, and whole minus whole is whole.

So twenty-four times c is a whole number. It's positive, so it's at least one.

That means c is at least one over twenty-four.

Can we hit it exactly? We need a last number of exactly one.

Use outputs zero, zero, zero, zero, one. The table ends in one!

That's x, times x minus one, times x minus two, times x minus three, all over twenty-four.

It's zero at zero, one, two and three. At four, it's twenty-four over twenty-four, which is one.

Its top coefficient is one over twenty-four. The answer is B!

## Solution 2: building blocks

Here's a second way: build P out of spikes.

A spike is zero at four of our points and exactly one at the fifth.

For the spike at two, multiply x, x minus one, x minus three and x minus four.

At x equals two, that's two times one times negative one times negative two. That's four.

So divide by four. This spike's top coefficient is one over four.

The five spikes have top coefficients one over twenty-four, minus one over six, one over four, minus one over six, one over twenty-four.

Now stack them: P of zero times the first spike, plus P of one times the second, and so on.

This stack matches P at all five points.

Their difference has degree at most four, yet five zeros. Only zero itself can do that.

So P's top coefficient is P of zero over twenty-four, minus P of one over six, and so on.

Over twenty-four, the top is P of zero, minus four P of one, plus six P of two, minus four P of three, plus P of four.

That's a whole number over twenty-four. If it's positive, it's at least one over twenty-four.

Both ways give twenty-four c. So this top IS the table's last number, written with P's.

When would you pick this one? When the points aren't evenly spaced, spikes still work.

## Common traps

Choice C, one over twelve, is what you'd get dividing by four times three, not four factorial.

Choice E, one over four, is what you'd get dividing by the degree, four.

Choice D, one over six, uses three factorial. That's the answer for a cubic, not a quartic.

Choice A, one over forty-eight, is too small. P's last row would be one over two. Not whole!

The hidden trap: whole-number outputs never force whole-number coefficients.

## Your turn: a variant

Your turn! A polynomial of degree at most three gives integers at x equals zero, one, two and three.

What is the smallest positive value of its x cubed coefficient?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

The table for x cubed at zero, one, two, three ends at six. That's three factorial.

So six times c is a positive whole number, and c is at least one over six.

x, times x minus one, times x minus two, all over six, hits it. The answer is one over six!

## Recap

Here's the big idea.

Take x from zero up to the degree, one step at a time.

Then the table's last row is the top coefficient times the degree factorial.

Whole-number outputs make that row a whole number, and that sets the smallest coefficient.

Happy solving!
