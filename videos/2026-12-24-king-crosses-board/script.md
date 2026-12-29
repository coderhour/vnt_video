# King on a 4 by 4 Board: How Many Ways Across? | AMC 8-Style Level 4

## The question

A chess king heads for the far corner. How many different trips?

Hi, I'm Vantee.

A king starts in the bottom-left square of a four by four board.

Each move takes it one square right, one square up, or diagonally one up and one right.

In how many ways can it reach the top-right square?

Twenty, twenty-seven, forty-eight, sixty-three, or sixty-four?

A trip is a list of moves, in order. Change the list, and it's a different trip.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fill in the board

Welcome back! In each square, let's write how many ways the king can get there.

The start gets a one. The king is already there, so there's one way: don't move.

To reach a square in the bottom row, the king can only go right. So each one there gets a one.

To reach a square on the left side, it can only go up. All ones again.

For any other square, the last move came from the left, from below, or from the diagonal.

Those are three separate groups of trips. So we add the three numbers.

Second row: one plus one plus one is three. Then three plus one plus one is five. The last is seven.

Third row: one plus three plus one is five. Then five plus five plus three is thirteen.

Next to it, thirteen plus seven plus five is twenty-five.

The board is a mirror image across the long diagonal. So the top row starts one, seven, twenty-five.

For the last square, we add twenty-five, twenty-five and thirteen. The king has

Sixty-three ways!

## Solution 2: sort by diagonal moves

Let's check it another way. Sort the trips by how many diagonal moves they use.

The king must go three right and three up. With no diagonals, that's six moves.

Pick three of the six spots for the rights: six times five times four, over six orders. That's twenty.

One diagonal replaces one right and one up. That leaves one diagonal, two rights and two ups.

Two rights and two ups have six orders: pick two of four spots for the rights, four times three over two.

The diagonal can go before, between, or after those four: five spots. Five times six is thirty.

With two diagonals, there's one right and one up. Four spots for the right, then three for the up: twelve.

With three diagonals, there's just one trip, straight to the corner.

Twenty plus thirty plus twelve plus one is sixty-three. Same answer!

When would you pick this one? When there are just a few cases, and each one is quick to count.

## Common traps

Twenty is what you get with only right and up moves. It forgets the diagonal.

Twenty-seven is what you'd get if you took three choices, three times: three times three times three.

But a trip can take anywhere from three to six moves. And at the edge, some choices are gone.

Sixty-four is what you'd get if you multiplied four times four times four. But no step here has four choices.

Forty-eight has a quick test. The ones are odd, and three odd numbers always add up to an odd number.

So every number on this board is odd. That rules out forty-eight, and sixty-four as well.

## Your turn: a wider board

Your turn! Same king, same moves, but now the board is five squares wide and three squares tall.

In how many ways can it get from the bottom-left square to the top-right square?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Wider board: the answer

Ones along the bottom, and ones up the left side. Then add three neighbors each time.

The second row goes one, three, five, seven, nine.

Third row: one plus three plus one is five. Then five plus five plus three is thirteen.

Then thirteen plus seven plus five is twenty-five.

For the last square, we add twenty-five, nine and seven. That's

Forty-one ways!

## Recap

The big idea: ask where the last move came from, and add up the ways to reach those squares.

Try it with a real king on a real chessboard. See you next time!
