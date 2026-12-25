# 190 Dots Inside: How Big Is It? | AMC 10 Pick's Theorem

## The question

The tempting answer is nineteen.

It's wrong, and the trap is one little row of dots.

This AMC 10-style triangle has corners at zero, zero; n, one; and one, n.

Here n is a whole number bigger than one.

Exactly one hundred ninety points with integer coordinates lie strictly inside. What is n?

Is it nineteen, twenty, twenty-one, twenty-eight, or thirty-eight?

Hi, I'm Vantee.

Think of those points as dots on graph paper. Dots on the edges don't count.

A bigger n makes a bigger triangle, with more dots. Which n gives exactly one hundred ninety?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count in slanted rows

Welcome back! Let's start small, with n equals six, and look at the edges.

The bottom edge climbs only one unit in six steps. It reaches height one right at its end.

So inside dots have height at least one, and any such dot before that end is above this edge.

Swap x and y, and the left edge works the same way. So x and y are both at least one.

Now look at the long edge. At both of its ends, x plus y is seven. So it's the line x plus y equals seven.

Inside dots must have a smaller sum: two, three, four, five or six.

Let's count along those slanted rows. Sum two has one dot: one, one.

Sum three has two dots. Then three, four and five dots.

One plus two plus three plus four plus five is fifteen dots inside.

Look at the last row: n is six, but that row has only five dots.

It works for every n. The rows go one, two, three, all the way up to n minus one.

Two copies of this staircase make a rectangle: n minus one rows, with n dots in each.

So the number of inside dots is half of n times n minus one.

Set that equal to one hundred ninety. Then n times n minus one is three hundred eighty.

We need two neighbors that multiply to three hundred eighty. Twenty times twenty is four hundred: a bit too big.

Twenty times nineteen is three hundred eighty! The bigger neighbor is n.

So n is twenty. That's choice B!

## Solution 2: Pick's theorem

Here's a second way. Put the triangle in an n by n square, and cut off the extra pieces.

The two thin triangles have area n over two each. Together, that's n.

The corner triangle has two legs of n minus one. Its area is n minus one, squared, over two.

Take them all away, and the area left is n squared minus one, all over two.

Next, the dots on the edges. The long edge has one dot for each x from one to n. That's n dots.

The two short edges pass no dots between their ends. So we add just the corner zero, zero.

That makes n plus one edge dots.

Pick's theorem says: area equals the inside dots, plus half the edge dots, minus one.

Put in our area, one hundred ninety inside dots, and n plus one edge dots.

Double everything: n squared minus one equals three hundred eighty, plus n plus one, minus two.

Tidy up: n squared minus n is three hundred eighty. So n is twenty again!

Use Pick's theorem when the dots don't line up in neat rows.

## Common traps

Choice A: nineteen is the number of dots in the last row. But that row has n minus one dots.

With n equal to nineteen, the rows stop at eighteen. That's only one hundred seventy-one dots.

Choice C: twenty-one is the number of dots on the edges, n plus one. The question asks for n.

Choice D: twenty-eight gives three hundred seventy-eight dots inside. That's almost double!

Choice E: thirty-eight times ten is also three hundred eighty.

But thirty-eight and ten aren't neighbors, and we need n times n minus one.

## Your turn: a variant

Your turn! Same kind of triangle: zero, zero; n, one; and one, n.

This time count the dots inside AND on the edges. Together there are sixty-seven. What is n?

Pause the video and see if you can find it!

*(Pause and try it: 5 s countdown)*

Set aside the corner zero, zero. That leaves sixty-six dots, all in slanted rows.

Now the long edge counts too, and it's a row of n dots. So the rows go from one up to n.

One plus two, all the way up to n, is n times n plus one, divided by two.

So n times n plus one is one hundred thirty-two, which is eleven times twelve.

This time n is the smaller neighbor. So n is eleven!

## Recap

When dots fill a slanted triangle, count them in slanted rows, and check how long the last row is.

Or let Pick's theorem turn the area and the edge dots into the inside dots.

Now go try the variant again without me!
