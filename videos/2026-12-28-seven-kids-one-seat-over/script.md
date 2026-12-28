# Can You Count This Round Table Shuffle? | AMC 10 Counting

## The question

The tempting answer is twenty-nine. It's wrong, and here's the trap.

Hi, I'm Vantee.

Seven kids sit in seven chairs around a round table.

They all stand up and sit again, one child per chair.

Each child takes their own chair, or one of the two chairs next to it.

How many seatings are possible, counting the one where everyone is back in their own chair?

Choices: twenty-one, twenty-nine, thirty, thirty-one, or fifty-eight?

So every child moves at most one chair: left, right, or not at all.

And it's a circle, so chair seven and chair one are neighbors too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The key: shift or swap

Welcome back! Let's follow one child. Child one moves clockwise, into chair two.

Now chair one is empty. Who can sit there? Only child two or child seven.

If child two takes it, children one and two just swapped. A neighbor swap!

If child seven takes it, chair seven is empty. Only child six can fill it now.

Then child five fills chair six, and so on, all the way around.

Everyone moves one chair clockwise. A full shift!

The same thing happens counterclockwise. So there are only two kinds of seatings.

Kind one: everyone shifts the same way. Clockwise or counterclockwise, that's two seatings.

Kind two: every child who moves swaps with a neighbor, and no child is in two swaps.

So we count sets of neighbor swaps that don't touch. Let's do it two ways.

## Solution 1: count the swaps

Let's make a list, sorted by the number of swaps.

Zero swaps: everyone stays in their own chair. That's one seating.

One swap: a ring of seven chairs has seven neighbor pairs. So seven seatings.

Two swaps: pick the first pair in seven ways.

The second pair can't share a child, so it can't be that pair or the two beside it.

That leaves seven minus three, which is four. But each set got counted twice, in either order.

Seven times four, over two, is fourteen.

Three swaps use six children, so just one child stays put.

The child in the next chair can't swap with them, so they swap with the child after that.

Keep going around the ring, and the three swaps fit in just one way.

Any of the seven children can be the one who stays. So that's seven seatings.

Four swaps would need eight children, and we only have seven. So the list is done.

One plus seven plus fourteen plus seven is twenty-nine swap seatings.

Add the two full shifts, and the answer is… thirty-one!

## Solution 2: the Fibonacci row

Here's a faster way. First, put the chairs in a straight row, with no wrap-around.

Look at the last child in the row. They stay, or they swap with the child beside them.

Stay, and the rest is a row one shorter. Swap, and the rest is a row two shorter.

So each count is the sum of the two before it. One chair: one way. Two chairs: two ways.

Then three, five, eight, thirteen, twenty-one. The Fibonacci pattern!

Now close the ring. Do the children in chairs seven and one swap?

If they don't, every swap sits in the row from chair one to chair seven. Twenty-one ways.

If they do, chairs two through six form a row of five. Eight ways.

Twenty-one plus eight is twenty-nine. Plus the two shifts: thirty-one again!

When would you pick this one? When the ring is big and the list gets long.

## Common traps

Choice A, twenty-one, is what a straight row gives: no swap across seven and one, no shifts.

Choice B, twenty-nine, counts every swap set but forgets the two full shifts.

Choice C, thirty, counts just one shift. But a shift can go two directions!

Choice E, fifty-eight, is what you'd get if you doubled twenty-nine for the two directions.

But only the full shift comes in two directions. So add two, don't double.

## Your turn: nine chairs

Your turn! Same rule, but nine children around a round table. How many seatings?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Nine chairs: the answer

Grow the Fibonacci list: twenty-one, thirty-four, fifty-five. A row of nine gives fifty-five.

If chairs nine and one swap, chairs two through eight make a row of seven: twenty-one.

Fifty-five plus twenty-one is seventy-six. Add the two shifts, and the answer is seventy-eight!

## Recap

Here's the big idea. When everyone moves at most one seat around a circle,

it's either a full shift, or neighbor swaps that don't touch.

Count the swaps with the Fibonacci pattern, and never forget the two shifts.

Now go try the variant again without me!
