# Will It Catch a Corner? 4×4 Grid | AMC 10 Probability

## The question

Pick a random rectangle in this grid. Will it catch a corner, or miss?

Make your guess now!

Hi, I'm Vantee.

Here's a four by four grid of unit squares. The four corner squares are shaded.

A rectangle is chosen at random from all the rectangles in the grid. Squares count too.

What is the probability that it contains at least one of the four corner squares?

Is it nine over twenty-five, forty-seven over one hundred, or forty-nine over one hundred?

Or is it thirteen over twenty-five, or sixteen over twenty-five?

The sides sit on the grid lines. At least one corner means one, two, or even more of them.

So we need two counts: all the rectangles, and the ones that catch a corner.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: corner by corner

Welcome back! Every rectangle sits between two of the five up-and-down lines.

Pair each line with the lines to its right: four, plus three, plus two, plus one. Ten pairs.

The five across lines make ten pairs too. Ten times ten is one hundred rectangles.

Now the catchers. Which rectangles contain the top-left corner square?

The left side and the top side are stuck on the edges of the grid.

The right side has four places to go, and so does the bottom. Four times four is sixteen.

Every corner works the same way. Sixteen for each of the four corners adds up to sixty-four.

But a rectangle with two corners got counted twice! So let's check all six pairs of corners.

To hold both top corners, a rectangle can only move its bottom side. That's four rectangles.

Each edge of the grid has a pair like that. Four edges, four rectangles each: sixteen.

The other two pairs are diagonal. Only the whole grid holds both corners, so that's one each.

Sixteen plus two is eighteen. Sixty-four minus eighteen is forty-six.

Are we done? Let's test the whole grid. It holds all four corners.

We counted it four times, then took it away six times, once for each pair. That's minus two!

So keep going. There are four groups of three corners. Only the whole grid holds each one: add four.

Last, the group of all four corners. Again, only the whole grid: take away one.

Now test it again. Four, minus six, plus four, minus one. The whole grid counts exactly once!

Forty-six plus four, minus one, is… forty-nine!

The probability is forty-nine over one hundred, choice C. Fifty-one miss, so a miss is more likely, by a whisker!

## Solution 2: rows times columns

Here's a quicker way. Every rectangle is a block of rows crossed with a block of columns.

Each corner square sits in an outside row AND in an outside column.

So a rectangle catches a corner exactly when BOTH of its blocks reach the outside.

Say the rows reach the bottom and the columns reach the right. They cross at a corner square!

Let's count row blocks. There are ten, one for each pair of across lines.

Which ones stay inside? Row two alone, row three alone, or both together. Just three.

Ten minus three leaves seven row blocks that reach the top row or the bottom row.

Columns work the same way, so seven again. Seven times seven is forty-nine, out of one hundred!

When would you pick this one? When rows and columns can be chosen separately.

## Common traps

Let's write every choice over one hundred, so we can see the counts.

Choice E: sixty-four adds up the four corners, but never fixes the overlaps.

Choice A: thirty-six is what's left if you take that sixty-four away from one hundred.

It's also how many rectangles have exactly one corner. But at least one includes the bigger ones too!

Choice B: forty-seven is what you'd get if you put the whole grid back only once.

It was at minus two, so it must come back three times to count once.

Choice D: fifty-two is what you'd get if you fixed only the twelve rectangles with exactly two corners.

The whole grid would still be counted four times. Take away three more: forty-nine!

## Your turn: a new grid

Your turn! This grid has three rows and five columns, and a rectangle is chosen at random.

What is the probability that it contains at least one of the four corner squares?

Pause the video, work it out, then comment your answer!

*(Pause and try it: 5 s countdown)*

Row blocks first. Four across lines make three, plus two, plus one: six blocks.

Only the middle row alone stays inside. So five row blocks reach the outside.

Six up-and-down lines make five, plus four, plus three, plus two, plus one: fifteen column blocks.

Six of those stay inside the middle three columns. Fifteen minus six is nine.

Five times nine is forty-five catchers. Six times fifteen is ninety rectangles in all.

Forty-five over ninety is… one over two! Catch or miss, it's a perfectly fair bet.

## Recap

The big idea: add the singles, take away the pairs, add back the triples, take away the group of four.

Or sort by rows and columns, so nothing ever gets counted twice.

Now go try the variant again without me!
