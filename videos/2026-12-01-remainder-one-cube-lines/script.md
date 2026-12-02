# Lines Through Three Marked Points in a Cube | AMC 10-Style Level 5

## The question

The tempting answer is twelve. It's wrong, and here's the trap.

Hi, I'm Vantee.

Today's AMC 10-style puzzle lives in a cube of dots.

Take every point x, y, z where each coordinate is zero, one, two or three.

Mark the points where x plus y plus z leaves remainder one when divided by three.

That marks twenty-one points. How many lines pass through at least three of them?

Choice A, nine. Choice B, twelve. Choice C, fifteen.

Choice D, eighteen. Or choice E, twenty-one.

So the dots sit in a block of points, four long, four wide and four tall.

We count straight lines in any direction, even slanted ones, that hit three or more marked dots.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort the dots into floors

Welcome back! Let's sort the dots by their sum, x plus y plus z.

The sum runs from zero to nine. Remainder one leaves only one, four and seven.

All dots with the same sum lie on one flat, tilted sheet. Let's call it a floor.

Floor one holds three dots, floor four holds twelve, and floor seven holds six.

Big idea: a line either lies flat in one floor, or pierces each floor at most once.

Start with floor four. Lay it flat, and it's a triangle of dots.

Its corners would need a four, like x equals four. So they're cut off.

That leaves twelve dots, in rows that run three ways.

Each row keeps one coordinate fixed. Fix x, and the rows hold three, four, three and two dots.

Three of those rows have three or more dots. Three directions, so three times three: nine lines.

Could a line run on a slant across the floor? Then each hop changes all three coordinates.

The changes add to zero, so one of them is at least two, like one, one, minus two.

Two hops would move it by four or more. But the coordinates only run from zero to three!

Floor seven is a smaller triangle of six dots.

Its rows hold one, two and three dots. So each direction gives one line: three more.

Floor one is just three dots in a tiny triangle. No line there.

Now the trap: lines that cross the floors. Each hits a floor at most once, so it needs all three.

From floor one to four to seven, the sum jumps by three, then by three again. Two equal hops.

Across both hops, each coordinate changes by at most three. So at most one per hop.

Yet each hop must add three to the sum. Only the hop one, one, one does that!

Start at one, zero, zero. Hop to two, one, one, then three, two, two.

The other two starting dots work the same way. Three crossing lines.

Nine, plus three, plus zero, plus three. That's fifteen lines. The answer is C!

## Solution 2: count by direction

Here's a second way: sort the lines by direction.

On any line, call the smallest step from grid point to grid point a hop.

Three marked dots need at least two hops, in a block only three wide.

So a hop changes each coordinate by zero or by one, up or down.

A hop changing the sum by one or two puts marked dots three hops apart. Six hops won't fit!

So a hop changes the sum by zero or three. That leaves four directions.

Three directions are plus one, minus one and a zero. The fourth is one, one, one.

Take plus one, minus one, zero. Here z stays put, so slice the block into four layers.

In every layer, exactly one diagonal holds three or more marked dots. Four lines.

The other two directions match by symmetry. That's twelve, plus three along one, one, one.

Fifteen again! Pick this way when the points don't split into neat floors.

## Common traps

Nine counts only floor four. Floor seven has three lines too.

Twelve counts every flat line, but forgets the three lines that cross the floors.

If you counted each crossing line once from each end, you'd get eighteen.

Twenty-one is just the number of dots. One line per dot is a guess, not a count.

## Your turn: remainder zero

Your turn! Same block, but now mark the points whose sum leaves remainder zero.

How many lines pass through at least three marked points?

Pause the video and count the lines!

*(Pause and try it: 5 s countdown)*

Now the floors are zero, three, six and nine.

Floor three is a full triangle of ten dots. Rows of four and three: two per direction, six lines.

Floor six is a matching triangle: six more. The floors for zero and nine hold one dot each.

Only one line crosses: zero, zero, zero up to three, three, three, through four floors.

Six, plus six, plus one: thirteen lines!

## Recap

The big idea: sort the points into floors by their sum, and count the rows in each.

Then hunt for the lines that cross the floors. Their hop is forced.

Keep exploring, and I'll see you next time!
