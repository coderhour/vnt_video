# Three Colors on a 5 by 5 Board | AMC 10-Style Level 5

## The question

Twenty-five squares to color, but you only get to choose nine of them.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: color each square of a five by five board red, white or blue.

Squares that share a side must have different colors.

And every two by two block of four squares must use all three colors.

How many colorings are possible?

Is it forty-eight, three hundred eighty-four, seven hundred sixty-eight, one thousand five hundred thirty-six, or two thousand three hundred four?

So, two rules. Side-by-side neighbors never match, and neither do neighbors one above the other.

And no two by two block may use just two colors, like a red and white checkerboard.

We want to count every board that passes both tests.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one square at a time

Welcome back! Let's color the board one square at a time, left to right, top to bottom.

The top row first. The first square can be any of the three colors.

Each next square only has to differ from its left neighbor. That's two choices each.

So the top row has three times two times two times two times two. That's forty-eight ways.

The left column works the same way. Each square below the corner has two choices.

Four squares, two choices each. That's two to the fourth, or sixteen ways.

Now the big question: how many choices does the next square get?

Look at its two by two block. The other three squares are already colored.

Case one: the square above and the square to the left match. Say both are white, with a red corner.

Our square can't be white: its neighbors are white. And red would leave the block with no blue.

So it must be blue. Exactly one choice.

Case two: those two squares differ. Say white above, blue to the left, and a red corner.

Now all three colors are already in the block. Our square can't be white or blue.

So it must be red. It only meets the red corner at a point, so that's allowed.

Either way, the square has exactly one choice, and it never gets stuck.

So once the top row and left column are colored, the other sixteen squares fill themselves in.

Forty-eight ways for the top row, times sixteen for the left column. So the answer is…

Seven hundred sixty-eight!

## Solution 2: turn the color wheel

Here's another way to see it. Put the three colors on a wheel: red, white, blue, then back to red.

A neighbor always has a new color, so it's one turn forward or one turn back on the wheel.

Now take a two by two block and walk down each column. Both columns must turn the same way.

Turn them opposite ways and a rule breaks: the bottom pair matches, or only two colors show.

Neighboring blocks share a column, so the same turn passes all the way along the row.

So every row is the row above, turned one step. Every square forward, or every square back.

And a turned row always works. Forward or back, every block gets all three colors.

So pick the top row, forty-eight ways. Then each of the four rows below picks forward or back.

That's forty-eight times two to the fourth. Seven hundred sixty-eight again!

When would you pick this one? On a big board, where filling square by square takes forever.

## Common traps

Forty-eight is what you'd get if you thought the top row decides the whole board.

But the left column has free choices too: each row below can turn forward or back.

Two thousand three hundred four is forty-eight times forty-eight.

That's what you'd get by counting the left column as forty-eight ways too.

But the corner square belongs to both. Its three choices got counted twice.

One thousand five hundred thirty-six is what you'd get with two choices for all five left column squares.

But the corner is already colored. Only the four squares below it are free.

Three hundred eighty-four is forty-eight times eight. That's only three free squares in the column. One got lost.

## Your turn: a four by eight board

Your turn. Same two rules, but now the board has four rows and eight columns.

How many colorings are possible?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four by eight: the answer

The top row has eight squares: three choices, then two for each of the other seven.

That's three times two to the seventh, or three hundred eighty-four.

Then the three rows below each turn forward or back. That's two to the third, or eight.

Three hundred eighty-four times eight. So the answer is…

Three thousand seventy-two!

## Recap

The big idea: when each new square is forced, count only the free squares.

Here, that's the top row and the left column. Everything else follows.

Keep that pencil moving!
