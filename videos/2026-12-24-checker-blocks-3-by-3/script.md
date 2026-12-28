# Two Black in Every Little Block, 3 by 3 | AMC 8-Style Level 5

## The question

Black or white? Four little blocks all want the same thing.

Hi, I'm Vantee.

Here's the AMC 8-style question. Each square of a three by three grid is colored black or white.

Every two by two block of four squares inside the grid must have exactly two black squares.

How many different colorings are possible? Eight, twelve, fourteen, sixteen, or eighteen?

A two by two block is any four squares that make a little square. This grid has four, and they overlap.

Each block needs two black and two white. We count whole colorings, and a turned one counts separately.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: row by row

Welcome back! Let's color one row at a time, starting at the top.

The top row has three squares, each black or white. Two times two times two: eight choices.

Now look at one block. Its top two squares are already painted.

If they're both black, the bottom two must both be white. Two plus zero makes two.

If they're both white, the bottom two must both be black.

If they're one black and one white, the bottom pair needs exactly one black too.

Say the top row has a same-color pair, like black, black, white.

Under the pair, both squares must be white. Then the other block forces the last square to be black.

Any same-color pair works this way: the whole next row is the top row with every color flipped.

The flipped row still has a same-color pair. So the bottom row is forced too.

But what if NO two neighbors in the top row match? Then it alternates, like black, white, black.

Every block's top pair is one and one. So the next row just has to alternate too.

It can start with black or with white: the same row, or the flipped row. Two choices.

Now count. Only two top rows alternate, and each lower row then has two choices. Two times two times two is eight.

The other six top rows each have a same-color pair, so everything below is forced. That's six more.

Eight plus six makes

Fourteen colorings! Choice C.

## Solution 2: two families

Here's another way. Look at those six forced colorings: the color flips every row. So every COLUMN alternates!

And in the other eight, every ROW alternates.

So every good coloring has all its rows alternating, or all its columns alternating.

Both kinds work: each block gets one black from each of its two rows, or two columns.

Rows alternate: each of the three rows picks its starting color. Two times two times two is eight.

Columns alternate: each of the three columns picks its top color. That's eight too.

But the two checkerboards are in BOTH families: pick the corner color, and the rest is set. They got counted twice.

So take them away once. Eight plus eight minus two is fourteen again!

When would you pick this one? When you spot the two families, it's three quick numbers.

## Common traps

Now the traps. Eight counts only the colorings where every row alternates. It leaves out the column family.

Sixteen is eight plus eight. It counts the two checkerboards twice.

Eighteen adds the two checkerboards once more, instead of taking them away: sixteen plus two.

Twelve is what you'd get if you took the checkerboards away twice: sixteen minus two, minus two.

But the checkerboards are real colorings. Each one should count once, no more and no less.

## Your turn: a bigger grid

Your turn! Same rule, but now the grid has six rows and four columns. How many colorings are possible?

Pause the video, and give it your best shot!

*(Pause and try it: 5 s countdown)*

## A bigger grid: the answer

Rows alternate: each of the six rows picks a start. Six twos multiplied make sixty-four.

Columns alternate: each of the four columns picks a top color. Four twos multiplied make sixteen.

Take away the two checkerboards, because they got counted twice. Sixty-four plus sixteen minus two is

Seventy-eight colorings!

## Recap

The big idea: every row alternates, or every column does.

Count both families, then subtract the paintings in both.

Draw a three by three grid, color it in, and test all four blocks. Until next time!
