# Every Bad Path Has a Secret Twin | AMC 8 Counting

## The question

Every path that pokes above this line has a secret twin that ends somewhere else.

A path walks from the bottom-left corner of this five by five grid to the top-right corner.

Each step is one unit right or one unit up. It may never go above the diagonal, but it may touch it.

How many such paths are there? Here are the choices.

Hi, I'm Vantee.

Every path has ten steps: five to the right, and five up.

This staircase hugs the diagonal, so it counts. So does this one: along the bottom, then up.

Our job: count every path that stays on or below the diagonal.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a counting table

Welcome back! Let's write a number at every point: how many good paths reach it.

To reach a point, your last step came from the left, or from below.

So each number is the number on its left, plus the number below it.

Points above the diagonal are off limits. They get a zero.

The bottom row is all ones. The only way there is straight to the right.

On the diagonal, the left neighbor is off limits. So a diagonal point copies the number below it.

Row one: the diagonal copies one. Then one plus one is two, then three, four, and five.

Row two: copy the two. Then two plus three is five, five plus four is nine, and nine plus five is fourteen.

Row three: copy the five. Then five plus nine is fourteen, and fourteen plus fourteen is twenty-eight.

Row four: copy the fourteen. One more sum: fourteen plus twenty-eight.

That's forty-two! And the top corner copies it. Choice C.

## Solution 2: the mirror trick

Here's a clever way: count ALL the paths, then take away the bad ones.

With no rule, just pick which five of the ten steps go up.

Ten choices for the very first up-step, nine for the next, and so on down to six.

But the order of the five doesn't matter, so divide by five times four times three times two times one. Two hundred fifty-two!

A bad path goes above the diagonal. Its first bad step lands on this dashed line, one step higher.

At that first touch, flip the rest in the dashed line. Rights become ups, ups become rights.

The flipped path ends at the corner's mirror image: one left and one up.

That's the point four, six. Every bad path gets its own twin ending there!

Going back works too. Every path to four, six starts below the dashed line and ends above it.

So it must touch the line. Flip it back there, and you get a bad path. They pair up perfectly!

So count the paths to four, six. Pick which four of the ten steps go right.

Ten times nine times eight times seven, over four times three times two times one. Two hundred ten bad paths.

Two hundred fifty-two minus two hundred ten is forty-two. Same answer!

When would you pick this one? On a huge grid, where the table would take forever.

## Common traps

Choice A, fourteen, is the number at the point four, four: what you'd get if you stopped one point too soon.

Choice B, thirty-two, is what you'd get if you thought the diagonal doubles: one, two, four, eight, sixteen, thirty-two.

But the real diagonal goes one, one, two, five, fourteen, forty-two. Build the table, don't guess!

Choice D, one hundred twenty-six, is half of two hundred fifty-two. By symmetry, forty-two paths stay on or above the line, too.

But two hundred fifty-two minus forty-two minus forty-two leaves one hundred sixty-eight paths that cross the line. So it's not half.

Choice E, two hundred fifty-two, is what you'd get if you ignore the diagonal and count every path.

Here's a great habit: when a grid has a wall, give every blocked point a zero, and keep adding.

## Your turn: a wider grid

Your turn! Same rule, but now the path ends six to the right and four up. How many paths?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A wider grid: the answer

Let's use the mirror trick. With no rule, pick which four of the ten steps go up. That's two hundred ten again.

Now flip the end point, six, four, in the dashed line. It lands on the point three, seven.

Paths to three, seven: pick which three steps go right. Ten times nine times eight, over three times two times one. One hundred twenty.

Two hundred ten minus one hundred twenty is...

Ninety!

## Recap

The big idea: each point gets the number on its left plus the number below. Blocked points get zero.

For a diagonal wall, flip each bad path at its first touch of the line just above. Count the twins.

Grab some graph paper, try both the table and the mirror, and I'll see you soon!
