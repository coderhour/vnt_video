# Two 1s in Every Row and Column

## The question

Four kids each walk the dog twice.

Each day gets two walkers. How many schedules?

Write a one for a walk and a zero for a day at home. Here's the puzzle, AMC 10-style.

Each square of a four by four grid is filled with a zero or a one,

so that every row and every column has exactly two ones.

How many fillings are possible?

Choice A: thirty-six. B: forty-eight. C: eighty-four. D: ninety. E: ninety-six.

Hi, I'm Vantee.

Each row holds two ones, and each column holds two ones.

We count every grid that follows both rules at once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Row by row

Let's build the grid one row at a time.

The top row picks two of the four columns.

There are six ways to do that. Here they are.

Now the key question: how does row two overlap row one?

It can use the same two columns, share none, or share just one.

Case one: row two uses the same two columns.

Those two columns are now full.

So rows three and four must both use the other two columns.

That's forced. Just one way.

Case two: row two shares no column with row one.

Now every column has a single one, and needs one more.

Row three can pick any two columns: six ways.

Row four takes the two columns that are left. So six ways in all.

Case three: row two shares exactly one column.

It keeps one of row one's columns: two choices.

It adds one of the two empty columns: two choices. That's four possible second rows.

Now count each column: one is full, one is empty, two are half full.

The empty column needs two ones, so rows three and four BOTH use it.

Each half-full column needs one more. Row three picks which: two ways.

Then row four is forced. So this case gives four times two, eight.

For each top row, one plus six plus eight makes fifteen.

Six top rows times fifteen is ninety.

That's ninety grids, or ninety dog-walk schedules. Choice D!

## Solution 2: Top half, bottom half

Here's a second way: cut the grid into a top half and a bottom half.

Count the ones in each column of the top half.

A column with two on top needs zero below. One needs one. Zero needs two.

So the top half's counts tell the bottom half exactly what it needs.

Counts of two, two, zero, and zero: six column orders.

Both top rows use the two full columns, and both bottom rows use the other two.

So one top and one bottom. That's six.

Counts one, one, one, one: the first top row is any of six.

Then the second top row must take the other two columns. Six tops.

Six bottoms the same way, so that's thirty-six.

Counts two, one, one, zero: four spots for the two, then three for the zero: twelve orders.

Both top rows use the full column. Which row gets which half-full column? Two ways.

Two tops, and two bottoms the same way. Twelve times two times two is forty-eight.

Six plus thirty-six plus forty-eight is ninety again!

When would you pick this one? When two halves must fit together like puzzle pieces.

## Common traps

Thirty-six is only case two: six top rows times six.

Forty-eight is only case three: six top rows times eight.

Eighty-four adds those two but forgets case one, the same two columns.

If you counted case one twice, by swapping rows three and four, you'd get ninety-six.

But those two rows are identical, so the swap makes the same grid.

## Your turn: a variant

Your turn! Same rules on a three by three grid: two ones in every row and column.

How many fillings? Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The top row picks two of three columns: three ways.

Row two can't copy row one: then row three would need two ones in one column.

So row two shares one column: two ways. Then row three is forced.

Three times two is six fillings.

## Recap

To count grids with fixed row and column totals, split on how two rows overlap.

That overlap decides what's left for every other row.

See you at the next one!
