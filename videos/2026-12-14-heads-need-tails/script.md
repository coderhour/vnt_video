# 5 Coin Flips: Every Head Then a Tail? | AMC 8-Style Level 5

## The question

Fenna can pass this coin test without flipping a single head!

A fair coin is flipped five times.

What is the probability that every head is followed right away by a tail? Here are the choices.

Hi, I'm Vantee.

Five flips make two to the fifth, thirty-two rows, all equally likely.

And a row of all tails? It has no heads to break the rule, so it passes, just like Fenna said.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: glue the blocks

Welcome back! Every head needs a tail right after it, so let's glue the two together.

Heads, tails becomes one block, two flips long. Every other tail stands alone, one flip long.

Notice: every block ends in tails. So the last flip is always tails, as it must be.

Now a good row is just a string of blocks that fills five spots.

Let's sort the rows by how many glued blocks they use.

Zero glued blocks: five single tails. That's one row.

One glued block leaves three single tails. That's four blocks in a row.

The glued one can be first, second, third or fourth. Four rows.

Two glued blocks leave one single tail. It can go first, in the middle, or last. Three rows.

Three glued blocks would need six flips. Too long!

One plus four plus three is eight good rows, out of thirty-two. So the probability is…

One over four! Choice C.

## Solution 2: grow the rows

Here's another way: grow the good rows one flip at a time.

One flip: only tails works, one row. Two flips: tails, tails, or the glued block. Two rows.

A longer good row begins with a single tail, or else it begins with a glued block.

After a single tail, the rest can be any good row that is one flip shorter.

After a glued block, the rest can be any good row that is two flips shorter.

So add the two counts before!

Three flips: one plus two is three. Four flips: two plus three is five.

Five flips: three plus five is eight. Same as before!

When would you pick this one? For long rows, like twenty flips. Just keep adding.

## Common traps

Choice D, thirteen over thirty-two, is what you'd get if you only banned two heads in a row.

Thirteen rows pass that test. But five of them end in heads, with no tail after that last head.

Choice E, one over two, is what you'd get if you only checked that the last flip is tails.

Sixteen of the thirty-two rows end in tails. But heads, heads, tails, tails, tails still breaks the rule.

Choice A, five over thirty-two, is what you'd get if you had stopped the table one row early.

Five is the count for FOUR flips. But this coin is flipped five times.

Choice B, three over sixteen, is six over thirty-two.

That's what you'd get if you found only one row with two glued blocks: one plus four plus one.

But the single tail has three spots, so there are three such rows, not one.

## Your turn: two tails after each head

Your turn! Flip a coin seven times.

What's the probability that every head is followed right away by TWO tails?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Two tails: the answer

Now glue each head to two tails. That's a block three flips long.

Zero glued blocks: one row. One glued block plus four single tails: five spots, five rows.

Two glued blocks and one single tail: three spots, three rows. Three blocks won't fit.

That makes nine good rows: one plus five plus three.

Seven flips make two to the seventh, one hundred twenty-eight rows. So the probability is…

Nine over one hundred twenty-eight!

## Recap

The big idea: when one flip must come right after another, glue them into one block.

Then count the ways the blocks can fill the row.

Flip a coin five times at breakfast and try the coin test Fenna passed. Heads up, and see you soon!
