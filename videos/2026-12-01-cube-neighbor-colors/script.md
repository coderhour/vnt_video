# Touching Faces Never Match: Paint the Cube | AMC 8-Style Level 5

## The question

Tamsin paints a cube, and no two touching faces match. How many ways?

Hi, I'm Vantee.

In this AMC 8-style puzzle, the cube sits still, so each of its six faces has a fixed place.

Each face gets one of four colors. Faces sharing an edge must differ. Some colors can go unused.

How many ways? Seventy-two, ninety-six, one hundred forty-four, one hundred ninety-two, or two hundred sixteen?

Fixed places mean the cube never turns. Paint jobs that differ on any face count as different.

Every face touches four others. The one it doesn't touch is straight across: its opposite face.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: match the opposite pairs

Welcome back! Only opposite faces may match: top and bottom, front and back, left and right.

And two pairs never share a color. Each face of one pair touches both faces of the others.

A matched pair uses one color. A split pair uses two. And we only have four colors to spend.

All three pairs split would need six colors. Two split pairs need two plus two plus one, five. Too many!

So either all three pairs match, or exactly one pair splits.

Case one: all pairs match. Four colors for the top pair, three for the front pair, two for the sides.

Four times three times two is twenty-four.

Case two: exactly one pair splits. There are three ways to choose which pair.

Say left and right split. The top pair picks from four colors, then the front pair from three.

The left face takes one of the two colors left, and the right face takes the last one.

Four times three times two times one is twenty-four for each split pair. Three times twenty-four is seventy-two.

Now add the two cases together: twenty-four plus seventy-two makes…

Ninety-six! Choice B.

## Solution 2: near corner, far corner

Here's another way. Look at one corner, where the top, front and right faces meet.

All three touch each other, so they need three different colors. Four times three times two, twenty-four ways.

Now the far corner: bottom, back, left. Each touches the two near faces that aren't its opposite.

So each far face has just two options: copy its opposite face, or use the spare fourth color.

But the far three faces meet at a corner too, so at most one of them can take the spare color.

Either none of them takes it, or the bottom, the back, or the left does. That's four ways.

Twenty-four times four is ninety-six again!

When would you pick this one? When faces meet at corners. Paint one corner, then the rest.

## Common traps

Seventy-two counts only the cubes where one pair splits. It leaves out the twenty-four where every pair matches.

One hundred ninety-two is what you'd get if you gave each far face two options: twenty-four times two times two times two.

But the far faces touch each other. If two of them both took the spare color, they'd clash.

One hundred forty-four is what you'd get if, in case two, each split face picked either leftover color on its own.

That's three times four times three times two times two. But if both pick the same color, it isn't split!

Those are case one cubes, so they'd get counted again.

And two hundred sixteen is too many. Each far face has at most two options, so the count can't top one hundred ninety-two.

## Your turn: five colors

Your turn! Same fixed cube, same rule, but now there are five colors to choose from.

How many ways can the cube be painted now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five colors: the answer

Five colors opens a new case: two pairs can split, since two plus two plus one is five.

All pairs match: five times four times three, sixty.

One pair splits: three ways to pick the pair, times five times four times three times two. That's three hundred sixty.

Two pairs split: three ways to pick the matched pair, times five, four, three, two and one. Three hundred sixty again!

Sixty plus three hundred sixty plus three hundred sixty makes…

Seven hundred eighty!

## Recap

The big idea: only opposite faces can match, so sort the paint jobs by which pairs match.

Count each case with the multiplication rule, then add the cases.

Grab a cardboard box and some markers, and paint your own. Have a colorful day!
