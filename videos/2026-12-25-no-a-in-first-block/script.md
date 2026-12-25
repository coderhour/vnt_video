# 9 Letters, 3 Rules: How Many Rows?

## The question

The tempting answer is twenty. It's wrong.

Placing one letter doesn't settle the whole row!

Here's the full AMC 10-style puzzle. Nine letters go in a row: three A, three B and three C.

None of the first three places holds an A. None of the middle three holds a B.

And none of the last three holds a C. How many such rows are there?

Hi, I'm Vantee.

Let's call each group of three places a block. Each block bans one letter.

Tiles with the same letter look alike, so swapping two A tiles doesn't make a new row.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Follow the first block

Welcome back! The first block can't hold an A, so it holds only B and C tiles.

Here's the key question: how many B tiles are in the first block?

It could be zero, one, two or three. Let's see what each number forces.

Say there is ONE B tile. The other two places in that block must hold C tiles.

One C tile is left over. It can't go in the last block, so it must go in the middle.

The middle block can't hold a B tile, so its other two places hold A tiles.

The last block gets what's left: one A tile and two B tiles.

So that one number decided which letters go in EVERY block.

Only the order inside each block is still open.

In each block, one tile is different from the other two. It can sit in any of three places.

Three choices, times three, times three, is twenty-seven rows.

Now say there are TWO B tiles in the first block, with one C tile.

Two C tiles are left, and they must go in the middle, with one A tile.

The last block gets two A tiles and one B tile. Again, each block has one tile that's different.

So we multiply three times three times three again: another twenty-seven rows.

With ZERO B tiles, the first block is all C, the middle is all A, and the last is all B.

With THREE B tiles, the first block is all B, the middle is all C, and the last is all A.

Reordering matching tiles changes nothing, so each of these cases gives just one row.

One plus twenty-seven plus twenty-seven plus one is fifty-six. The answer is E.

## Solution 2: Place one letter first

Here's a second way. Place the three A tiles first, then see what's left to choose.

They can't go in the first block, so they take three of the other six places.

Six times five times four, divided by six, is twenty ways. There's our tempting number!

Now fill the gaps. Open places in the middle can't hold a B, so they all get C tiles.

Open places in the last block can't hold a C, so they all get B tiles.

Those two blocks are settled. The first block gets the three leftover tiles, in any order.

What if all the A tiles share one block? That's two ways: all in the middle, or all in the last.

Then the three leftover tiles all match, so each way gives just one row. That's two rows.

In the other eighteen ways, the A tiles are split between the middle and last blocks.

Then both blocks have gaps, so the leftovers are two of one letter and one of the other.

That single tile has three places to sit. Eighteen times three is fifty-four rows.

Fifty-four plus two is fifty-six. It matches!

Cases show you every block. Placing one letter first is faster when it settles almost everything.

## Common traps

Now the traps. Choice B: twenty is what you'd get if you placed only the A tiles and stopped.

But the first block can often still be reordered.

Choice A: two counts only the rows where each block holds a single kind of letter.

Choice C: twenty-seven counts only the case with one B tile in the first block.

Choice D: fifty-four has both mixed cases, but it leaves out the two rows from choice A.

## Your turn: a variant

Your turn! Now there are twelve letters: four A, four B and four C.

No A in the first four places, no B in the middle four, and no C in the last four.

How many rows are there now? Pause and work it out!

*(Pause and try it: 5 s countdown)*

Count the B tiles in the first block again: zero, one, two, three or four.

With one B tile, every block has one tile that's different. It can sit in any of four places.

Four times four times four is sixty-four rows. Three B tiles give sixty-four more.

With two B tiles, every block holds two pairs. Two pairs can be ordered in six ways.

Six times six times six is two hundred sixteen rows.

Zero or four B tiles give one row each. The total is three hundred forty-six. Did you get it?

## Recap

Count one letter in one block, follow what it forces in the others, then add up the cases.

And always check the end cases, like zero and three. They're quick to count and quick to forget!

Keep exploring!
