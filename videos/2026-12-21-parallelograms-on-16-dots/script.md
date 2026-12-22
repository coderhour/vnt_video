# How Many Parallelograms on 16 Dots? | AMC 10 Counting

## The question

Sixteen dots. Upright rectangles, or every other parallelogram: which wins? Guess now!

Hi, I'm Vantee.

The sixteen points with x and y each equal to zero, one, two or three are marked.

How many parallelograms have all four corners among these points?

Rectangles and squares count, but the shape must have some area.

Choice A: one hundred forty-four. Choice B: one hundred fifty-two. Choice C: one hundred fifty-eight.

Choice D: one hundred sixty-eight. Choice E: one hundred seventy-six.

So we want every set of four dots that makes a real parallelogram.

Slanted ones count, tilted squares count, and flat ones don't.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: match the midpoints

Drawing them one by one would take forever. Let's find a test instead.

In a parallelogram, the two diagonals cut each other in half, so they share a midpoint.

It works backwards too: two segments with the same midpoint are a parallelogram's diagonals.

Unless both segments lie on one line. Then the shape is flat.

New job: count pairs of segments that share a midpoint.

Start with the center of the grid.

Every dot has a mirror twin, straight across the center.

Sixteen dots make eight twin pairs, so eight segments meet at the center.

Pick any two of them: eight times seven, over two, is twenty-eight pairs.

Now pick a spot off center, like this one.

Spin the grid half a turn around it. Dots that land on dots have twins.

The overlap is four dots across and three dots up: twelve dots, so six segments.

Six segments make six times five, over two: fifteen pairs.

If the spot is itself a dot, it has no twin. Here, nine minus one is eight dots: six pairs.

Midpoints land on a seven by seven board of spots, every half step.

Across and up, the overlap widths go one, two, three, four, three, two, one.

Multiply them to get each spot's overlap, then turn it into pairs.

The rows add to one, fourteen, thirty-three, seventy-two, thirty-three, fourteen and one.

That's one hundred sixty-eight pairs in all.

But some of those pairs lie on one line.

Each row has four dots: the outer pair and the inner pair share a midpoint.

Four rows, four columns and two long diagonals give ten flat pairs.

Every other line holds three dots or fewer, too few for two segments.

One hundred sixty-eight minus ten is one hundred fifty-eight.

The answer is C, one hundred fifty-eight!

## Solution 2: add by families

Here's a faster way to add up the board: it's symmetric, so spots come in families.

The center gives twenty-eight. Its four side neighbors give fifteen each: sixty.

Three families give twenty-four each: six times four, six times four, and three times eight.

Two small families of four give one pair each: eight more.

Twenty-eight plus sixty plus seventy-two plus eight is one hundred sixty-eight.

Take away the ten flat pairs: one hundred fifty-eight again.

When would you pick this one? On any board with mirror symmetry.

And our guess? Upright rectangles: six column pairs times six row pairs, thirty-six.

Every other parallelogram: one hundred twenty-two. The slanted ones win easily!

## Common traps

Choice D, one hundred sixty-eight, keeps the ten flat pairs. Those aren't shapes.

Choice E, one hundred seventy-six, beats all one hundred sixty-eight midpoint pairs. Impossible.

Choice A, one hundred forty-four, is what you'd get if you dropped the fourteen upright squares.

Choice B, one hundred fifty-two, is what you'd get if you missed the six tilted squares.

## Your turn: a variant

Your turn! Now x is zero, one or two, and y is still zero to three.

That's twelve dots. How many parallelograms now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Across, the widths are one, two, three, two, one. Going up, still one to four and back.

The board adds up to sixty-three pairs.

Rows hold only three dots now, and so does every slanted line.

So only the three columns give flat pairs.

Sixty-three minus three is sixty parallelograms!

## Recap

A parallelogram's diagonals are two segments sharing a midpoint, not on one line.

So count the pairs at each midpoint, then throw out the flat ones.

Keep exploring, and I'll see you next time!
