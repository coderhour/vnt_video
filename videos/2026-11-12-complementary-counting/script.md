# AMC 10 Core Formula: Complementary Counting

## The formula

How many three-digit numbers have at least one seven? Case by case, it's a mess.

One subtraction makes it a ten-second problem.

Hi, I'm Vantee.

This idea is all over the AMC 10.

## What it says

Here's a five by five grid: twenty-five cells. Most are green. How many?

Counting the green ones is slow. Count the empty ones instead: just four.

Twenty-five minus four is twenty-one green cells. That's complementary counting!

Here's the formula: good equals all, minus bad.

Good is what we want. Bad is everything else. All is the two together.

One rule: each thing must be good or bad. Not both, and not neither.

And all must be easy to count.

## Why it's true

Why is it true? Let's take the grid apart.

The twenty-one green cells slide into one pile. The four empty cells slide into another.

Every cell went somewhere, and no cell went to both piles.

Push the piles back together, and we get the whole grid. So good plus bad is all.

Take bad from both sides, and good is all minus bad.

So the formula isn't magic. Every cell is counted once, in exactly one pile.

But why is bad easier? At least one seven can happen in many ways.

One, two or three sevens, in different places.

No seven is one rule for every digit: skip the seven. So the choices just multiply!

## Example 1: at least one seven

Example one: how many three-digit numbers have at least one seven?

Which formula? The bad numbers have no seven at all. So count all, then bad.

All: from one hundred to nine hundred ninety-nine.

Nine hundred ninety-nine numbers, minus the ninety-nine below one hundred: nine hundred.

Count the bad ones: the first digit is one to nine, but not seven. That's eight choices.

The other two digits are zero to nine, but not seven. Nine choices each.

Eight times nine times nine is six hundred forty-eight bad numbers.

So the good ones are nine hundred minus six hundred forty-eight: two hundred fifty-two!

## Example 2: coins on a board

Example two is AMC 10-style.

Three identical coins go on three different squares of a four by four board.

In how many ways can at least two coins share a row, or share a column?

Choices: ninety-six, three hundred four, four hundred sixty-four,

five hundred sixty, or six hundred eight.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Sharing a line has lots of cases. So what's bad? Every coin in its own row, AND its own column.

Count all first. Place the coins one at a time: sixteen squares, then fifteen, then fourteen.

The coins are identical, so each set got counted six times: three times two times one orders.

Sixteen times fifteen times fourteen, over six: five hundred sixty placements in all.

Now count the bad ones. The first coin goes anywhere, and crosses out its row and column.

That leaves a three by three: nine squares.

The second coin leaves a two by two: four squares.

Sixteen times nine times four, over six: ninety-six.

So the good ones are five hundred sixty minus ninety-six: four hundred sixty-four!

Ninety-six is the bad group itself, and five hundred sixty is all of them.

Check only rows? Pick three rows, four ways,

and a column for each coin: four times four times four.

That's two hundred fifty-six with all rows different.

Five hundred sixty minus that: three hundred four.

Plus three hundred four for columns, and six hundred eight is more than all!

## Example 3: rectangles in a grid

Example three is a challenge. Draw a six by six grid of unit squares.

How many rectangles along its lines have an area that's a multiple of three? Squares count too.

Choices: twenty-five, one hundred five, one hundred eighty-five,

two hundred ten, or two hundred fifty-six.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

A rectangle has a width w and a height h. Its area is w times h.

Three is prime, so w times h is a multiple of three only when w or h is.

So which ones are bad? NEITHER side is a multiple of three. That's one rule for each side.

Count all first. Six squares across means seven lines. A rectangle picks two of them each way.

Seven times six over two is twenty-one. Twenty-one times twenty-one: four hundred forty-one.

Now the widths. A bar three wide fits four ways. A bar six wide fits one way. Five in all.

Twenty-one minus five is sixteen. Those sixteen widths are NOT a multiple of three.

Heights work the same way: sixteen.

Sixteen times sixteen is two hundred fifty-six bad rectangles.

So the good ones are four hundred forty-one minus two hundred fifty-six:

one hundred eighty-five!

Two hundred fifty-six is the bad group.

Twenty-five is five times five: BOTH sides a multiple of three.

One hundred five only looks at the width: five times twenty-one.

Two hundred ten adds width and height, so it counts those twenty-five twice.

## Common traps

Trap one: counting the bad ones on a different set. Back to our sevens.

Nine times nine times nine counts every no-seven list of three digits,

even ones that start with zero.

Nine hundred minus seven hundred twenty-nine is one hundred seventy-one.

Too few! Zero four two isn't a three-digit number.

Trap two: the wrong opposite. Back to the coins.

The opposite of some two sharing a line is NOT all three in one row.

Four rows, and one square to leave empty: only sixteen.

The real bad group is every row different AND every column different. Flip or into and.

Pro tip: the w or h rule needs a prime.

Two times two is four, but neither side is a multiple of four.

## Last video's challenge

Before we wrap up: last video's challenge!

An E at each end uses two of the four E's. The middle seven letters are T, E, E, N, N, S and S.

Seven factorial is five thousand forty. The E's, N's and S's each repeat twice: two factorial, three times, makes eight.

Five thousand forty over eight is six hundred thirty. The answer is B!

## Your challenge

Now here's your challenge!

Three fair dice are rolled. What's the chance that at least two of them show the same number? A, one over thirty-six. B, five over twelve. C, four over nine. D, five over nine. Or E, forty-nine over fifty-four.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: good equals all, minus bad. Every item lands in exactly one pile.

We counted sevens, coins that share a line, and rectangles with area a multiple of three.

Too many good cases? Count the bad ones. See you at the next one!
