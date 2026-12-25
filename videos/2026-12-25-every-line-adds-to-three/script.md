# Every Line Adds to 3: How Many Grids?

## The question

The tempting answer is one hundred. It's wrong, and one sneaky row shows why.

Hi, I'm Vantee.

Fill a three by three grid with whole numbers, each zero or more.

Every row and every column must add up to three. How many grids are possible?

So there are six sums to get right: three rows and three columns.

Numbers may repeat, and zeros are fine. Here's one grid that works.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the forced row

Let's fill the grid one row at a time. What can a row look like?

It could be a three and two zeros. The three has three spots, so that's three rows.

It could be a two, a one, and a zero. Three spots for the two, then two for the one: six rows.

Or it could be all ones. Three plus six plus one makes ten possible rows.

Now pick the first two rows. How much freedom does the last row have?

None! Each column must reach three, so every bottom number is forced.

The last row even adds up on its own. Three columns make nine, and two rows use six of it.

But this pair puts four in the first column. The bottom square would have to be negative one!

So here's our rule: in the first two rows, no column may go past three.

Case one: the first row is three, zero, zero. Column one is full, so row two starts with zero.

The rest is zero and three, one and two, two and one, or three and zero. Four second rows.

Case two: the first row is two, one, zero.

That leaves room for one more, two more, and three more.

If row two starts with zero, its middle can be zero, one, or two. That's three rows.

If it starts with one, its middle can again be zero, one, or two. That makes six second rows.

Case three: the first row is all ones. Each column has room for two more.

So a second row can't contain a three. Ten rows minus three gives seven.

Shuffle the first row, and the columns just move with it. So the count stays the same.

Three times four is twelve. Six times six is thirty-six. One times seven is seven.

Add them up, and we get fifty-five grids. That's choice C!

## Solution 2: stack layers

Here's a second way. A layer has a single one in every row and every column, and zeros elsewhere.

The top one has three spots, the middle one has two left, and the bottom has one. Six layers!

Stack any three layers and add them up. Every row and every column adds to three.

Does every grid come from a stack? Yes, if we can always peel off a layer.

We're stuck only if zeros block all six layers: with a full line of zeros, or a block like this.

A line of zeros can't add to three. And this block forces two threes into one column. That's six!

After a peel, every line adds to two, and the same check works. So three peels empty the grid.

Now count the stacks. Order doesn't matter, and a layer may repeat.

All three the same: six stacks. Two the same and one different: six times five is thirty.

All three different: six times five times four, divided by six orders. That's twenty.

Six plus thirty plus twenty is fifty-six. Wait, that's not fifty-five! What happened?

Going down, the ones step right in three layers, wrapping around. In the other three layers, they step left.

The three green layers fill every square once. So do the three purple layers. Same grid!

Any other twins? Take out one green layer. Its squares lie in three different purple layers.

So all three purples must come in, and then all three greens must go out. That's the only swap.

That grid was counted twice. Fifty-six minus one is fifty-five. It matches!

The forced row works for any row and column totals. Stacks are quicker, but watch for twins.

## Common traps

Choice D, one hundred, is ten times ten. But forty-five of those pairs push a column past three.

Choice E, one thousand, picks all three rows freely and ignores the columns.

Choice A, six, counts only the grids with a three in every row.

Choice B, twenty-one, is what you'd get if every row and column added up to two.

## Your turn: a variant

Your turn! It's the same puzzle, but now no square may hold a three.

How many grids are possible now? Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now the first row is all ones, or a two, a one, and a zero.

After all ones, the same seven second rows work, and the last row never needs a three.

After two, one, zero, we had six second rows. Zero, zero, three is out now.

One, two, zero is out too, because it forces a three in the last row. That leaves four.

Six times four is twenty-four. Add seven, and the answer is thirty-one!

## Recap

When every row and column total is fixed, choose every row except the last.

The last row is forced, so count only the choices that keep it legal.

Now go try the last puzzle again without me!
