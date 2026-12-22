# Eight Rooks, No Diagonal: The Hidden Blocks

## The question

This X of sixteen banned squares is secretly just four tiny two by two blocks.

Hi, I'm Vantee.

Eight rooks go on an eight by eight chessboard.

No two rooks share a row or a column, and no rook sits on either long diagonal. How many ways?

Choice A: four thousand thirty-two. Choice B: four thousand seven hundred thirty-six.

Choice C: four thousand seven hundred fifty-two. Choice D: four thousand eight hundred sixty-four.

Or choice E: five thousand forty.

So each row and each column gets exactly one rook, and the X's sixteen squares are off limits.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Four hidden blocks

Welcome back! Row one is banned from columns one and eight. Row eight? The same two columns!

So rows one and eight meet columns one and eight in a two by two block of banned squares.

Rows two and seven pair up with columns two and seven. Then three and six, then four and five.

Let's reorder whole rows and columns: one, eight, two, seven, three, six, four, five.

Moving whole rows and columns doesn't change the count. Now the X is four blocks on a diagonal!

No two blocks share a row or a column. That's the secret.

## Solution 1: Inclusion-exclusion

First, forget the ban. Row one has eight column choices, row two has seven, and so on.

That's eight factorial: forty thousand three hundred twenty placements.

Force k rooks onto banned squares. The rest fill the leftover board in eight minus k factorial ways.

Subtract the one-rook counts, add back two, subtract three, and keep switching signs.

So we need r of k: the ways to put k rooks on banned squares, no two sharing a row or column.

One block first. Zero rooks: one way. One rook: four ways. Two rooks: two ways, corner to corner.

Write that as one, plus four x, plus two x squared. The power of x counts the rooks.

Blocks share no rows or columns, so multiplying their lists counts every mix. Two blocks give this.

Square that again for all four blocks, and here is every r k.

Now pair each r k with its leftover factorial, switching signs.

Forty thousand three hundred twenty, minus eighty thousand six hundred forty.

Plus seventy-four thousand eight hundred eighty, minus forty-two thousand two hundred forty.

Plus fifteen thousand nine hundred thirty-six, minus four thousand two hundred twenty-four.

Plus eight hundred thirty-two, minus one hundred twenty-eight, plus sixteen.

That's four thousand seven hundred fifty-two. The answer is C!

## Solution 2: Color pairs

Second way: color the row pairs red, blue, green and orange, and the column pairs the same way.

The rule becomes: no row uses a column of its own color.

First give each row a color to aim for, so each color is used exactly twice.

Then each color's two rows take its two columns in two ways. That's two to the fourth, sixteen.

Now sort the color plans by how many row pairs stay together on one color.

All four together: the pairs trade colors, none keeping its own.

Red has three picks, and then there are three ways to finish. Nine plans.

Exactly two together, like red and blue: green and orange split over the two leftover colors.

Those can't be green or orange, so red and blue take green and orange, in two ways.

Each split pair places its rows two ways. Six choices of pairs, times two, times four: forty-eight.

Exactly one together, like red on blue. Green must split over red and orange.

Orange splits over red and green; blue takes the rest. Four times three times eight: ninety-six.

None together: each color gets rows from two other pairs, so exactly one other pair skips it.

The skips trade like before, nine ways, times sixteen: one hundred forty-four.

Three together can't happen: the last pair would be together too.

Two hundred ninety-seven color plans, times sixteen.

That's four thousand seven hundred fifty-two. Same answer!

When would you pick this one? When the forbidden squares come in matching pairs.

## Common traps

Choice A, four thousand thirty-two, is what you'd get by stopping the sum after the term for five rooks.

Choice B, four thousand seven hundred thirty-six, forgets the last term: plus sixteen.

Choice D, four thousand eight hundred sixty-four, drops both of the last two terms.

Choice E, five thousand forty, is seven factorial. It looks like a rook count, but no step makes it.

## Your turn

Your turn! Six rooks on a six by six board, off both long diagonals. How many ways?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Three blocks now, so raise the block list to the third power.

You get one, twelve, fifty-four, one hundred twelve, one hundred eight, forty-eight, and eight.

Seven hundred twenty, minus fourteen hundred forty, plus twelve hundred ninety-six.

Minus six hundred seventy-two, plus two hundred sixteen, minus forty-eight, plus eight. Eighty!

## Recap

Split the banned squares into blocks that share no rows or columns.

Count each block, multiply the lists, then switch signs.

See you at the next one!
