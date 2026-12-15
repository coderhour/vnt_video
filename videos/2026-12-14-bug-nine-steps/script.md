# A Bug Takes Nine Steps on a 5×5 Grid | AMC 8-Style Level 5

## The question

Nine steps from the corner, and Zora's bug could stop right beside where it began!

Hi, I'm Vantee.

A bug starts on a corner square of a five by five grid.

Each step, it moves to a square that shares a side with the one it's on.

After exactly nine steps, how many different squares could it be on?

Nine, twelve, thirteen, twenty-four, or twenty-five?

No diagonal moves: up, down, left, or right, one square at a time.

It may turn back and visit a square again. We want every square where step nine could end.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: color the grid

Welcome back! Let's paint the grid like a checkerboard, starting with a dark corner.

Every step goes to a square next door, and next-door squares always have different colors.

So each step flips the color: dark, light, dark, light, and so on.

Nine is odd, so after step nine the bug must be on a light square.

How many light squares are there? The grid has twenty-five squares in all.

Count the dark ones row by row: three, two, three, two, three. That makes thirteen.

But wait. Can the bug really reach every light square in exactly nine steps?

Count the fewest steps to each square: steps right plus steps down.

The light squares need one, three, five, or seven steps. None needs more than seven.

Extra steps are easy: hop to a neighbor, then hop right back.

That adds two steps on the same square. Seven becomes nine, and so do one, three, and five.

So the bug could end on any light square. Twenty-five minus thirteen dark ones leaves…

Twelve!

## Solution 2: step numbers

Here's a second way, with numbers instead of colors.

Number the rows and columns from zero to four. Each square gets its row plus its column.

The start gets zero, the far corner gets eight, and each diagonal stripe shares one number.

Every step changes the row or the column by one, so the number goes up or down by one.

Start at zero and change by one, nine times: you always end on an odd number.

The odd stripes are one, three, five, and seven. They hold two, four, four, and two squares.

Each is seven or less, so back and forth hops stretch every one of them to nine.

Two plus four plus four plus two equals…

Twelve again!

When would you pick this one?

When you need the exact step count to every square, the numbers hand it to you.

## Common traps

Twenty-five counts every square on the board. But the color rule rules out the dark ones.

Thirteen counts the dark squares, the corner's own color. Those need an even number of steps.

Twenty-four is what you would get if you counted every square except the start.

But the dark squares besides the start are still the wrong color after nine steps.

Nine counts one square for each step, as if the bug could never repeat a square.

But the question isn't about one path. It asks for every square where some path could end.

## Your turn: a six by six grid

Your turn! Now the bug starts on a corner of a six by six grid.

After exactly eight steps, how many different squares could it be on?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Six by six: the answer

Eight is even, so the bug ends on the corner's color: half of thirty-six, eighteen squares.

The far corner needs ten steps, too many. Every other dark square needs eight or fewer.

So eighteen minus the far corner leaves…

Seventeen squares!

## Recap

Here's the key: odd steps land on the other color, even steps land on the start's color.

Then check that every square of that color is close enough to reach.

Grab a checkerboard, march a coin nine steps, and see where it lands. Have fun exploring!
