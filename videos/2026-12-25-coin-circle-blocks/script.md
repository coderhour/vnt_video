# A Ring of 10 Coins: How Many Blocks? | AMC 10 Probability

## The question

The tempting answer is five blocks.

But five isn't even one of the choices!

Ten coins are placed in a circle, and all of them are flipped.

A block is a group of neighboring coins showing the same face that can't be made longer.

If all ten coins show the same face, there is just one block.

What is the expected number of blocks?

Look closely at the choices. Three of them are VERY close together!

Hi, I'm Vantee.

Let's count the blocks in this circle. Three tails here, one head, then two tails.

These four heads are all one block, because a circle has no first coin and no last coin.

So this circle has four blocks. The expected number is the average over all possible flips.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the changes

Welcome back! Blocks can be short or long, so let's watch the gaps between coins instead.

Ten coins in a circle make ten gaps.

Walk around clockwise. When the face changes at a gap, one block ends and a new block starts.

This circle has four changes, and four blocks.

Here, every block starts at exactly one change. So counting changes counts the blocks!

Does that always work? Let's test all heads.

There are zero changes, but there is still one block! That's the exception.

All tails does the same thing. Any other circle has a change, so our rule is safe there.

Now let's count over all the possible flips. Two faces for each of ten coins: two to the tenth.

That's one thousand twenty-four results, all equally likely.

Look at one gap between two coins. They can be head head, head tail, tail head, or tail tail.

Two of those four are changes. So this gap has a change in half the results: five hundred twelve.

Ten gaps, with five hundred twelve changes each. That's five thousand one hundred twenty changes in total.

Now the two special results. Each one has one block that our changes missed, so add two.

The total is five thousand one hundred twenty-two blocks.

Divide by one thousand twenty-four results, and we get two thousand five hundred sixty-one over five hundred twelve. Choice D!

That's five, plus a tiny one over five hundred twelve. So five was SO close!

## Solution 2: cut and glue

Here's another way. Cut the circle open, and lay the coins in a row.

In a row, the first coin always starts a block. That's one block for sure.

Then there are nine gaps, and each one starts a new block in half the results.

A row has, on average, one plus nine over two blocks. That's eleven over two.

Now glue the ends back together. If the two end coins match, their blocks can join.

Here, five blocks in the row become four blocks in the circle.

The ends match in half the results: five hundred twelve. But in two of those, all the coins match.

Those two have just one block already, so nothing is lost.

That leaves five hundred ten results that lose one block.

Eleven over two times one thousand twenty-four is five thousand six hundred thirty-two blocks in the rows.

Take away five hundred ten, and we're back to five thousand one hundred twenty-two!

When would you pick this one? When you already know the answer for a row.

## Common traps

Choice E, eleven over two, is the answer for a row. It never glues the ends together.

Choice A, nine over two, is just the nine gaps at one over two each. It also forgets the first block.

Choice B takes the two special results away. But those have MORE blocks than changes, so we add.

Choice C adds one, for all heads, and forgets all tails.

And just five? That's the ten gaps at one over two each, with both special results forgotten.

## Your turn: a twist

Your turn, with a twist! Six kids stand in a circle.

Each one puts on a red, blue, or green hat, and every color is equally likely.

A block is now a group of neighbors with the same hat color. What is the expected number of blocks?

Pause the video, and watch those gaps!

*(Pause and try it: 5 s countdown)*

## The twist: the answer

There are six gaps. Whatever hat one kid has, two of the three colors for the next kid make a change.

So each gap has a change with chance two over three. That's four changes on average.

Six kids with three choices each give seven hundred twenty-nine results. Three of them are all one color.

Those have one block but no changes, so add three over seven hundred twenty-nine. That's one over two hundred forty-three.

In total, four plus one over two hundred forty-three is nine hundred seventy-three over two hundred forty-three!

## Recap

The big idea: around a circle, count the changes. Blocks and changes match.

Then fix the one exception: all the same means no changes, but still one block.

Always test your rule on the strangest case. You have got this!
