# Why This Sum Isn't 14 Choose 7

## The question

The tempting answer is three thousand four hundred thirty-two.

It's wrong. That shortcut is missing one more step!

Here's the full AMC 10-style question. We multiply pairs of choose numbers, then add.

It starts with seven choose zero times seven choose two.

Next comes seven choose one times seven choose three, and so on.

The last term is seven choose five times seven choose seven. What is the value of the sum?

Hi, I'm Vantee.

Seven choose two means the number of ways to pick two things out of seven.

Notice that in every term, the second bottom number is two more than the first.

We have six terms like that to add up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Multiply and add

Welcome back! Let's work out row seven: seven choose zero, seven choose one, up to seven choose seven.

There's one way to pick nothing, and there are seven ways to pick a single thing.

To pick two: seven times six, divided by two, since order doesn't matter. That's twenty-one.

To pick three: seven times six times five, divided by the six orders. That's thirty-five.

The other half is a mirror. Picking four to take is the same as picking three to leave behind.

Now let's multiply numbers that sit two places apart in the row.

One times twenty-one is twenty-one.

Seven times thirty-five is two hundred forty-five.

Twenty-one times thirty-five is seven hundred thirty-five.

Keep sliding, and the same three products come back in reverse order.

The first three products add up to one thousand one.

The last three match them, so we double it. Two thousand two! The answer is B.

## Solution 2: One big pick

Here's a second way, with a story. Seven kids wear green shirts, and seven kids wear purple.

Take the second term: seven choose one times seven choose three.

It picks one green kid and three purple kids. That's four kids in all.

The third term picks two greens and four purples. Now it's six kids!

The group size keeps changing, so we can't count these groups all together yet.

Here's the missing step: flip the purple side to its mirror.

Picking three purples leaves out four. So seven choose three equals seven choose four.

Swap that in, and the second term picks one green and four purples. That's FIVE kids.

Flip the third term too: two greens and three purples. Five kids again!

From term to term, greens go up by one and purples go down by one. So it's always five.

Together, the terms cover groups of five with zero, one, two, three, four or five greens.

Every group of five from all fourteen kids is counted in exactly one term.

So the whole sum is just fourteen choose five!

Multiply fourteen, thirteen, twelve, eleven and ten. Divide by one hundred twenty, the orders of five kids.

Twelve times ten is one hundred twenty, so those cancel.

Fourteen times thirteen times eleven is two thousand two. It matches!

Multiplying is fine for short rows. For long rows, one big pick saves a lot of work.

## Common traps

Now the traps. Choice D: three thousand four hundred thirty-two is fourteen choose SEVEN.

That's what you'd get by squaring every number in row seven, then adding. Our pairs sit two apart.

Choice C: three thousand three is fourteen choose six. But after flipping, our groups have five kids.

Choice A: one thousand one is only half the sum. It's what you'd get from the first three terms.

Choice E: four thousand four is what you'd get if you doubled one time too many.

## Your turn: a variant

Your turn! Now we use row six, and the bottom numbers are still two apart.

It starts with six choose zero times six choose two. It ends with six choose four times six choose six.

What is the value of this sum? Pause and work it out!

*(Pause and try it: 5 s countdown)*

Flip the second number: six choose two becomes six choose four. Zero plus four is four.

Check the next term: six choose three is its own mirror, and one plus three is four again.

So we pick four kids from twelve. That's twelve choose four.

Multiply twelve, eleven, ten and nine, then divide by twenty-four, the orders of four kids.

That's four hundred ninety-five. Did you get it?

## Recap

When the bottom numbers stay the same distance apart, flip one side to its mirror.

Now the bottoms add to one fixed total. If every split is there, the sum is one big pick.

Now go try the variant again without me!
