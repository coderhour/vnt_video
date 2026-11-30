# Midpoint on a Dot: 16 Grid Points | AMC 8-Style Level 5

## The question

Lucas taps two dots on this grid. Does their halfway point land on a dot?

Hi, I'm Vantee.

Today's AMC 8-style puzzle uses sixteen points. Each coordinate, x and y, is zero, one, two or three.

Two different points are picked at random.

What's the chance their midpoint has whole-number coordinates?

One over eight, one over five, one over four, three over ten, or one over three?

The midpoint is the halfway point. Its x is the two x-values added, then halved. Same for y.

Here, whole-number coordinates means the midpoint lands right on one of our sixteen dots.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fix the first tap

Welcome back! Let's look at x first. Half of a sum is whole only when the sum is even.

Even plus even is even. Odd plus odd is even too. But odd plus even is odd.

Say the x-values are one and three. They add to four, and half of four is two. A whole number!

Now try one and two. They add to three, and half of three is NOT whole.

So the two x-values must be the same kind: both even, or both odd. The same goes for y.

Let's color each dot by its kind: even or odd x, and even or odd y.

That makes four colors: even-even, even-odd, odd-even and odd-odd. Each color has exactly four dots.

The midpoint lands on a dot exactly when both points have the same color!

Now fix the first tap. Say Lucas taps the dot zero, zero, which is green.

Fifteen dots are left for the second tap. Which ones are green too?

Two, zero. Zero, two. And two, two. That's three good dots out of fifteen.

Wherever the first tap lands, its color has four dots. So there are always three partners.

Three over fifteen. Divide the top and bottom by three, and the chance is…

One over five!

## Solution 2: count every pair

Here's another way: count all the pairs. Sixteen choices for the first point, fifteen for the second.

Sixteen times fifteen is two hundred forty. But each pair got counted twice, so halve it: one hundred twenty.

Good pairs stay inside one color. Four dots make six pairs: four sides of a square, plus two diagonals.

Four colors times six pairs is twenty-four good pairs. Twenty-four over one hundred twenty is one over five again.

When would you pick this one? When the color groups have different sizes.

## Common traps

One over four? That's what you'd get if you let the second tap land on the same dot again.

Then four of the sixteen dots have the right color, and four over sixteen is one over four. But the points must be different.

One over three? That's what you'd get if you checked only x, with two different x-values.

Out of the six pairs from zero to three, only zero and two, and one and three, work. Two over six is one over three.

But y has to work too, and two different points can share the same x.

One over eight and three over ten? Every dot has the same number of partners out of fifteen.

But one over eight of fifteen isn't whole, and three over ten of fifteen is four and a half. No dot has half a partner!

## Your turn: a 3-by-3 grid

Your turn! Now x and y are each zero, one or two. That's nine points.

Pick two different points. What's the chance their midpoint has whole-number coordinates?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## 3-by-3 grid: the answer

Color the dots the same way. The four corners are even-even.

Even-odd and odd-even get two dots each. Odd-odd gets just one, the center.

The groups have different sizes, so let's count pairs, like Solution 2.

Four corners make six pairs. Each group of two makes one pair. The center has no partner.

That's six plus one plus one, eight good pairs. All pairs: nine times eight, halved, thirty-six.

Eight over thirty-six. Divide the top and bottom by four, and the chance is…

Two over nine!

## Recap

The big idea: a midpoint is whole exactly when x matches x and y matches y, in odd or even.

Sort the points into four groups, count the pairs inside each group, and divide by all the pairs.

Draw a dot grid, color it four ways, and test a few taps. Happy dot hopping!
