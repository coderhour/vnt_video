# Room for the Pumpkin: 2 × 2 Blocks in a 6 × 6 Grid

## The question

A giant pumpkin needs a full two by two block of cleared garden.

How many squares must you clear to be sure it fits?

Here's the puzzle, AMC 10-style. Cells of a six by six grid are chosen.

What is the fewest cells you must choose to be sure that some two by two square is all chosen?

Choice A: nineteen. B: twenty-five. C: twenty-seven. D: twenty-eight. E: twenty-nine.

Hi, I'm Vantee.

Four lucky cells could make a block. But four cells could also be far apart.

To be sure means it works for EVERY way of choosing, even the unluckiest one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the skipped cells

Welcome back! Let's plan for the worst case.

Choose as many cells as you can, but never fill a two by two block.

More chosen means fewer skipped. So how FEW cells can we skip?

Cut the grid into two by two blocks. Three across and three down makes nine blocks.

None of them may be full, so each block needs a skipped cell.

These blocks don't overlap, so one skipped cell can't help two of them.

That means we skip nine cells, at the very least.

But are nine skips enough? Other blocks sit across our cuts.

If we skip carelessly, a block across a cut can still be full. Look!

So let's be neat. Skip the bottom-right cell of each of the nine blocks.

Those cells sit where rows two, four and six cross columns two, four and six.

Any two rows next to each other include one of those rows. Columns work the same way.

So EVERY two by two block, even across a cut, has a skipped cell. Nine skips are enough!

Thirty-six cells minus nine skipped cells leaves twenty-seven chosen, with no full block.

So twenty-seven chosen cells can still fail. What if we choose one more?

Now only eight cells are skipped. Eight skips can't reach nine separate blocks.

So some block is completely full, no matter which cells you chose.

The answer is twenty-eight. Choice D!

## Solution 2: count the chosen cells

Let's check it another way. This time, count the cells you DO choose.

Use the same nine blocks. A block that isn't full holds three chosen cells at most.

Nine blocks times three cells is twenty-seven cells.

So with twenty-eight chosen cells, some block must get its fourth. That block is full!

And our neat pattern shows that twenty-seven can fail: three cells in each block.

This idea is called the pigeonhole principle: too many pigeons, not enough holes.

When would you pick this one? When the grid splits into equal blocks with nothing left over.

## Common traps

Choice C, twenty-seven, is one step short. Our neat pattern has twenty-seven and no full block.

Choice A, nineteen, is what you'd get if you skipped every second row.

That leaves eighteen chosen, plus one. But it skips eighteen cells, when nine will do.

Choice B, twenty-five, is how many two by two blocks the grid has: five across, five down.

That's a count of blocks. We want a count of chosen cells.

Choice E, twenty-nine, is what you'd get if you thought eight skips could stop every block.

Twenty-nine cells do force a full block. But twenty-eight already does, and we want the fewest.

## Your turn: a variant

Your turn! Now the grid is five by five.

What is the fewest cells you must choose to be sure some two by two square is all chosen?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Two by two blocks can't cover this grid evenly. But four separate blocks do fit.

Each one needs a skipped cell, so we skip four cells or more.

Are four skips enough? Skip where rows two and four cross columns two and four.

Any two neighboring rows include row two or row four. Columns too. So every block is stopped!

Twenty-five cells minus four skipped cells leaves twenty-one chosen, with no full block.

Choose one more, and three skips can't reach four blocks. The answer is twenty-two!

## Recap

To be sure, plan for the worst case. Find the most you can choose and still fail.

Then add one. And use separate blocks to prove you can't do better.

Keep that pencil moving!
