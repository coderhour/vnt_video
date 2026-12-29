# 3 Hexagon Corners: Right Triangle? | AMC 8 Probability

## The question

Three random corners of a hexagon. Will their triangle have a square corner?

Hi, I'm Vantee.

Here's an AMC 8-style question. Three different vertices of a regular hexagon are chosen at random.

What is the probability that they are the vertices of a right triangle?

Is it one over five, three over ten, two over five, one over two, or three over five?

Vertices are corners. A right triangle has one angle of exactly ninety degrees.

So we need two counts: all the triangles, and the right triangles.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: find the long diagonals

Welcome back! First, all the triangles. Pick the corners one by one: six choices, then five, then four.

Six times five times four is one hundred twenty. But the same three corners can come in six orders.

One hundred twenty divided by six is twenty triangles.

Now, where do right angles come from? All six corners sit on one circle.

Three long diagonals go through its center. Use one as a side, and pick any other corner.

Join it to the center. That makes two small triangles. Each has two equal sides: both are radii.

Equal sides give equal angles. Our corner's angle is made of one angle from each matching pair.

Together, the two pairs fill the big triangle's one hundred eighty degrees. Our corner gets half: ninety!

It works the other way too. On a circle, a right angle always faces a side through the center.

So count the long diagonals: three. Each one leaves four other corners for the third spot.

Can a triangle use two long diagonals? No, they meet at the center, not a corner. So no repeats.

Three times four is twelve right triangles, out of twenty. The probability is…

Three over five! That's choice E.

## Solution 2: sort by gaps

Let's check by sorting all twenty triangles. Count the steps from corner to corner, going around.

The three gaps add up to six. Gaps one, one, four means three corners in a row.

The middle one is a corner of the hexagon: one hundred twenty degrees. The other two are thirty each.

Any of the six corners can be the middle one, so that's six triangles, and none is right.

Gaps two, two, two make equal sides: every angle is sixty. Start on a corner or its neighbor: just two.

The only other gaps that add to six are one, two and three. Three steps is a long diagonal: a right triangle!

Twenty minus six minus two is twelve. Twelve out of twenty again!

## Common traps

Now the traps. Three over ten is six out of twenty. It gives each long diagonal only two other corners, not four.

One over five is the chance that TWO random corners are opposite. But we're choosing three.

Two over five is eight out of twenty. Those are the triangles that are NOT right.

One over two would need ten right triangles. But three long diagonals make equal shares.

So the count must be a multiple of three, and ten isn't.

## Your turn: sixteen sides

Your turn! Now choose three different corners of a regular polygon with sixteen sides.

What is the probability that they make a right triangle?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Sixteen corners make eight opposite pairs. Each pair leaves fourteen corners for the third spot.

Eight times fourteen is one hundred twelve right triangles.

All triangles: sixteen times fifteen times fourteen, divided by six. That's five hundred sixty.

And one hundred twelve fits into five hundred sixty exactly five times. So the probability is…

One over five!

## Recap

The big idea: when the corners sit on a circle, a right angle always faces a diameter.

So count the diameters, then the corners that are left. Then compare with all the triangles.

Now hunt for hexagons around your house, and I'll see you soon!
