# AMC 8 Core Formula: Counting Squares and Rectangles in a Grid

## The formula

A chessboard has sixty-four little squares. Count every size, and there are two hundred four!

Hi, I'm Vantee.

Counting shapes in a grid shows up again and again on the AMC 8. Two formulas do all the work.

## What it says

Rectangles first. A rectangle's left and right sides sit on two of the vertical grid lines.

Its top and bottom lie on two of the horizontal grid lines.

So count the ways to pick two vertical lines, and two horizontal lines. Then multiply!

An m by n grid, m squares across and n down, has m plus one vertical lines and n plus one horizontal lines.

Choosing two lines from L lines: L times L minus one, all divided by two.

Each line pairs with the L minus one others, and that counts every pair twice. So divide by two.

This works for a full grid, with no squares missing. And squares count as rectangles, too.

Check it on a three by three grid. Four lines each way. Four times three, over two: six pairs.

Six pairs across, times six pairs down: thirty-six rectangles!

## Why it's true

Why does it work? Take a grid three squares across and two down: four vertical lines, three horizontal.

Pick two vertical lines, say the first and third. Then two horizontal ones, say the top and middle.

Those four lines box in exactly one rectangle. Here it is!

Now go backwards. Take any rectangle, and stretch its sides. They land on exactly one set of lines.

So every pick of lines makes one rectangle, and every rectangle comes from one pick. A perfect match!

Four vertical lines make six pairs. Three horizontal lines make three pairs.

Every vertical pair goes with every horizontal pair. Six times three: eighteen rectangles!

So the formula isn't magic. A rectangle is just two lines each way.

## Counting squares

Squares are pickier. Their width and height must match, so we count one size at a time.

Back to the three by three grid. A one by one square fits three spots across and three down. Nine.

A two by two square fits two spots across and two down. Four.

A three by three square fits just one spot. Nine plus four plus one: fourteen squares!

In an m by n grid, a k by k square fits m minus k plus one spots across, and n minus k plus one down.

Multiply the spots for each size, then add. Stop when the square is as big as the shorter side.

On a square grid, that's one squared plus two squared, up to n squared. A chessboard: up to eight squared, two hundred four!

## Example 1: the 4 by 2 grid

Example one. How many rectangles of any size are in this grid, four squares across and two down?

Four squares across means five vertical lines. Two down means three horizontal lines.

Five times four, over two: ten pairs. Three times two, over two: three pairs.

Ten times three: thirty rectangles!

## Example 2: not squares

Example two is AMC 8-style. A four by three rectangle is cut into twelve unit squares.

How many rectangles with sides on the grid lines are NOT squares?

Choices: twenty, thirty, forty, sixty, or eighty.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Plan: count all the rectangles, then take away the squares. Both formulas!

Five vertical lines: ten pairs. Four horizontal lines: six pairs. Ten times six: sixty rectangles in all.

Now the squares, size by size. One by one: four spots across, three down. Twelve.

Two by two: three spots across, two down. Six.

Three by three: two spots across, one down. Two. A four by four won't fit: the grid is only three tall.

Twelve plus six plus two: twenty squares. Sixty minus twenty: forty!

Twenty counts the squares instead. Sixty forgets to take them away. Add them instead, and you'd get eighty.

Use three horizontal lines instead of four, and you'd get ten times three: thirty.

## Example 3: the random rectangle

Example three is a challenge. Here is a six by six grid of small squares.

We pick one rectangle on the grid lines at random. What's the chance it's a square?

Choices: four over forty-nine, one over six, thirteen over sixty-three, eleven over forty-five, or ninety-one over two hundred twenty-five.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Probability: squares over all rectangles. Two counts, so both formulas!

Seven lines each way: twenty-one pairs. Twenty-one times twenty-one: four hundred forty-one rectangles.

Now the squares. One by one: six spots across, six down. Thirty-six.

Each size up loses a spot each way: twenty-five, sixteen, nine, four, and one for the whole grid. That's ninety-one squares.

Ninety-one over four hundred forty-one. Both divide by seven: thirteen over sixty-three!

Count only the one by one squares, and you'd get thirty-six over four hundred forty-one. That's four over forty-nine.

Pick from six lines instead of seven, and you'd get ninety-one over two hundred twenty-five.

Drop a line both ways, and you'd solve a five by five grid: fifty-five over two hundred twenty-five, or eleven over forty-five.

One over six pretends all six widths and six heights are equally likely, so they'd match one time in six.

But a one-wide span fits six places, and a six-wide span only one.

## Common traps

Trap one: counting squares instead of lines. Three squares across means FOUR vertical lines.

On the three by three grid, three lines each way gives three pairs times three pairs: nine. The real count is thirty-six.

Trap two: adding the pair counts. Six plus six is twelve. But each pair across goes with EVERY pair down, so multiply.

## Last video's challenge

Before we wrap up: last video's challenge!

Build boxes where two picks from one box add up to thirty: one and twenty-nine, two and twenty-eight, up to fourteen and sixteen. Fourteen pairs.

Fifteen has no partner, because the picks are different. Thirty has none at all. So that's sixteen boxes.

Sixteen boxes, so sixteen plus one: seventeen. Forget fifteen and thirty, and you'd get fifteen, a trap! The answer is D!

## Your challenge

Now here's your challenge!

A five by three rectangle is cut into fifteen unit squares. How many rectangles on the grid lines contain the middle square? A, nine. B, thirteen. C, thirty-six. D, fifty-four. Or E, ninety.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

Let's sum up. A rectangle is two vertical lines and two horizontal lines. Count the pairs, then multiply.

Squares go size by size: spots across, times spots down, then add.

We counted a four by two grid, the rectangles that aren't squares, and the chance of a square.

Count the lines, not the boxes! Happy counting, and see you soon!
