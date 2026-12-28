# Two Coins Add to 24. What Can't They Pay? | AMC 10 Coins

## The question

Two mystery coins. Sixty amounts they can never make. Which one is the biggest?

Hi, I'm Vantee.

Two coin sizes add up to twenty-four. The smaller is a, and the larger is b.

They share no factor bigger than one. Exactly sixty positive amounts can't be made with them.

What is the largest amount that can't be made?

Choices: fifty-nine, one hundred seven, one hundred nineteen, one hundred twenty, or one hundred forty-three.

You can use as many of each coin as you like, even none of one kind.

Let's call an amount we can't make a gap. There are sixty gaps, and we want the last one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Where the gaps end

Let's test a small pair first: five and seven. Write the amounts in rows of five, from zero.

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

So the last gap is a times b, minus b, minus a.

## How many gaps?

Now the count. Pair each amount with twenty-three minus it: zero with twenty-three, one with twenty-two.

Can both amounts in a pair be made? Then together they'd make twenty-three. Impossible!

So each pair has at most one green. Can a pair have none?

Take the gap eleven. It's three sevens, minus two fives.

Its partner, twelve, is one seven plus one five. Yes, twelve can be made!

Every gap's partner works the same way. So each pair has exactly one green.

Zero to twenty-three is twenty-four amounts. Half of them are gaps: twelve!

In general, zero to the last gap holds a times b, minus a, minus b, plus one amounts.

That's the same as a minus one, times b minus one. Half of that is the number of gaps.

## Finding the coins

Sixty gaps, so a minus one, times b minus one, all divided by two, is sixty.

Double it: a minus one, times b minus one, is one hundred twenty.

And a minus one, plus b minus one, is twenty-four minus two: twenty-two.

Two numbers that add to twenty-two and multiply to one hundred twenty? Half of twenty-two is eleven. Try near it: ten and twelve!

So a is eleven and b is thirteen. They share no factor. Good!

Eleven times thirteen is one hundred forty-three. Minus eleven, minus thirteen: one hundred nineteen!

That's choice C!

## Solution 2: Skip the coins

Here's a second way. It never even finds the coins!

The pairs work for any two coins that share no factor bigger than one.

So from zero up to the last gap, exactly half of the amounts are gaps.

Sixty gaps means sixty amounts that CAN be made, too. That's one hundred twenty amounts in all.

Start counting at zero, and the last one is one hundred nineteen. Choice C again!

Test it on five and seven. Twelve gaps, so twenty-four amounts, and the last is twenty-three. It works!

When would you pick this one? When you know how many gaps there are, but not the coins.

## Common traps

Now the traps. Choice A, fifty-nine, is what you'd get if you forgot to double sixty before taking away one.

Fifty-nine CAN be made: two thirteens and three elevens. So can one hundred seven: four thirteens and five elevens.

If you forget to take away one, you get one hundred twenty. That's choice D. Choice E, one hundred forty-three, is just a times b.

## Your turn: a variant

Your turn! Two coin sizes add up to twenty-two. They share no factor bigger than one.

The largest amount that can't be made is ninety-five. What are the two sizes?

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

The last gap is a times b, minus both sizes. Together, the sizes are twenty-two.

So a times b, minus twenty-two, is ninety-five. Add it back: a times b is one hundred seventeen.

Two numbers that add to twenty-two and multiply to one hundred seventeen? Nine and thirteen!

## Recap

Know the sum and the number of gaps? Look at one less than each size, and find the coins.

Or double the number of gaps, and take away one. Both need sizes with no common factor above one.

See you at the next one!
