# Six Blocked Points on a Path Grid | AMC 10 Counting

## The question

This line blocks just six points. How many paths does that cost us?

A path walks from the bottom-left corner of this five by five grid to the top-right corner.

Each step is one unit right or one unit up. The path never goes below the line y equals x minus two.

How many such paths are there? Here are the choices.

Hi, I'm Vantee.

Every path has ten steps: five to the right, and five up.

The line starts two steps right of the corner. Then it climbs one up for each one across.

This path only touches the line, so it counts. This one steps below the line, so it's out.

Our job: count every path that stays on or above the line.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a counting table

Welcome back! Let's write a number at every point: how many good paths reach it.

To reach a point, your last step came from the left, or from below.

So each number is the number on its left, plus the number below it.

Points below the line are off limits. They get a zero.

The rest of the bottom row is ones: just walk right. The left column is ones, too: just walk up.

On the line, the point below is off limits. So a point on the line copies its left neighbor.

Row one: one plus one is two, and two plus one is three. On the line, copy the three.

Row two: one plus two is three, three plus three is six, and six plus three is nine. Copy the nine.

Row three: one plus three is four, four plus six is ten, and ten plus nine is nineteen.

Nineteen plus nine is twenty-eight. On the line, copy the twenty-eight.

Row four: one plus four is five, five plus ten is fifteen, and fifteen plus nineteen is thirty-four.

Thirty-four plus twenty-eight is sixty-two. Sixty-two plus twenty-eight is ninety.

Top row: one plus five is six, six plus fifteen is twenty-one, and twenty-one plus thirty-four is fifty-five.

Fifty-five plus sixty-two is one hundred seventeen. One more sum: one hundred seventeen plus ninety.

That's two hundred seven! Choice C.

## Solution 2: the mirror trick

Here's a clever way: count ALL the paths, then take away the bad ones.

With no rule, just pick which five of the ten steps go up.

Ten choices for the very first up-step, nine for the next, and so on down to six.

But the order of the five doesn't matter, so divide by five times four times three times two times one. Two hundred fifty-two!

A bad path goes below our line. Its first bad step lands on this dashed line, one step lower.

At that first touch, flip the rest in the dashed line. Rights become ups, ups become rights.

The flipped path ends at the corner's mirror image: three right and three down.

That's the point eight, two. Every bad path gets its own twin ending there!

Going back works too. Every path to eight, two starts above the dashed line and ends below it.

So it must touch the line. Flip it back there, and you get a bad path. They pair up perfectly!

So count the paths to eight, two. Pick which two of the ten steps go up.

Ten times nine, over two times one. Forty-five bad paths.

Two hundred fifty-two minus forty-five is two hundred seven. Same answer!

When would you pick this one? On a huge grid, where the table would take forever.

## Common traps

Choice A, forty-two, is what you'd get if the wall were the diagonal itself, from corner to corner.

Choice B, forty-five, is what you'd get if you stopped at the bad paths and forgot to subtract.

Choice D, two hundred ten, is what you'd get if you counted the paths that dip below the diagonal.

Choice E, two hundred fifty-two, is what you'd get if you ignore the line and count every path.

Here's a great habit: touching is allowed, so flip in the dashed line, one step past the wall.

## Your turn: the line moves

Your turn! Same grid, but the line moves closer to the diagonal: y equals x minus one.

Touching is fine, but never go below it. How many paths now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The line moves: the answer

Let's use the mirror trick. With no rule, there are still two hundred fifty-two paths.

The dashed line sits one step below the new line. Surprise: that's our old line!

Flip the corner in it: two right and two down. It lands on the point seven, three.

Paths to seven, three: pick which three of the ten steps go up.

Ten times nine times eight, over three times two times one. One hundred twenty bad paths.

Two hundred fifty-two minus one hundred twenty is...

One hundred thirty-two!

## Recap

The big idea: each point gets the number on its left plus the number below. Blocked points get zero.

Or flip each bad path at its first touch of the dashed line, count the twins, and subtract.

Keep that pencil moving!
