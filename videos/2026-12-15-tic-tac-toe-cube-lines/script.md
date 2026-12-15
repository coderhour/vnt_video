# Lines through a cube of 64 dots

## The question

Sixty-four dots in a cube. More lines hit four dots, or exactly three?

Guess now!

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle.

Mark every point x, y, z where each coordinate is zero, one, two or three.

That's sixty-four points. How many lines pass through at least three of them?

Choice A, seventy-two. Choice B, seventy-six. Choice C, one hundred forty.

Choice D, one hundred forty-eight. Or choice E, two hundred ninety-six.

So the dots fill a block: four long, four wide and four tall.

We count every straight line, slanted ones too, that hits three or more dots.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by direction

Welcome back! The dots on any line are evenly spaced. Call that gap one hop.

Three dots need two hops. Two hops of two would stretch four, but the block is only three wide.

So a hop changes each coordinate by zero or one, up or down.

That leaves three kinds of lines: straight, flat diagonal, and space diagonal.

Straight lines run along an edge direction, and each one hits all four dots.

Pick one of three directions. Then the line is fixed by where it pokes through a face.

A face has sixteen spots. Three times sixteen is forty-eight lines.

Flat diagonals stay inside one layer of the cube.

In a four-by-four layer, each diagonal direction has one long diagonal with four dots.

Beside it sit two shorter ones with three dots. The next ones have only two.

So one layer holds two directions times three lines: six lines.

Layers face three ways, four of each. Twelve layers, times six, is seventy-two lines.

Space diagonals change all three coordinates at once, like corner to opposite corner.

The cube has four long diagonals, so there are four of these directions.

Slide a long diagonal one step along x, y or z, either way. It keeps three dots.

That's six neighbors, so seven lines per direction. Four times seven is twenty-eight.

Forty-eight, plus seventy-two, plus twenty-eight: one hundred forty-eight. The answer is D!

And your guess? Four-dot lines: forty-eight, plus twenty-four, plus four. That's seventy-six.

Three-dot lines: forty-eight plus twenty-four, just seventy-two. Four dots win, by four!

## Solution 2: a bigger cube

Here's a slicker way. First, count only the lines through all four dots.

Wrap the block in one more layer of dots. Now it's six by six by six.

Extend a four-dot line one hop past each end. Both ends land on the new layer.

And each new dot ends exactly one such line. A minus one steps up, a four steps down.

The new layer has two hundred sixteen minus sixty-four dots: one hundred fifty-two.

Two ends per line, so one hundred fifty-two over two is seventy-six lines.

Now count middles: the center dot of three dots in a row, one hop apart.

A four-dot line holds two such triples. A three-dot line holds just one.

A middle can't sit on the edge where it moves. That coordinate must be one or two.

Straight: two times sixteen is thirty-two middles each. Three directions make ninety-six.

Flat diagonal: two times two times four is sixteen each. Six directions make ninety-six.

Space diagonal: two times two times two is eight each. Four directions make thirty-two.

That's two hundred twenty-four triples. Each four-dot line was counted one extra time.

Two hundred twenty-four minus seventy-six: one hundred forty-eight again!

Pick this way when you'd rather multiply than draw every line.

## Common traps

Choice A, seventy-two, counts only the lines with exactly three dots.

Choice B, seventy-six, counts only four-dot lines: the wins in four-by-four-by-four tic-tac-toe.

Choice C, one hundred forty, is what you'd get if you slid each long diagonal only along x and y.

That gives four neighbors, not six. Four directions, two lines each: eight lines missing.

Choice E, two hundred ninety-six, counts every line twice, one time per end.

## Your turn: a smaller cube

Your turn! Shrink it to a three-by-three-by-three cube: twenty-seven dots.

How many lines pass through three of the dots?

Pause the video and count the lines!

*(Pause and try it: 5 s countdown)*

Now every line needs all three dots, so the bigger cube trick fits perfectly.

Five cubed minus three cubed is one hundred twenty-five minus twenty-seven: ninety-eight.

Two ends per line: forty-nine lines.

Check by direction: twenty-seven straight, eighteen flat, four space. Forty-nine!

## Recap

The big idea: a hop moves each coordinate by zero or one, so sort lines by direction.

To count full lines fast, wrap the cube in one more layer and count the ends.

You've got this!
