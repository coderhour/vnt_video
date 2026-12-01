# 5 Turns, Never Above the Diagonal | AMC 10 Counting

## The question

Under this line, five-turn and nine-turn paths tie exactly.

So how many paths make exactly five turns?

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. A path walks from zero zero to seven seven.

It takes fourteen steps, and each step goes one unit right or one unit up.

It may touch the line y equals x, but it never rises above it.

A turn is where a right step meets an up step, or an up step meets a right step.

How many such paths have exactly five turns?

Is it eighty-four, one hundred five, one hundred twenty, one hundred seventy-five, or two hundred twenty-five?

Every path has seven right steps and seven up steps. This one turns five times.

It stays under the line, so it counts. Our job: count every path like it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the middle corner

Welcome back! An up step first would poke above the line, so the first step goes right.

And the last step goes up, into seven seven from below.

Five turns cut the path into six runs: right, up, right, up, right, up.

Only the two top corners, where an up run ends, could poke above the line.

So here's the rule: both top corners must sit on or below the line.

Now look at the middle corner, where the second right run turns up.

In our path, it sits at the point five, two. That's three steps right of the line.

The first top corner sits on its row, to its left, on or below the line: three spots.

The second top corner sits straight above it, up to the line. Also three spots.

Pick one of each, and the whole staircase is locked in. Three times three: nine paths.

So a middle corner that's three steps from the line carries three squared paths.

Where can the middle corner go? Not on the line, or the first top corner has no room.

Its row is at least one, and its column at most six, so every run gets a step.

That leaves fifteen spots. Let's group them by their distance from the line.

One step from the line: five spots, one path each. That's five.

Two steps away: four spots, four paths each. That's sixteen.

Three steps away: three spots, nine paths each. That's twenty-seven.

Four steps: two spots, sixteen each, thirty-two. Five steps: one spot, twenty-five paths.

Five, plus sixteen, plus twenty-seven, plus thirty-two, plus twenty-five makes…

One hundred five! The answer is choice B.

## Solution 2: flip the corners

Clever check: ignore the line. A path that starts right and ends up is set by its top corners.

They use two different columns and two different rows, each from one to six.

Two columns: fifteen ways. Two rows: fifteen ways. That's two hundred twenty-five paths.

Now flip both top corners across the line, and redraw the staircase.

Flip a path that stays below, and its corners land on or above the line. So the two groups match.

Fifteen paths have both corners right on the line. They sit in both groups.

Some paths have one corner above the line and one below. They sit in neither group.

First corner above, second below: then four different numbers line up in order.

Choose four of the six: fifteen ways. The other way round gives fifteen more. Thirty in all.

Two hundred twenty-five, minus thirty, plus the fifteen we need twice, gives two hundred ten.

Half of that, one hundred five paths, stay under the line. Same answer!

Use this way when flipping across a line pairs up good and bad paths.

## Common traps

Choice E, two hundred twenty-five: that's every such path with the line ignored.

Choice C, one hundred twenty: that's what you'd get if you forgot the thirty mixed paths.

Then two hundred twenty-five plus fifteen, cut in half, gives one hundred twenty.

Choice D, one hundred seventy-five, counts four runs each way: eight runs, so seven turns.

Choice A, eighty-four, is too few: we found one hundred five different paths.

## Your turn: a six by six grid

Your turn! Now the path goes from zero zero to six six, still never above the line.

How many of these paths have exactly five turns?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Six by six: the answer

Now the corners use rows and columns one to five, so the middle corner has ten spots.

Four spots are one step away, three are two away, two are three away, one is four away.

Four, plus three times four, plus two times nine, plus sixteen gives…

Fifty paths!

Check by flipping: one hundred, minus ten mixed, plus ten on the line, then halved. Fifty again!

## Recap

Cut a grid path into runs at its turns. Only the top corners can poke above the line.

Then find the corner that controls the rest, and count the choices around it.

Next time you see a staircase, count its corners. Happy solving!
