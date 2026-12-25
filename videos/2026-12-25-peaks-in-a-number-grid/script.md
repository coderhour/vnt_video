# How Many Peaks in a Random Grid? | AMC 10-Style Level 4

## The question

The tempting answer is sixteen over five. It's wrong!

The trap hides at the edges of this grid.

Hi, I'm Vantee.

The numbers one to sixteen are placed at random in a four by four grid, one in each square.

A square is a peak if its number is larger than that of every square sharing a side with it.

What is the expected number of peaks?

Squares that share a side are neighbors. A peak has to beat ALL of its neighbors.

This six in the corner is a peak! It only has to beat a three and a four.

But this fifteen is not a peak, because sixteen sits right next door.

This board has four peaks. Another shuffle may have more or fewer. We want the average.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One square at a time

A whole grid is a lot to watch. So let's watch just ONE square, a corner.

A corner has two neighbors. So three squares compete: the corner and its two neighbors.

Say the numbers five, nine and twelve land there. The corner is a peak only if it gets the twelve.

The shuffle has no favorites. The twelve is equally likely to land in any of the three squares.

So the corner gets it one time in three. Any other three numbers work the same way.

That means a corner is a peak with chance one third.

Next, an edge square that isn't a corner. It has three neighbors, so four squares compete.

It holds the largest of those four numbers with chance one fourth.

A middle square has four neighbors, so five squares compete. Its chance is one fifth.

See the pattern? Count the neighbors, then add one for the square itself.

How many squares of each kind? There are four corners and four middle squares.

Each side has two more squares between its corners. Four sides, two each: eight edge squares.

Now give a square one point when it's a peak, and zero points when it's not.

A corner gets its point one time in three, so on average it scores one third.

The number of peaks is the total of all the points. So its average is all the averages added up.

A peak's neighbor can never be a peak too. But we can still add, because every peak is still one point.

Four corners, one third each: that makes four thirds.

Eight edge squares, one fourth each: that makes two.

Four middle squares, one fifth each: that makes four fifths.

Turn them all into fifteenths: twenty, plus thirty, plus twelve.

So the expected number of peaks is sixty-two over fifteen. Choice D!

## Solution 2: Picture sixty boards

Want to skip the fractions? Picture sixty shuffled boards.

Why sixty? Because three, four and five all divide it evenly.

On average, one corner is a peak on twenty of those boards. Four corners give eighty peaks.

One edge square is a peak on fifteen boards. Eight of them give one hundred twenty peaks.

One middle square is a peak on twelve boards. Four of them give forty-eight peaks.

Add them all: two hundred forty-eight peaks on sixty boards.

Divide the top and bottom by four, and we get sixty-two over fifteen again!

Pick this way when the fractions look messy. It's the same idea, in whole numbers.

## Common traps

Choice B, sixteen over five, gives all sixteen squares a chance of one fifth.

But only the middle squares have four neighbors. Corners and edges have fewer, so they win more often.

Choice C fixes the corners, but gives the edge squares one fifth. They have three neighbors, not four.

Choice E uses one half, one third and one fourth. It forgets to count the square itself.

Choice A counts squares that touch only at a corner as neighbors.

Look at this thirteen. The sixteen touches it only at a corner, so thirteen is still a peak.

## Your turn: a variant

Your turn, with a twist! The numbers one to nine are placed at random in a three by three grid.

A square is a valley if its number is SMALLER than that of every square sharing a side with it.

What is the expected number of valleys?

Pause the video, and count the neighbors with care!

*(Pause and try it: 5 s countdown)*

Smallest works like largest. Each competing square is equally likely to hold the smallest number.

Four corners, with two neighbors each: four times one third is four thirds.

Four edge squares, with three neighbors each: four times one fourth is one.

One middle square, with four neighbors, adds one fifth.

In fifteenths, that's twenty plus fifteen plus three. We get thirty-eight over fifteen!

## Recap

To find an expected count, find the chance for each single square, then add the chances.

And when squares compete, don't forget to count the square itself.

Next time a grid looks too big, start with one square. You have got this!
