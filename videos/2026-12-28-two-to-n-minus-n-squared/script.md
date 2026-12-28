# 2^n minus n^2: How Often Does 7 Divide It?

## The question

Two to the fifth is thirty-two. Five squared is twenty-five.

Subtract them, and you get EXACTLY seven!

Let n be any positive integer up to two hundred.

For how many of them is two to the n, minus n squared, divisible by seven?

The choices are fifty-four, fifty-seven, fifty-nine, sixty, and sixty-three.

Hi, I'm Vantee.

On one side, n is the exponent. On the other side, n is the base.

Seven divides their difference exactly when both sides leave the SAME remainder.

So we count every n where the two remainders match. We already have one: the number five!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Mark the matches

Let's follow each side on its own, and keep only the remainders.

Start with two to the n. Two leaves two, and four leaves four.

Eight leaves one. Double that, and two comes again. So this loop has THREE steps.

Now look at n squared. Here, we can swap n for its own remainder.

The part we drop only adds multiples of seven. So this side repeats every SEVEN steps.

One leaves one. Two squared is four, and three squared is nine, which leaves two.

Sixteen leaves two, twenty-five leaves four, thirty-six leaves one, and forty-nine leaves zero.

One side repeats every three, and the other every seven. When do both start over together?

At their least common multiple, twenty-one. So let's check one block of twenty-one numbers.

Write one to twenty-one in rows of seven. Each column keeps its own n squared remainder.

Now run the loop for two to the n along the rows, and mark every match.

The first row has four matches: two, four, five, and six.

For two and four, the difference is zero. Zero is a multiple of seven, so they count!

Then we get ten and fifteen. That's six matches in one block.

How many blocks fit in two hundred? Nine full blocks reach one hundred eighty-nine.

Nine times six is fifty-four matches. But eleven numbers are still left over.

They start a new block, so one hundred ninety acts like one, and two hundred like eleven.

Up to eleven, the matches are two, four, five, six, and ten. That's five more.

Fifty-four plus five is FIFTY-NINE!

## Solution 2: Fill a table

Could we count the matches without hunting for them? Let's build a table.

The rows are the three steps of our loop. The columns are the seven remainders of n.

Every number gets a box. The number eight sits at step two, in column one.

Could two numbers share a box? Their gap would be a multiple of three AND of seven.

That's at least twenty-one. So one block fills the twenty-one boxes, one number each.

Now read the column remainders: one, four, two, two, four, one, zero.

Two, four, and one each show up TWICE. So three rows with two matches each make six.

Now go past two hundred. Ten full blocks reach two hundred ten, with sixty matches.

The ten extra numbers sit at spots twelve to twenty-one. Only spot fifteen is a match.

So we take one away: sixty minus one is fifty-nine. Same answer!

Pick this way when a block is too long to list.

## Common traps

Choice A: fifty-four counts only the nine full blocks. It forgets the last eleven numbers.

Choice B: fifty-seven is what you'd get from a rate, six out of every twenty-one.

For two hundred numbers, that's a bit over fifty-seven. But matches aren't evenly spread.

Choice D: sixty is ten full blocks. That would run all the way to two hundred ten.

Choice E: sixty-three is nine blocks with seven matches each. That counts the zero column too.

But a power of two is never a multiple of seven, so the zero column never matches.

## Your turn: a variant

Your turn! Now n runs from one to ONE HUNDRED, and n squared becomes n CUBED.

For how many n is two to the n, minus n cubed, divisible by seven?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Two to the n still loops in three steps: two, four, one.

The cubes leave one, one, six, one, six, six, and zero.

Two and four never show up! Only step three can match, with columns one, two, and four.

Step three means multiples of three. In one block, those are nine, fifteen, and eighteen.

Four blocks reach eighty-four. That's twelve matches, with sixteen numbers left over.

Up to sixteen, we get nine and fifteen again. Twelve plus two is FOURTEEN!

## Recap

When two loops run together, the pattern starts over at their least common multiple.

Count one block, multiply by the full blocks, then check the leftovers.

Keep that pencil moving!
