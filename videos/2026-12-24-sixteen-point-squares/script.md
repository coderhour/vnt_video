# 16 Points: How Many Squares Are Hiding? | AMC 8 Counting

## The question

Sixteen points, and squares hiding everywhere. How many can you catch?

Hi, I'm Vantee.

The figure shows sixteen points in a square array, four rows of four.

How many squares have all four corners among these points?

And here's the twist: count squares of every size, including tilted ones.

Is it fourteen, sixteen, eighteen, twenty, or twenty-one?

Pick any four dots. If they make a perfect square, it counts.

Our job is to count them ALL, without missing any, and without counting any twice.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by size

Welcome back! Let's sort by size, upright squares first. They sit straight, like floor tiles.

The smallest are one by one. The grid is three squares across, and three down.

So that's three times three. Nine!

Two by two squares fit in two spots across, and two spots down. That's four.

Just one three by three square fits. It fills the whole grid, so nothing bigger fits.

Nine, plus four, plus one. That's fourteen upright squares.

Fourteen! Are we done? Not yet. Remember the tilted squares?

Here's the smallest tilted square. This side goes one across, and one down.

The side next to it goes one across too. One plus one is two: a snug two by two box.

We already found four two by two boxes. Each one holds one of these. So, four more!

Now a bigger tilted square. This side goes two across, and one down.

It fits inside a three by three box. And look, it has a mirror twin!

There's just one three by three box, with two tilted squares. That's two more.

A tilted side can only make three as two plus one, or one plus two. No bigger box fits, so that's all.

Fourteen, plus four, plus two makes…

Twenty, choice D!

## Solution 2: the box trick

Now here's a faster way, great for big grids. I call it the box trick.

Every square, upright or tilted, has one snug upright box, with its corners on the sides.

Look at this two by two box. It holds the box itself, plus one tilted square. That's two squares.

Now a three by three box. Let a square's corners step along its sides, from dot to dot.

Zero steps. One step. Two steps. With three steps, we are back to the box! So, three squares in one box.

So we just count the boxes, and multiply by their size.

Nine one by one boxes, times one, is nine.

Four two by two boxes, times two, is eight.

One three by three box, times three, is three.

Nine, plus eight, plus three. Twenty again!

## Common traps

Choice A, fourteen, counts only the upright squares. It forgets every tilted one.

Choice B, sixteen, is what you'd get if you missed the four small tilted squares.

Choice C, eighteen, adds the four small tilted squares, but leaves out the two bigger ones.

Choice E, twenty-one, is what you'd get counting the big outer square twice: at zero steps and at three.

## Your turn: a variant

Your turn! Now there are twenty-eight dots, in four rows of seven.

How many squares have all four corners on dots? Tilted ones count too.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Let's check. One by one boxes: six across, three down. That's eighteen squares.

Two by two boxes: five across, two down. Ten boxes, two squares each: twenty.

Three by three boxes: four across, one down. Four boxes, three squares each: twelve.

Eighteen, plus twenty, plus twelve makes…

Fifty squares!

## Recap

Sort squares by the box they fit in snugly. A three by three box holds three snug squares.

And never forget the tilted ones!

Keep counting, and I'll see you next time!
