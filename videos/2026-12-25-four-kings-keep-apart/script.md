# Can You Keep 4 Kings From Touching? | AMC 10 Counting

## The question

Sixteen squares, and no kings touching? A fifth king can never fit!

So how many ways can four kings fit?

In how many ways can four identical kings be placed on different squares of a four by four board,

so that no two of the kings are on squares that touch, even at a corner?

Is it sixty-three, seventy-two, seventy-seven, seventy-nine, or eighty-one?

Hi, I'm Vantee.

No chess skills needed! Every square around a king must stay empty, even the diagonal ones.

And the kings are identical, so swapping two of them doesn't make a new way.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Top half first

Let's cut the board into four quarters, two by two.

Pick any two squares in one quarter. They always touch! So a quarter holds at most one king.

Four kings, four quarters. So every quarter gets exactly one king. And a fifth has nowhere to go!

Let's place the top two kings first. Which columns can they use?

Columns two and three are neighbors. In the top two rows, kings in those columns always touch.

That leaves three column pairs: one and three, one and four, or two and four.

The bottom two kings have the same three column pairs. Now let's split the rows into cases.

Case one: both top kings are in row one. That's three ways, one for each column pair.

Row two is empty, so the top kings can't touch the bottom kings.

The bottom kings pick from three column pairs, and each king picks row three or row four.

Three times two times two is twelve. So case one gives three times twelve, which is thirty-six.

Case two: both top kings are in row two. Again, that's three ways.

A bottom king in row three would touch the king above it, in the top half. So both must use row four.

They still have three column pairs. Three times three is nine.

Case three: the top left king is in row one, and the top right king is in row two. Three ways again.

The bottom right king needs row four. But the bottom left king can use row three or row four.

So the bottom has three times two, or six ways. Three times six is eighteen.

But look at the center! These two kings touch, corner to corner.

Then the other two must be in the far corners. So that's just one bad placement, and seventeen are left.

Case four is the mirror image, with the top left king lower. That's seventeen more.

Thirty-six plus nine plus seventeen plus seventeen is seventy-nine. The answer is D!

## Solution 2: Columns, then rows

Here's a faster way. In its quarter, each king makes two choices: a column and a row.

Call a column or row INSIDE if it's next to a middle line, and OUTSIDE if it's along the edge.

The two top kings touch exactly when both are in inside columns.

The top pair has two times two, or four, column choices. Take away the bad one, and three are left.

The bottom pair has three ways too. Three times three is nine ways to choose all the columns.

Now do the same with rows. The two left kings touch exactly when both are in inside rows.

So the left pair has three ways, and the right pair has three. That's nine ways to choose all the rows.

Any column plan can go with any row plan. So multiply: nine times nine is eighty-one.

Are we done? Not yet! We never checked the blocks that are diagonal from each other.

Kings in those quarters can touch only at the center point.

If these two do, the other two are pushed out to the corners. That's one bad placement.

The other diagonal gives one more. Eighty-one minus two is seventy-nine. It matches!

Use this way when every piece has its own block. Just remember to check the corners.

## Common traps

Choice E, eighty-one, forgets the center. Two of those placements have kings touching at a corner.

Choice C, seventy-seven, is what you'd get if you counted each bad placement twice, once for each touching king.

Choice B, seventy-two, is eight times nine. You'd get it by taking one from a nine before multiplying.

Choice A, sixty-three, is seven times nine. It's what you'd get by taking two from a nine before multiplying.

But each bad one is a whole placement, one of the eighty-one. So subtract at the very end.

## Your turn

Your turn! Now the board has two rows and six columns.

Place three identical kings so that no two touch, even at a corner. How many ways are there?

Pause the video, and start by cutting the board into blocks.

*(Pause and try it: 5 s countdown)*

Cut it into three blocks, two by two. Each block gets exactly one king.

Each king is in the left or right column of its block. If one goes right and the next goes left, they touch.

So once a king goes right, every king after it must go right too.

That gives four column plans: zero, one, two, or three kings on the right.

The rows don't matter for touching here, so they're free. Two times two times two is eight.

Four times eight is thirty-two. The answer is thirty-two ways!

## Recap

Cut the board into blocks that hold one piece each. Count columns, count rows, then check the corners.

Keep that pencil moving, and I'll see you next time!
