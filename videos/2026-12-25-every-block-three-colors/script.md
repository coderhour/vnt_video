# How Many of 6,561 Survive? | AMC 10 Grid Coloring

## The question

Eight squares and three colors make over six thousand paintings.

One tiny rule wipes out most of them.

Each of the eight squares in a two by four grid is painted red, white or blue.

How many ways can we paint it so that every two by two block contains all three colors?

Hi, I'm Vantee.

Choice A, three hundred eighty-four. Choice B, five hundred seventy-six. Choice C, five hundred eighty-eight.

Choice D, seven hundred twenty. Choice E, nine hundred eighty-four.

There are three of these blocks, and they overlap.

Each block needs a red, a white and a blue. The fourth square is free, so neighbors may match.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Column by Column

Let's build the grid one column at a time.

Two neighboring columns make one block. So a new column only has to fit the column right before it.

Columns come in two types. If both squares match, call it a double. There are three doubles.

If the squares differ, call it a mix. Three choices on top, then two below: six mixes.

Say a column is a double, like red over red. What can come next?

White and blue are both missing, so the next column needs both.

White over blue, or blue over white. That's two ways, and both are mixes.

Now say a column is a mix, like red over white. Only blue is missing.

Blue over blue works. That's one double.

With just one blue, it goes on top or on the bottom, and the other square is red or white.

Two times two is four mixes.

Now let's make a table. It counts the paintings so far, sorted by their last column.

A new double can only follow a mix, in one way. So new doubles equal old mixes.

New mixes are two for each old double, plus four for each old mix.

Column one: three doubles and six mixes.

Column two: six doubles. Two times three, plus four times six, is thirty mixes.

Column three: thirty doubles. Two times six, plus four times thirty, is one hundred thirty-two mixes.

Column four: one hundred thirty-two doubles.

And two times thirty, plus four times one hundred thirty-two, is five hundred eighty-eight mixes.

The last column can be either type, so add them both.

The answer is seven hundred twenty!

## Solution 2: Place the Doubles

Here's another way. First decide WHERE the doubles go.

Two doubles can't be neighbors, because that block would have at most two colors.

Then multiply across. From mix to mix, times four. From mix to double, times one. From double to mix, times two.

With no doubles, six times four times four times four is three hundred eighty-four.

With one double in column one, three times two times four times four is ninety-six.

In column two, six times one times two times four is forty-eight.

Flip the grid left to right, and every block keeps its colors. So columns three and four give forty-eight and ninety-six.

All four add up to two hundred eighty-eight.

With doubles in columns one and three, three times two times one times two is twelve.

Flip it: columns two and four give twelve more.

Columns one and four give three times two times four times one. That's twenty-four, so forty-eight in all.

Three doubles can't fit without touching. So add the three cases: seven hundred twenty again!

Pick the table when the grid is long. Use this way to double-check a short one.

## Common traps

Choice A, three hundred eighty-four, only counts grids where every column is a mix.

Choice C, five hundred eighty-eight, forgets the grids that end in a double.

Choice E, nine hundred eighty-four, counts two doubles after each mix. But flip blue over blue, and it's the same column!

Choice B, five hundred seventy-six, is what you'd get from thirty-six two-column paintings, times four, times four.

But times four only works from mix to mix. It misses the doubles.

## Your turn: a variant

Your turn! Same grid, same rule, but the first column is already painted red over red.

How many ways are there to finish the painting?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The table now starts with one double and zero mixes.

Column two: zero doubles and two mixes. Column three: two doubles and eight mixes.

Column four: eight doubles. Two times two, plus four times eight, is thirty-six mixes.

Eight plus thirty-six: the answer is forty-four!

## Recap

Sort the paintings by what the next step cares about. Here, that's the last column.

Then count one step at a time, and add every type at the end.

Keep that pencil moving!
