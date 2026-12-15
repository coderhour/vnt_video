# 8 Kids, Round Table, One Seat Over | AMC 10 Counting

## The question

The tempting answer is forty-seven. It's wrong, and here's the trap.

Hi, I'm Vantee.

Eight children sit in eight chairs around a round table.

They all stand up and sit again, one child per chair.

Each child takes their own chair, or one of the two chairs next to it.

How many seatings are possible, counting the one where everyone is back in their own chair?

Choices: four, thirty-four, forty-seven, forty-eight, or forty-nine?

So every child moves at most one chair: left, right, or not at all.

And it's a circle, so chair eight and chair one are neighbors too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The key: shift or swap

Welcome back! Let's follow one child. Child one moves clockwise, into chair two.

Now chair one is empty. Who can sit there? Only child two or child eight.

If child two takes it, children one and two just swapped. A neighbor swap!

If child eight takes it, chair eight is empty. Only child seven can fill it now.

Then child six fills chair seven, and so on, all the way around.

Everyone moves one chair clockwise. A full shift!

The same thing happens counterclockwise. So there are only two kinds of seatings.

Kind one: everyone shifts the same way. Clockwise or counterclockwise, that's two seatings.

Kind two: every child who moves swaps with a neighbor, and no child is in two swaps.

So we count sets of neighbor swaps that don't touch. Let's do it two ways.

## Solution 1: count the swaps

Let's make a list, sorted by the number of swaps.

Zero swaps: everyone stays in their own chair. That's one seating.

One swap: a ring of eight chairs has eight neighbor pairs. So eight seatings.

Two swaps: pick the first pair in eight ways.

The second pair can't share a child, so it can't be that pair or the two beside it.

That leaves eight minus three, which is five. But each set got counted twice, in either order.

Eight times five, over two, is twenty.

Three swaps use six children, so two children stay put.

The others pair up in swaps, so each stretch between the two holds an even number of chairs.

The six other chairs split as zero and six, or two and four.

Zero and six: the two stay-put chairs are neighbors. That's eight ways.

Two and four: they're three chairs apart. That's eight more ways.

Once those two are chosen, the swaps fit in just one way. Sixteen in all.

Four swaps: everyone swaps. The pairs can start at chair one, or at chair two. That's two.

One plus eight plus twenty plus sixteen plus two is forty-seven swap seatings.

Add the two full shifts, and the answer is… forty-nine!

## Solution 2: the Fibonacci row

Here's a faster way. First, put the chairs in a straight row, with no wrap-around.

Look at the last child in the row. They stay, or they swap with the child beside them.

Stay, and the rest is a row one shorter. Swap, and the rest is a row two shorter.

So each count is the sum of the two before it. One chair: one way. Two chairs: two ways.

Then three, five, eight, thirteen, twenty-one, thirty-four. The Fibonacci pattern!

Now close the ring. Do the children in chairs eight and one swap?

If they don't, every swap sits in the row from chair one to chair eight. Thirty-four ways.

If they do, chairs two through seven form a row of six. Thirteen ways.

Thirty-four plus thirteen is forty-seven. Plus the two shifts: forty-nine again!

When would you pick this one? When the ring is big and the list gets long.

## Common traps

Choice A, four, is what you'd get if nobody could keep their own chair.

Then only the two shifts and the two all-swap seatings are left.

Choice B, thirty-four, is what you'd get in a straight row: no swap across eight and one, no shifts.

Choice C, forty-seven, counts every swap set but forgets the two full shifts.

Choice D, forty-eight, counts just one shift. But a shift can go two directions!

## Your turn: seven chairs

Your turn! Same rule, but seven children around a round table. How many seatings?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Seven chairs: the answer

Use the row trick. The Fibonacci list says a row of seven gives twenty-one.

If chairs seven and one swap, chairs two through six make a row of five. That gives eight.

Twenty-one plus eight is twenty-nine. Add the two shifts, and the answer is thirty-one!

## Recap

Here's the big idea. When everyone moves at most one seat around a circle,

it's either a full shift, or neighbor swaps that don't touch.

Count the swaps with the Fibonacci pattern, and never forget the two shifts.

Keep exploring, and I'll see you next time!
