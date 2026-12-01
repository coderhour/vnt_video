# Two Black in Every 2x2 Block

## The question

A million ways to paint this grid. Almost none survive one rule.

Here's the AMC 10-style question. A grid has four rows and five columns.

Each square is painted black or white. Every two by two block must have exactly two black squares.

How many different paintings are possible?

Choice A: thirty. Choice B: forty-four. Choice C: forty-six.

Choice D: forty-eight. Choice E: sixty-two.

Hi, I'm Vantee.

A two by two block is any four squares that make a little square. This grid has twelve of them.

Every one of the twelve needs two black and two white. We count whole paintings.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: row by row

Welcome back! Let's paint one row at a time, starting at the top.

The top row has five squares, each black or white. Two to the fifth: thirty-two choices.

Now look at one block. Its top two squares are already painted.

If they're both black, the bottom two must both be white. Two plus zero makes two.

If they're both white, the bottom two must both be black.

If they're one black and one white, the bottom pair needs exactly one black too.

So each block fixes how many blacks its bottom pair gets.

Once ONE square of the next row is known, its neighbor is forced. Then the next, all the way across.

Say the top row has two side-by-side squares of the same color. Below them, both colors flip.

That pins the whole next row: it's the top row with every color flipped.

But what if NO two neighbors in the top row match?

Then the top row alternates: black, white, black, white, black.

Every block's top pair is one and one. So the next row just has to alternate too.

It can start with black or with white: the same row, or the flipped row. Two choices.

Now count. Only two top rows alternate, and each lower row then has two choices.

Two times two times two times two: sixteen paintings.

The other thirty top rows each have a same-color pair.

Flipping keeps that pair, so every row below is forced too.

That's thirty more paintings. Sixteen plus thirty is forty-six! Choice C.

## Solution 2: two families

Look at those thirty paintings again. Down each column, the color flips every row.

So every COLUMN alternates! And in the other sixteen, every ROW alternates.

So every good painting has all its rows alternating, or all its columns alternating.

Both kinds work: each block gets one black from each of its two rows, or two columns.

Rows alternate: each of the four rows picks its starting color. Two to the fourth: sixteen.

Columns alternate: each of the five columns picks its top color. Two to the fifth: thirty-two.

But the two checkerboards are in BOTH families. They got counted twice.

So take them away once. Sixteen plus thirty-two minus two is forty-six again!

When would you pick this one? When you spot the two families, it's three quick numbers.

## Common traps

Now the traps. Choice D, forty-eight, is sixteen plus thirty-two. It counts the checkerboards twice.

Choice B, forty-four, is what you'd get taking the checkerboards away twice. Once is enough!

Choice A, thirty, is only the forced paintings. It misses the sixteen where every row alternates.

Choice E, sixty-two, is what you would get using two to the fifth for the rows too.

But there are four rows, not five. So the rows give only sixteen.

## Your turn: a variant

Your turn! Same rule, but now the grid has five rows and three columns. How many paintings?

Pause the video, and give it your best shot!

*(Pause and try it: 5 s countdown)*

Rows alternate: each of the five rows picks a start. Two to the fifth: thirty-two.

Columns alternate: each of the three columns picks a top color. Two cubed: eight.

Take away the two checkerboards. Thirty-two plus eight minus two is thirty-eight!

## Recap

The big idea: every row alternates, or every column does.

Count both families, then subtract the paintings in both.

Keep that pencil moving!
