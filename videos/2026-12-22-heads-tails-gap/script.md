# 10 Coin Flips: Expected Heads-Tails Gap | AMC 10 Probability

## The question

Flip ten coins. A five-five tie is the likeliest result.

Yet that's less than one in four!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: ten fair coins are flipped.

D is the number of heads minus the number of tails, made positive.

What is the expected value of D?

Choice A, three hundred fifteen over two hundred fifty-six. Choice B, sixty-three over thirty-two.

Choice C, three hundred fifteen over one hundred twenty-eight. Choice D, five over two. Choice E, three hundred fifteen over sixty-four.

So D is the gap between heads and tails. Six heads and four tails give a gap of two.

The expected value is the average gap, over many, many rounds of ten flips.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Make a Table

Let's make a table, with one row for each number of heads.

With k heads, there are ten minus k tails.

So the gap is two k minus ten, made positive. Zero heads gives ten. Five heads gives zero.

How many ways give exactly k heads? That's ten choose k, from Pascal's triangle.

Row ten reads one, ten, forty-five, one hundred twenty, two hundred ten, two hundred fifty-two, then back down.

All together, that's two to the tenth: one thousand twenty-four equally likely results.

Notice the table is symmetric. Four heads and six heads both give a gap of two.

Five heads add nothing, since their gap is zero.

So let's add up the side with six to ten heads, then double it.

Six heads: a gap of two, times two hundred ten ways, is four hundred twenty.

Seven heads: a gap of four, times one hundred twenty, is four hundred eighty.

Eight heads: a gap of six, times forty-five, is two hundred seventy.

Nine heads: eight times ten is eighty. Ten heads: ten times one is ten.

That side adds up to one thousand two hundred sixty.

Double it for the other side: two thousand five hundred twenty.

The average gap is two thousand five hundred twenty over one thousand twenty-four.

Divide the top and bottom by eight: three hundred fifteen over one hundred twenty-eight.

That's choice C, just under two and a half!

## Solution 2: Watch the Ties

Now a sneaky second way. Flip the coins one at a time, and watch the gap.

Say heads lead by three. The next flip makes the gap four, or two.

Up one or down one, each half the time. On average, no change!

But when the score is tied, the next flip ALWAYS makes the gap one.

So the average gap grows only at ties, by one for each tie.

So add up the chance of a tie just before each of the ten flips.

A tie needs an even number of flips so far: zero, two, four, six or eight.

Before the first flip, it's tied for sure. That's a chance of one.

After two flips: heads-tails or tails-heads. Two out of four.

After four, six and eight flips, count the ties with the middle numbers of Pascal's triangle.

Six over sixteen, twenty over sixty-four, and seventy over two hundred fifty-six.

Put them over two hundred fifty-six: two hundred fifty-six, one hundred twenty-eight, ninety-six, eighty and seventy.

They add up to six hundred thirty over two hundred fifty-six.

Divide both by two: three hundred fifteen over one hundred twenty-eight. Same answer!

When would you pick this way? When the flips come one at a time, or the table gets huge.

## Common traps

Let's check every wrong choice against our total of two thousand five hundred twenty.

Choice A, three hundred fifteen over two hundred fifty-six, is exactly half the answer.

You'd get it by measuring how far the heads are from five, or by forgetting to double.

Choice E, three hundred fifteen over sixty-four, is twice the answer. That's doubling one time too many.

Choice B, sixty-three over thirty-two, means a total of two thousand sixteen. That's not ours.

Choice D, five over two, means two thousand five hundred sixty. Close, but forty too many.

## Your turn: a variant

Your turn! Flip EIGHT fair coins. What's the expected gap between heads and tails?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Use the ties! Before flips one, three, five and seven, the tie chances are

one, two over four, six over sixteen, and twenty over sixty-four.

In sixty-fourths: sixty-four, thirty-two, twenty-four and twenty. That's one hundred forty over sixty-four.

Simplify: thirty-five over sixteen. The table method agrees, if you want to check!

## Recap

Recap: list the gaps with Pascal's triangle, use the symmetry, and divide by the total.

Or count the ties: the expected gap equals the expected number of ties before the last flip.

See you at the next one!
