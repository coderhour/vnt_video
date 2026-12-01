# Eight Cards, No Equal Neighbors? | AMC 10-Style Level 5

## The question

Two thousand five hundred twenty, minus four times six hundred thirty, is zero.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: eight cards go in a row.

They're numbered one, one, two, two, three, three, four, four. Equal cards look the same.

In how many different orders do no two neighboring cards show the same number?

Choice A, eight hundred forty. Choice B, eight hundred sixty-four.

Choice C, one thousand eight. Choice D, one thousand eighty.

Or choice E, one thousand two hundred sixty.

Cards that show the same number are twins. Twins must never touch.

Swapping two twins gives the SAME row, because they look alike.

So we count rows of numbers, like one, two, one, two, three, four, three, four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: glue the twins

Welcome back! Our strategy: count every row, then take away the bad ones.

If all eight cards were different, there'd be eight factorial orders: forty thousand three hundred twenty.

But each pair of twins can swap without changing the row. So divide by two, four times.

Forty thousand three hundred twenty over sixteen is two thousand five hundred twenty rows.

Now the bad rows. Say the two ones touch. Glue them into one wide card.

That leaves seven cards: the glued one-one, then two, two, three, three, four, four.

Seven factorial is five thousand forty. Divide by two for each loose pair: by eight.

That's six hundred thirty rows where the ones touch.

The twos, the threes and the fours work the same way: six hundred thirty each.

Take away four times six hundred thirty, and we get zero. That's our surprise!

Here's the catch: a row where the ones AND the twos touch was taken away twice.

So add those rows back. Glue two pairs: six cards, with two loose pairs.

Six factorial over four is one hundred eighty. And there are six ways to pick the two pairs.

A row with three touching pairs was taken away three times, then added back three times.

So take it away once more. Glue three pairs: five factorial over two is sixty, four ways to pick.

The signs keep flipping. Last, add back the rows where all four pairs touch: four factorial, twenty-four.

Two thousand five hundred twenty, minus two thousand five hundred twenty, plus one thousand eighty,

minus two hundred forty, plus twenty-four. That's eight hundred sixty-four!

## Solution 2: drop in the fours

Here's a second way. First lay out just the ones, twos and threes.

Then drop the two fours into the gaps. Six cards make seven gaps, counting both ends.

The fours need different gaps, or they'd touch. So each four can split one touching pair.

Let's sort the six-card rows by how many touching pairs they have.

Three touches: three glued blocks, so three factorial, six rows. Two fours can't fix three touches.

Two touches: pick the loose pair, three ways. Then place two blocks and the two loose cards.

That's twelve orders, minus six where the loose twins touch. Six each, so eighteen rows.

Next, rows with one touching pair: three ways to pick it. Say it's the two ones.

The block and two loose pairs: five factorial over four, thirty orders.

Take away four factorial over two, twelve, where the twos touch, and twelve for the threes.

Add back three factorial, six, for both. Twelve each, so thirty-six.

All six-card rows: six factorial over eight, ninety. So ninety minus sixty leaves thirty with no touch.

No touch: the fours take any two of the seven gaps. That's twenty-one ways, so six hundred thirty.

One touch: one four must split it. The other picks one of six other gaps. Thirty-six times six is two hundred sixteen.

Two touches: each four splits one, just one way. That's eighteen.

Six hundred thirty plus two hundred sixteen plus eighteen: eight hundred sixty-four again!

When would you pick this one? When the last pair is easy to drop into a smaller row.

## Common traps

Watch the running totals: two thousand five hundred twenty, zero, one thousand eighty, eight hundred forty, eight hundred sixty-four.

Choice A, eight hundred forty, stops one step early. It forgets to add back the twenty-four.

Choice D, one thousand eighty, stops after adding back the two-pair rows. It skips two steps.

Choice E, one thousand two hundred sixty, is exactly half of all the rows: what you'd get if you guessed half are good.

Choice C, one thousand eight, isn't any running total. Both of our ways land on eight hundred sixty-four.

## Your turn: a variant

Your turn! Seven cards this time: one, one, two, two, three, three, and a single four.

In how many orders do no two neighbors match?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

All rows: seven factorial over eight, six hundred thirty. Glue one pair: one hundred eighty, three ways.

Glue two pairs: sixty, three ways. Glue all three: twenty-four.

Six hundred thirty, minus five hundred forty, plus one hundred eighty, minus twenty-four: two hundred forty-six!

## Recap

To keep twins apart, glue the twins that touch, and count those rows.

Then take away, add back, take away, add back: the signs flip with every extra glued pair.

Now try the variant again on your own. See you at the next one!
