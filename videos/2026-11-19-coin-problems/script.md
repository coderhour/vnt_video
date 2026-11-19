# AMC 10 Core Formula: Coin Problems

## The formula

Fives and sevens: twenty-three? Impossible. Twenty-four and up? ALWAYS works!

Hi, I'm Vantee.

Coin puzzles show up again and again on the AMC 10.

## What it says

Say you have coins worth a cents and b cents, and as many of each as you like, even none.

One rule first: a and b share no factor bigger than one. Five and seven are fine.

Then the largest amount you can NOT make is a times b, minus a, minus b.

Five times seven is thirty-five. Minus five, minus seven: twenty-three!

And the number of amounts you can't make is a minus one, times b minus one, then divide by two.

Four times six is twenty-four. Divide by two: twelve gaps.

## Why it's true

Why is it true? Write the amounts in rows of five: zero to four, then five to nine, and so on.

Each column holds one remainder. Going down one row adds five: one more five-cent coin.

So once an amount can be made, every amount below it in its column can be made too.

Zero can be made, with no coins at all. So the whole first column turns green.

Fives never change the column. To reach a new column, you need sevens.

A single seven lands in the column of two. Seven, and everything below it, turns green.

Two sevens, fourteen, open the column of four. Three sevens, twenty-one, open the column of one.

Four sevens, twenty-eight, open the last column: the column of three.

Five and seven share no factor, so the four sevens land in four different columns. Every column opens!

Fewer sevens land in other columns. So above each column's first green, it's all gaps.

The last gap is twenty-eight minus five: twenty-three!

In general, the last column opens at a minus one copies of b. One row up, take away a.

That's a times b, minus b, minus a. Our formula!

So the formula isn't magic. It's the last column to open, minus one coin.

Now the count. Pair each amount with twenty-three minus it: zero with twenty-three, one with twenty-two.

Can both amounts in a pair be made? Then together they'd make twenty-three. Impossible!

So each pair has at most one green. Can a pair have none?

Take the gap eleven. It's three sevens, minus two fives.

Its partner, twelve, is one seven plus one five. Yes, twelve can be made!

Every gap's partner works the same way. So each pair has exactly one green.

Zero to twenty-three is twenty-four amounts: four times six, or a minus one, times b minus one.

Half of them are gaps: twelve. That's our count formula!

## Example 1: eggs

Example one. Eggs come only in cartons of eight and eleven. What's the largest number you can NOT buy?

Which formula? Two sizes, any number of each. Do eight and eleven share a factor? They don't!

Eight times eleven is eighty-eight. Minus eight, minus eleven: sixty-nine!

## Example 2: one of each

Example two is AMC 10-style.

Pay using at least one five-cent coin and at least one twelve-cent coin. No other coins.

What's the largest amount, in cents, that can't be paid this way?

Choices: forty-three, fifty-five, sixty, sixty-one, or seventy-two.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Careful! The formula lets you use zero coins of a kind. Here, you need at least one of each.

So set one five and one twelve aside: seventeen cents. The rest can use any number of each.

Five and twelve share no factor. Largest free gap: sixty, minus five, minus twelve. Forty-three.

Add the seventeen back: forty-three plus seventeen is sixty. The answer is sixty!

Check: sixty minus one to four twelves is never a multiple of five. And five twelves leaves zero fives: not allowed.

If you forget to add the seventeen back, you get forty-three. Add back only the twelve, and you get fifty-five.

Sixty-one and seventy-two CAN be paid: five fives and three twelves, or twelve fives and one twelve.

## Example 3: from the count

Example three is a challenge.

Two coin sizes add up to twenty-four. The smaller is a, the larger is b. They share no factor.

Exactly sixty positive amounts can't be made. Find the largest one.

Choices: fifty-nine, one hundred seven, one hundred nineteen, one hundred twenty, or one hundred forty-three.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Sixty gaps, so a minus one, times b minus one, all divided by two, is sixty.

Double it: a minus one, times b minus one, is one hundred twenty.

And a minus one, plus b minus one, is twenty-four minus two: twenty-two.

Two numbers that add to twenty-two and multiply to one hundred twenty? Half of twenty-two is eleven. Try near it: ten and twelve!

So a is eleven and b is thirteen. They share no factor. Good!

Eleven times thirteen is one hundred forty-three. Minus eleven, minus thirteen: one hundred nineteen!

Here's a shortcut. Expand a minus one, times b minus one: a times b, minus a, minus b, plus one.

So the largest gap is a minus one, times b minus one, minus one. That's twice the count, minus one!

One hundred twenty minus one: one hundred nineteen.

If you forget to take away one, you get one hundred twenty. That's choice D. Choice E, one hundred forty-three, is just a times b.

Fifty-nine CAN be made: two thirteens and three elevens. So can one hundred seven: four thirteens and five elevens.

## Common traps

Now the traps. Trap one: sizes that share a factor.

Four and six make only even amounts. Every odd amount is out, forever. There's no largest gap!

The formula would say twenty-four, minus four, minus six: fourteen. But fourteen is four plus four plus six!

## Pro tip

Nugget boxes of six, nine and twenty: you can't buy forty-three. That's why it's called the Chicken McNugget theorem!

## Summary

To sum up: coins a and b, sharing no factor. The largest amount you can't make is a times b, minus a, minus b.

And a minus one, times b minus one, all divided by two amounts can't be made.

We found sixty-nine eggs, sixty cents using one of each, and one hundred nineteen from the count.

Picture the columns, and watch the last one open. Happy coin counting!
