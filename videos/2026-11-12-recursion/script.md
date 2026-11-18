# AMC 10 Core Formula: Recursion

## The formula

How many ways can you tile a one-by-ten strip with squares and dominoes? Ten? A hundred? A thousand?

Guess now! I'm Vantee. One question cracks it: what's the LAST tile?

## What it says

Counting with recursion shows up again and again on the AMC 10. Big counts get built from small ones.

Call a sub n the number of ways to tile a strip of length n.

A strip of one fits one square, so a sub one is one. A strip of two: two squares, or one domino. So a sub two is two.

The rule: a sub n equals a sub n minus one, plus a sub n minus two.

It needs both starting values.

And the cases must not overlap: the last tile is a square OR a domino, never both.

Check a strip of three: square, square, square. Square, domino. Domino, square. Three ways.

The rule says a sub two plus a sub one: two plus one, three. It matches!

## Why it's true

Why does it work? Here are all five tilings of a strip of four.

Now sort them by the last tile. Three end in a square, and two end in a domino.

Cover the last square. What's left is a tiling of a strip of three. All three of them show up!

Cover the last domino. What's left is a tiling of a strip of two. Both of them show up.

And it works backwards: add a square to any strip of three, or a domino to any strip of two.

So five is three plus two. For any length n, it's a sub n minus one, plus a sub n minus two.

Now run it up to ten. One, two, three, five, eight, thirteen.

Twenty-one, thirty-four, fifty-five, and eighty-nine. Eighty-nine ways! Was your guess close?

So the rule isn't magic. It's just sorting by the last tile.

## Example 1: long tiles

Example one. Now there's also a long tile, three squares long. How many ways can we tile a strip of seven?

Look at the last tile. It's a square, a domino, or a long tile.

Cover it, and the rest is a strip one, two or three shorter. So we add up those three counts.

Starting values, by hand. Length one: one way. Length two: two ways.

Length three: square, square, square. Square, domino. Domino, square. Or one long tile. Four ways.

Run it: one plus two plus four is seven. Two plus four plus seven is thirteen.

Four plus seven plus thirteen is twenty-four. Seven plus thirteen plus twenty-four is forty-four ways!

## Example 2: red needs green

Example two is AMC 10-style. Each square of a one-by-six strip is colored red, green or blue.

Every red square must have a green square right after it, on its right. How many colorings are possible?

Choices: thirty-one, sixty-four, one hundred sixty-nine, two hundred thirty-nine, or seven hundred twenty-nine.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Here's the trick. A red square always comes with its green.

So glue them into one tile: a red-green domino!

Now every coloring is a row of green squares, blue squares and red-green dominoes.

Look at the last tile. Green or blue: two kinds of square, so that's two times the count one shorter.

A red-green domino leaves a strip two shorter. So a sub n is two a sub n minus one, plus a sub n minus two.

Starting values: length one is green or blue, two ways. Length two: four with two squares, plus the domino. Five.

Run it: two times five plus two is twelve. Two times twelve plus five is twenty-nine.

Two times twenty-nine plus twelve is seventy. Two times seventy plus twenty-nine: one hundred sixty-nine!

Seven hundred twenty-nine is three to the sixth: that ignores the rule. Sixty-four is two to the sixth: no reds at all.

Drop the two in front, and you'd get thirty-one. But green and blue are two different squares!

Two hundred thirty-nine lets the last square be red. But then it has no green after it.

## Example 3: odd sums

Example three is a challenge.

In how many ways can ten be written as an ordered sum of odd positive numbers?

Order matters: one plus three and three plus one are two different ways to write four.

Choices: ten, thirty-four, fifty-five, eighty-nine, or five hundred twelve.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

The rule is hiding! Picture each sum as a strip cut into pieces of odd length.

Look at the last piece. If it's a one, remove it. What's left is an odd sum for n minus one.

If it's three or more, shrink it by two. It's still odd, and now the strip is n minus two.

Grow the last piece back by two, and you undo it.

So again, a sub n is a sub n minus one, plus a sub n minus two!

Starting values: one is just one. Two is only one plus one, because two isn't odd. So one, and one.

Three is three, or one plus one plus one. Two ways, and one plus one is two. It checks!

Run it: three, five, eight, thirteen, twenty-one, thirty-four, and fifty-five ways!

Eighty-nine starts with one and two, like the tiles. But two can't be its own piece. Thirty-four stops at nine.

Five hundred twelve counts every ordered sum, with even parts too. And ten forgets that order matters.

## Common traps

Now the traps. Trap one: counting a case twice. Tile a two-by-three board with dominoes.

The end is one standing domino, or two lying dominoes stacked. A lying domino always brings its partner!

Count each lying domino as its own case, and you would get two plus one plus one, four. There are only three.

Trap two: guessing a pattern. In example one, the counts went one, two, four. Doubling says eight next.

But the rule gives seven! Never guess from three numbers. Run the rule.

## Last video's challenge

Before we wrap up: last video's challenge!

Equal distances, so P is on the perpendicular bisector. The midpoint is four, two, and the segment's slope is one.

So the bisector has slope negative one through four, two: y equals six minus x. It meets y equals x at three, three.

From two, zero to three, three: run one, rise three. One plus nine is ten, so it's root ten. The answer is C!

## Your challenge

Now here's your challenge!

A frog climbs a staircase of ten steps. Each jump goes up one step or three steps. In how many ways can it reach the top? A, thirteen. B, nineteen. C, twenty-eight. D, forty-one. Or E, eighty-nine.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: look at the last tile. Each kind of last tile gives one term of the rule.

Find the starting values by hand, then run it. We did long tiles, red-green strips and odd sums.

Start small, and climb one step at a time! Happy counting!
