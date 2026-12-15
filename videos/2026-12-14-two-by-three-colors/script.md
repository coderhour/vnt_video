# Three Colors on a Two by Three Board | AMC 8-Style Level 5

## The question

Walt colored this little board and got ninety-six. Something went wrong!

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. A two by three rectangle is split into six unit squares.

Each square is red, blue or yellow. Squares that share a side must have different colors.

How many colorings are there? Thirty-six, forty-eight, fifty-four, seventy-two, or ninety-six?

So side by side neighbors never match, and neither do squares stacked one above the other.

Squares that only touch at a corner may match. And we don't have to use all three colors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one column at a time

Welcome back! Let's build the board one column at a time, from left to right.

The first column has two squares. The top one can be any of the three colors.

The bottom one just has to differ from it, so two choices. Three times two is six ways.

Now the big question: how many ways can the next column fit?

Say the first column is red on top, with blue below.

The new top square sits next to red, so it's blue or yellow.

The new bottom square sits next to blue, so it's red or yellow.

That's two times two, four pairs. But yellow over yellow breaks the rule inside the column!

So only three pairs fit: blue over red, blue over yellow, and yellow over red.

Start from any other column, and only the color names change. It's always exactly three.

And the third column fits the second one the same way. Three more choices.

So it's six for the first column, times three, times three. That makes…

Fifty-four!

## Solution 2: top row first

Here's another way. Color the whole top row first, then fit the bottom row under it.

The top row has three choices, then two, then two. That's twelve top rows.

Two kinds: six use two colors, like red, blue, red. Six use all three, like red, blue, yellow.

Under red, blue, red, the bottom middle square is red or yellow.

If it's red, each bottom corner can be blue or yellow. Two times two, that's four.

If it's yellow, both corners must be blue. One more, so five bottom rows.

Under red, blue, yellow, the bottom middle is again red or yellow.

If it's red, the left corner is blue or yellow, and the right corner must be blue. That's two.

If it's yellow, the left corner must be blue, and the right is red or blue. Two more, so four.

Six top rows times five is thirty. Six times four is twenty-four. Together, fifty-four again!

When would you pick this way? As a check. Columns first is faster here.

## Common traps

Ninety-six is what you'd get if every square after the first had two choices. That's Walt!

Three times two to the fifth is ninety-six. But a square touching two different colors has just one choice.

Seventy-two is six times three times four.

That's what you'd get if the last column skipped the yellow over yellow check.

Forty-eight is what you'd get if every top row acted like red, blue, yellow. Twelve times four.

Thirty-six is what you'd get if the choices shrank: six, then three, then two.

## Your turn: a two by four board

Your turn! Same three colors, same rule, but now the rectangle is two by four.

How many colorings are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Two by four board: the answer

Six ways for the first column. Then each of the three new columns fits in three ways.

Six times three times three times three. So the answer is…

One hundred sixty-two!

## Recap

The big idea: build one column at a time, and count the ways each new column fits the last.

When that number never changes, just multiply!

Grab three crayons tonight and color a two by five board. Happy coloring!
