# Paint a 2×4 Grid, No Black Neighbors | AMC 8-Style Level 4

## The question

Eight squares to paint, and no black neighbors. How many ways?

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. A two by four grid has eight unit squares.

Each square is painted black or white, and no two black squares may share a side.

How many ways can the grid be painted?

Is it thirty-four, forty, forty-one, forty-nine, or eighty-one?

Two black squares may not be side by side, or one right above the other.

Touching at just a corner is fine. And painting everything white is allowed too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one column at a time

Welcome back! Let's build the grid one column at a time, from left to right.

One column can be all white, black on top, or black on the bottom. Both black breaks the rule.

So one column has three ways.

Now, what can come next? After an all-white column, anything works: three choices.

After a black on top, the next column can't be black on top. That leaves two choices.

After a black on the bottom, it's two choices again.

Two columns: start white for three ways, or start with a black, two times two ways. That's seven.

Split those seven by how they end. White can follow any first column, so three end in white.

The other four end with a black square.

Third column: three times three is nine. Four times two is eight. Nine plus eight is seventeen.

Split again. Seven end in white, one for each two-column painting. The other ten end with a black.

Fourth column: seven times three is twenty-one. Ten times two is twenty. Add them, and you get…

Forty-one ways! That's choice C.

## Solution 2: cut the grid in half

Here's a second way. Cut the grid down the middle, into two blocks of two columns.

Each block has seven ways, as we saw. So seven times seven is forty-nine pairs of blocks.

But some pairs clash at the cut, where two black squares meet side by side.

Say a block has black at the top, by the cut. Its other column: white, or black on the bottom.

That's two on each side. Two times two is four clashes in the top row, and four more in the bottom.

No pair clashes in both rows, because a column never has two black squares.

Forty-nine minus eight is forty-one again!

## Common traps

Now the traps. Choice E, eighty-one, checks the rule only inside each column. Three to the fourth.

Choice D, forty-nine, is what you'd get if you cut the grid in half and forgot to check the cut.

Choice B, forty, is what you'd get if you left out the all-white grid.

Choice A, thirty-four, is what you'd get if the last column always had two choices. Seventeen times two.

But after a white column, it has three.

## Your turn: five columns

Your turn! Add one more column, so the grid is two by five. Same rule.

How many ways can it be painted?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Five columns: the answer

Split the forty-one by how they end. Seventeen end in white, one for each three-column painting.

The other twenty-four end with a black square.

Seventeen times three is fifty-one. Twenty-four times two is forty-eight.

Fifty-one plus forty-eight makes…

Ninety-nine ways!

## Recap

Build the grid one column at a time, and keep track of how each painting ends.

The ending tells you how many choices come next. Happy painting, and see you at the next grid!
