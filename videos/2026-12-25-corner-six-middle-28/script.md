# One Random Cell, How Many Squares? | AMC 10-Style Level 4

## The question

This corner cell sits inside only six squares.

This middle cell sits inside TWENTY-EIGHT!

Hi, I'm Vantee.

One of the thirty-six unit squares in a six by six grid is chosen at random.

Look at squares of any size, with their sides on the grid lines.

What is the expected number of them that contain the chosen unit square?

Let's call each unit square a cell. A cell also counts as a square that contains itself.

Expected number means the average here, because every cell is equally likely.

So we want the average over all thirty-six cells.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: A number in every cell

Let's write a number in each cell: how many squares contain it. Then we'll average them.

Start in the corner. A square of any size can hold this cell only by sitting in the corner too.

There are six sizes, one by one up to six by six. So the corner gets six.

Move over to column two. Squares still touch the top edge, but most can slide sideways.

Widths two, three, four and five can start in column one or column two. That's two spots each.

Widths one and six have one spot each. Add up all the spots, and this cell gets ten.

In column three, the spots for widths one to six are one, two, three, three, two, one.

Add them up, and this top cell gets twelve.

Away from the top edge, squares can slide up and down too.

So for each size, multiply the sideways spots by the up-and-down spots.

For row three, column three, that's one, four, nine, nine, four, one. Add them: twenty-eight!

The same way, row two, column two gets eighteen. Row two, column three gets twenty-two.

Swap rows and columns: nothing changes. So this quarter's other cells get ten, twelve, twenty-two.

Flip this quarter over the middle lines, and the same nine numbers fill the whole grid.

So the average of one quarter is the average of the whole grid.

The three rows add up to twenty-eight, fifty and sixty-two. That's one hundred forty.

Share it among nine cells: one hundred forty over nine. Choice C!

## Solution 2: Ask the squares instead

That was a lot of careful counting. Let's flip the question!

Don't ask a cell how many squares contain it. Ask a square how many cells it covers.

Imagine every square drops one chip on each cell it covers.

Then a cell gets one chip from each square that contains it. So the chips ARE our numbers!

Now count chips by size. Thirty-six one by one squares drop one chip each: thirty-six chips.

A two by two has five spots across and five down. Twenty-five squares, four chips each: one hundred.

Three by three: four spots each way. Sixteen squares, nine chips each: one hundred forty-four.

Four by four: nine squares, sixteen chips each. One hundred forty-four again!

Five by five: four squares, twenty-five chips each. That's one hundred.

Last, the one big square drops thirty-six chips.

Altogether, that's five hundred sixty chips on thirty-six cells.

Divide the top and bottom by four, and we get one hundred forty over nine. It matches!

Choose this way when cells get different numbers, but same-size squares cover equally many cells.

## Common traps

Now the traps. The whole grid has ninety-one squares, and three wrong choices share out that number.

Choice A is what you'd get if you shared ninety-one among the nine cells of a quarter.

Choice B is what you'd get if you shared it among the six sizes.

Choice E is what you'd get if you shared it among the four quarters.

But ninety-one counts each square just once. A big square must count once for EVERY cell it covers.

Choice D is what you'd get from one hundred forty over eight. A quarter has nine cells, not eight.

## Your turn: a variant

Your turn! Now the grid is four by four, and one of its sixteen cells is chosen at random.

What is the expected number of squares, of any size, that contain the chosen cell?

Pause the video and count the chips!

*(Pause and try it: 5 s countdown)*

Sixteen one by one squares drop one chip each: sixteen chips.

Nine two by two squares drop four chips each: thirty-six chips.

Four three by three squares drop nine chips each: thirty-six chips again.

The one big square drops sixteen chips. That's one hundred four chips in all.

Share them among sixteen cells, and the average is six and a half!

## Recap

When counting from the cells is slow, count from the squares.

Add up how many cells each square covers, then divide by the number of cells.

Next, try a five by five grid on your own. Keep that pencil moving!
