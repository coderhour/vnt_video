# No Doubles, No Triples: How Many Subsets? | AMC 10 Counting

## The question

Eight numbers from one to twelve hide a secret grid.

Doubling moves you right. Tripling moves you down.

Here's the question. Take the numbers one to twelve.

How many subsets have no number that is exactly two times, or three times, another one?

The empty set counts too. Here are your five choices.

Hi, I'm Vantee.

A banned pair is a number with its double, like four and eight.

Or a number with its triple, like three and nine.

But two and three together are fine. Neither is twice or three times the other.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Build the grid

Welcome back! Start at one and double to go right: one, two, four, eight.

Triple to go down: one, three, nine. Then three doubles to six and twelve.

Check the other down steps: two times three is six, four times three is twelve.

So every banned pair here sits side by side, or one above the other. Diagonals are fine.

What's left? Five and ten are a banned pair on their own.

Seven and eleven clash with nothing. Nothing doubles or triples to them, and their doubles pass twelve.

Five and ten give three ways: nothing, just five, or just ten. Seven and eleven, two ways each.

The groups never touch, so we multiply. The answer is the grid's count, times twelve.

## Solution 1: Cases on six

Let's count the grid. Six sits in the middle, so split into cases: six in, or six out.

If six is in, cross out its neighbors: two, three and twelve.

Left are one, four, eight and nine. Only four and eight still touch.

One: two ways. Nine: two ways. Four and eight: three ways. That's twelve sets with six.

Now six is out. Let's split again, this time on four.

If four is in, cross out two, eight and twelve.

Left is the chain one, three, nine. Five ways: nothing, any one of them, or one with nine.

If four is out, eight and twelve are free. Two ways each.

The rest is the chain two, one, three, nine. Nothing, or any one of the four. That's five.

Or a pair that doesn't touch: two and three, two and nine, one and nine. Eight ways.

So four out gives eight, times two, times two. Thirty-two.

Six out: five plus thirty-two, thirty-seven. Six in: twelve. So the grid has forty-nine.

Forty-nine times twelve is five hundred eighty-eight. The answer is B!

## Solution 2: Column by column

Here's a second way, with no clever cases. Walk the grid one column at a time.

First column: one, three, nine. Five ways, as we saw.

Second column: neither number, just two, or just six. Two and six can't go together.

Neither: all five ways work. Just two: one must be out, so three ways.

Just six: three must be out, so four ways.

Third column: four and twelve, never both. Neither: five plus three plus four, twelve.

Four needs two out: five plus four, nine. Twelve needs six out: five plus three, eight.

Next, the last column. Leave eight out: twelve plus nine plus eight, twenty-nine.

With eight, four must be out: twelve plus eight, twenty.

Twenty-nine plus twenty: forty-nine again!

When would you pick this one? On a bigger grid. Just keep a running tally.

## Common traps

Choice A, five hundred eighty-seven, is what you'd get leaving out the empty set. But it counts!

Choice C, six hundred ninety-six, is what you'd get treating nine as having no rule.

But nine is three times three. That lets in nine bad grid sets with both three and nine.

With three and nine both in, one and six are out. That leaves two, four, eight, twelve: four alone, or any mix of the other three. One plus eight, nine.

Forty-nine plus nine is fifty-eight. Times twelve, six hundred ninety-six.

Choice D, nine hundred sixty, is what you'd get using only the doubling rule.

Doubling chains give eight, five and three ways. Seven, nine and eleven, left alone, give eight. Multiply them all.

Choice E, four thousand ninety-six, is two to the twelfth. Every subset, no rule at all.

## Your turn: a variant

Your turn! Same rules, but for the numbers one to ten.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Twelve is gone, so the grid is one, two, four, eight, then three, six, then nine.

Tally the columns: five ways, then five, three and four, as before.

Column three is just four. Four out: twelve. Four in, so two out: five plus four, nine.

Then eight. Out: twelve plus nine, twenty-one. In: twelve. The grid has thirty-three.

Five and ten give three ways, seven gives two. Thirty-three times six: one hundred ninety-eight!

## Recap

Here's the big idea. Group the numbers that can clash, count each group, and multiply.

Inside a group, split into cases, or tally one column at a time.

See you at the next one!
