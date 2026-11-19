# AMC 8 Practice: Counting Colorings of a Row of Tiles — Red or Blue?

## The question

First tile red, neighbors different. More rows end in red, or in blue?

Hi, I'm Vantee.

Here's the question. Eight tiles are in a row. Each tile is red, white, or blue.

Tiles next to each other must be different colors. The first tile is red, and the last tile is blue.

How many ways can the row be colored? Is it forty-two, forty-three, sixty-four, eighty-five, or one hundred twenty-eight?

Tile one is red and tile eight is blue. Tiles two to seven can be any color.

But two neighbors can never match. Red next to red is not allowed, and the same for white and blue.

Our goal: count every row that follows all the rules.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a tile-by-tile table

Welcome back! Let's build the row one tile at a time, and keep score.

After each tile, we count the rows so far that end in red, in white, and in blue.

Tile one is red. That's one row ending in red, and zero ending in white or blue.

Tile two can't be red. It's white or blue, so one row each.

Here's the key. A row can end in red only if the tile before it was white or blue.

So the new red count is the old white plus the old blue. The same idea works for each color.

Tile three: red is one plus one, two. White is red plus blue, zero plus one, one. Blue is one too.

Tile four: red is one plus one, two. White and blue are each two plus one, three.

Notice that white and blue always tie. Swap those two colors in any row, and you get another good row.

Tile five: red is three plus three, six. White and blue are each two plus three, five.

Tile six: red is five plus five, ten. White and blue are each six plus five, eleven.

Tile seven: red is eleven plus eleven, twenty-two. White and blue are each ten plus eleven, twenty-one.

Tile eight: red is twenty-one plus twenty-one, forty-two. White and blue are each twenty-two plus twenty-one, forty-three.

Back to our guess! Forty-two rows end in red, and forty-three end in blue. Blue wins by just one!

The last tile must be blue. The answer is forty-three! Choice B.

Quick check: each new tile has two choices, so the total doubles every time, up to one hundred twenty-eight.

And forty-two plus forty-three plus forty-three is one hundred twenty-eight. It matches!

## Solution 2: take away the bad rows

Here's a slicker way. Forget the last tile for a moment.

Tiles two to seven each have two choices. Six twos multiplied together make sixty-four rows.

Now put blue on tile eight. That works, unless tile seven is already blue.

So the answer is sixty-four, minus the seven-tile rows that end in blue.

Same trick for those. Six-tile rows: five twos multiplied make thirty-two. Take away the ones ending in blue.

Keep going, all the way down to two tiles. Red, then blue, makes just one row.

Written as brackets, it nests. Taking away a take-away adds it back, so the signs flip.

Each count is half the one before, and the signs take turns: sixty-four minus thirty-two, plus sixteen, minus eight, plus four, minus two, plus one.

That's forty-three again!

Check with the table: tile seven had twenty-one rows ending in blue. Sixty-four minus twenty-one is forty-three.

When would you pick this one? When only the last tile has a special rule.

## Common traps

Choice A, forty-two, is the red count at tile eight. Those rows end in red, but we need blue.

Choice E, one hundred twenty-eight, is what you'd get if you ignored the last-tile rule.

Seven tiles after the first, two choices each. Seven twos multiplied make one hundred twenty-eight.

Choice C, sixty-four, counts the seven-tile rows, then assumes blue always fits at the end.

But our table says twenty-one of those rows end in blue at tile seven. Blue can't sit next to blue!

Choice D, eighty-five, is what you'd get if you flipped the rule, and counted rows that DON'T end in blue.

All one hundred twenty-eight rows, minus the forty-three that end in blue, is eighty-five.

So here's a great habit: when the last tile has a rule, keep a count for each ending color.

## Your turn: nine tiles

Your turn! Now there are nine tiles. The first tile is red, and the last tile is red too. Neighbors still differ. How many rows?

Comment your answer, then pause the video and go for it!

*(Pause and try it: 5 s countdown)*

## Nine tiles: the answer

Add one more column to our table. Tile nine ends in red if tile eight was white or blue.

Tile eight had forty-three white and forty-three blue. Forty-three plus forty-three is eighty-six!

Or take away: one hundred twenty-eight eight-tile rows, minus the forty-two that end in red. Eighty-six again!

## Recap

The big idea: grow the row one tile at a time, and keep a count for each ending color.

Each new count adds up the counts of the other two colors, from the tile before.

Go color a row of your own, and I'll see you next time!
