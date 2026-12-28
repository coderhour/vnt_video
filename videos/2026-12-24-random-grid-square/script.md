# Is a Random Rectangle a Square? | AMC 8 Probability

## The question

Pick any rectangle in this grid. How often is it a square?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a six by six grid of small squares is drawn.

One rectangle with sides on the grid lines is picked at random, each one equally likely.

What's the probability that it's a square? Here are the choices.

Any size works, from one small square to the whole grid. And squares count as rectangles.

We want the fraction of all those rectangles that are squares.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count both kinds

Welcome back! First, where can a rectangle's width go?

A rectangle's left and right sides sit on two of the seven upright grid lines.

A width of six fits one way. A width of five, two ways. Each step down adds one more way.

One plus two plus three plus four plus five plus six: twenty-one places for the width.

Heights work the same way, and any width goes with any height.

Twenty-one times twenty-one: four hundred forty-one rectangles.

Now the squares. One by one: six spots across, six down. Thirty-six.

A two by two square fits five spots across and five down. Twenty-five.

Each size up loses one more spot each way: sixteen, nine, four, and one for the whole grid.

Add all six sizes, and we get ninety-one squares.

So the probability is ninety-one over four hundred forty-one.

Seven divides both numbers. Simplify, and the answer is

Thirteen over sixty-three. Choice C!

## Solution 2: match the height

Here's another way: pick the width first, then ask if the height matches.

How often is the width one? Look at the seven upright lines again.

Each line pairs with six others. Seven times six is forty-two, but that counts every pair twice. So twenty-one pairs.

Six of those pairs are next-door lines. So width one has chance six over twenty-one.

The height is picked separately, and must be one too. Six over twenty-one, times itself: thirty-six over four hundred forty-one.

Five pairs are two apart. So for two by two: five over twenty-one, times itself. Twenty-five over four hundred forty-one.

Keep going to six, and add. The tops are thirty-six, twenty-five, sixteen, nine, four and one: ninety-one again!

When would you pick this one? When two random picks have to match, take one value at a time.

## Common traps

Choice A, four over forty-nine, is what you'd get if you only counted the one by one squares.

That's thirty-six over four hundred forty-one. But bigger squares count too!

Choice B, one over six, is what you'd get if all six widths and all six heights were equally likely.

But a width of one fits in six places, and a width of six fits in only one.

Choice D, eleven over forty-five, is what you'd get if you used six lines each way instead of seven.

That's a five by five grid: fifty-five squares out of two hundred twenty-five rectangles.

Choice E, ninety-one over two hundred twenty-five, mixes the two grids up.

Its squares come from the six by six grid, but its rectangles come from the five by five.

## Your turn: a 5 by 4 grid

Your turn! This grid isn't square: five small squares across, and four down.

One rectangle is picked at random, each one equally likely. What's the chance it's a square?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## 5 by 4 grid: the answer

Widths: one plus two plus three plus four plus five, fifteen places. Heights: one plus two plus three plus four, ten.

Fifteen times ten is one hundred fifty rectangles.

One by one squares: five across, four down, twenty. Two by two: four across, three down, twelve.

Three by three: three across, two down, six. Four by four: two across, one down, two.

Five by five won't fit, because the grid is only four tall. So that's forty squares.

Forty over one hundred fifty. Divide both by ten, and the answer is

Four over fifteen!

## Recap

The big idea: count the squares, count all the rectangles, then divide.

Rectangles come from pairs of lines. Squares go size by size, losing one spot each way.

Find a tiled wall today, and look for squares of every size. Happy square spotting!
