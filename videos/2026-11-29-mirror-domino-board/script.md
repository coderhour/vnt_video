# Mirror Domino Coverings of a 2 by 8 Board | AMC 8-Style Level 5

## The question

Mirror this domino board across the dashed line. How many coverings stay unchanged?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a two by eight board is covered with one by two dominoes.

No gaps, no overlaps. Then we flip the board over the dashed line down the middle.

How many coverings look exactly the same after the flip?

Five, eight, ten, thirteen, or thirty-four?

So we want mirror coverings: the right half must be the left half's reflection.

The dashed line runs between the fourth and fifth columns. That's four columns on each side.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: does a domino cross the line?

Welcome back! Let's sort the coverings by one question: does any domino cross the middle line?

A standing domino fits inside one column, so it can't cross. Only a lying domino can.

And a lying domino across the line is its own mirror image. Its two squares just swap.

Case one: nothing crosses. Then the left half is a two by four block, covered on its own.

The right half must be its mirror copy. So we only get to choose the left half!

Let's make a list. Four standing dominoes. That's one.

One lying pair, at the left end, in the middle, or at the right end. That's three more.

And two lying pairs, filling all four columns. That's five coverings for case one.

Case two: a domino crosses the line. Say it's in the top row.

The left half now has seven squares left to cover. But each domino covers two at a time!

Seven is odd, so that can't work. The bottom row needs a crossing domino too.

The crossing pair fills the two middle columns. That leaves a two by three block on the left.

Its coverings: three standing, a lying pair then one standing, or one standing then a lying pair.

That's three coverings, and again the right side just copies the left.

Five plus three. So the number of mirror coverings is…

Eight!

## Solution 2: the domino staircase

Listing works, but here's a faster way to count the blocks.

In a block's first column, either one domino stands, or two lying dominoes fill the first two columns.

So each block's count is the sum of the two counts before it.

One column: one way. Two columns: two ways. Then three, five, eight, thirteen. The Fibonacci numbers!

The two blocks are four columns wide and three columns wide. Their counts are five and three. Five plus three is eight again.

A bonus: the whole board, all eight columns, has thirty-four coverings. Only eight of them are mirrors.

When would you pick this one? When the blocks get long, and listing gets messy.

## Common traps

Five is what you'd get if you forgot case two, the crossing pair.

Thirty-four counts every covering of the board. It ignores the mirror rule completely.

Ten is what you'd get by counting the left half's five, then the right half's five again.

But the right half is a copy. It brings no new choices.

Thirteen is what you'd get by counting the left side as five columns in case two: eight ways, and five plus eight is thirteen.

But the crossing pair uses up the fourth column. Only three columns are left, so three ways.

## Your turn: a longer board

Your turn. Now the board is two by twelve, with the dashed line down the middle.

How many domino coverings look the same after the flip?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Longer board: the answer

Six columns on each side. Case one: nothing crosses, so we cover a two by six block.

The staircase goes one, two, three, five, eight, thirteen. Thirteen ways.

Case two: the crossing pair leaves a two by five block. That's eight ways.

Thirteen plus eight. So the answer is…

Twenty-one!

## Recap

The big idea: split the cases by whether a domino crosses the middle line.

Then count one side only, because the other side is its mirror copy.

Grab some dominoes and build your own mirror covering. See you soon!
