# Which Values Can k Take in This Grid? | AMC 10 Number Theory

## The question

Nine numbers, six sums. Could exactly five of the sums be odd? Lock in a guess!

The numbers one to nine go in a three by three grid, one in each square.

Let k be the number of rows and columns, out of all six, whose sum is odd.

How many different values can k take?

Hi, I'm Vantee.

Each row adds to a sum, and so does each column. That's six sums in all.

The number of odd sums is k. Move the numbers around, and k can change.

So we don't want the biggest k. We want to know how many values of k can really happen.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the odd numbers

Welcome back! First, a smaller question. When is the sum of three numbers odd?

Adding an even number never changes odd or even. So only the odd numbers matter.

Two odds make an even. So a line is odd when it holds one odd number, or three.

Like one plus two plus four, which is seven. Just one odd number, so the sum is odd.

From one to nine, the odds are one, three, five, seven and nine. That's five odds to place.

An even line holds zero or two odds. Zeros and twos never add up to five, so some row is odd.

What about exactly two odd rows? Two odd counts plus an even count make an even total. Not five!

So one or three rows are odd. The columns share out the same five odds.

That means one or three columns are odd, too.

Add the two counts. One or three, plus one or three, can only make two, four or six.

So k is always even. Exactly five odd sums can never happen!

But be careful. We've ruled values out. We still need a real grid for each one that's left.

First, k equals two. Write one to nine in order, row by row.

Only the middle row and column, both fifteen, are odd.

Next, k equals four. Put one, three and five on top, seven under the one, and nine in the bottom middle.

The evens fill the gaps: two and four in the middle row, six and eight in the bottom row.

Rows: nine, thirteen, twenty-three. Columns: fourteen, fourteen, seventeen. Four odd sums!

Last, k equals six. In the bottom row, swap the six and the nine.

Rows: nine, thirteen, twenty-three. Columns: seventeen, eleven, seventeen. All six are odd!

So k can be two, four or six. That makes three different values! Choice C.

## Solution 2: use the grand total

Here's another way to rule values out. This time, we add up the whole grid.

Add the three row sums, and you've added every number from one to nine. That's forty-five.

Forty-five is odd. An odd total needs an odd count of odd parts. So one or three rows are odd.

The three column sums make forty-five too, because they use the same nine numbers.

Same for the columns. One or three, plus one or three, is always even: two, four or six.

The three grids we built show that each of those values happens. Three values again!

When would you pick this way? When you know the total of the whole grid.

## Common traps

Choice E, seven, is what you'd get if you counted every number from zero to six.

But one, three and five are odd, so k skips them. And zero can't happen either.

Choice D, four, is what you'd get if you counted zero along with two, four and six.

Zero is even, but five odds always leave at least one odd row. So k is never zero.

Choice A, one, is what you'd get if you found a grid with two odd sums, and stopped there.

Choice B, two, is what you'd get if you found two and four, but never tried for six.

So do both jobs. Rule out what can't happen, then build a grid for everything that's left.

## Your turn: a smaller grid

Your turn! Put the numbers one to six in a grid with two rows and three columns.

Now k counts the odd sums out of all five. How many different values can k take?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The smaller grid: the answer

One to six add up to twenty-one, which is odd. So exactly one of the two rows is odd.

The three column sums make twenty-one too. So one or three columns are odd.

One plus one is two, and one plus three is four. So k can only be two or four.

Now build them. Put one, two, three on top, and four, five, six below.

Rows: six, fifteen. Columns: five, seven, nine. Four odd sums!

Next, put one, five, two on top, and three, four, six below.

Rows: eight, thirteen. Columns: four, nine, eight. Two odd sums!

Both values happen. So the answer is two different values!

## Recap

The big idea: a line's sum is odd exactly when it holds an odd number of odd numbers.

To count possible values, rule out what can't happen, then show that the rest can.

See you at the next one!
