# 3 Dice, One Product: Does 12 Divide It? | AMC 10 Probability

## The question

Roll three dice. Which is likelier: at least one six?

Or a product that's a multiple of twelve?

Hi, I'm Vantee.

Three fair six-sided dice are rolled.

What is the probability that the product of the three numbers rolled is divisible by twelve?

Product means multiply. Roll three, four, five: the product is sixty. That's five twelves, so it counts.

Roll six, one, one: the product is six. That's not a multiple of twelve, so it's a miss.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the misses

Welcome back! First, all the rolls: six times six times six is two hundred sixteen.

Twelve is three times four. So the product needs a factor of three AND a factor of four.

Rolls can do that in lots of ways. So let's count the misses instead.

A miss has no factor of three, or no factor of four, or neither one.

Group one: no factor of three. Only the faces three and six bring one, so they're out.

Each die has four faces left: one, two, four, five. Four times four times four is sixty-four rolls.

Group two: no factor of four. Four is two times two, so a good roll needs two factors of two.

Two and six bring one factor of two each. The face four brings two, all by itself.

So a roll misses if all three dice are odd. Three times three times three is twenty-seven rolls.

It also misses if one die shows two or six, and the other two are odd.

Three spots for that die, two faces for it, nine odd pairs. That's fifty-four rolls.

Twenty-seven plus fifty-four is eighty-one rolls with no factor of four.

Can we just add sixty-four and eighty-one? Careful! Some rolls sit in BOTH groups.

Like one, two, five. The product is ten: no factor of three, no factor of four. We counted it twice!

How many are like that? No threes, no sixes, and no fours: a four brings two factors of two by itself.

All odd means only ones and fives. Two times two times two is eight rolls.

Or a single two, with two odd dice. Three spots, times four odd pairs, is twelve rolls.

Eight plus twelve: twenty rolls got counted twice. So we take twenty away once.

Sixty-four plus eighty-one, minus twenty, is one hundred twenty-five misses.

Two hundred sixteen minus one hundred twenty-five leaves ninety-one rolls that work. So the probability is

Ninety-one over two hundred sixteen! That's choice A.

## Solution 2: start with the sixes

Now, back to your guess. How many rolls show at least one six?

With no six, each die has five faces. Five times five times five is one hundred twenty-five.

So ninety-one rolls show a six. Ninety-one again! Are they the same rolls? Not quite.

A six brings a three and one factor of two. The other dice must bring one more factor of two.

So a six misses only if the other two dice are odd. Three spots, nine odd pairs: twenty-seven rolls leave.

But some rolls work without a six! They need a three, plus a four or two twos.

Three and four, with a one, a two or a five. Three trios, six orders each: eighteen rolls.

Three, three, four. Three, four, four. Three, two, two. Three orders each: nine rolls.

Eighteen plus nine is twenty-seven. So twenty-seven leave, and twenty-seven join!

Ninety-one minus twenty-seven, plus twenty-seven, is still ninety-one. It's a tie game!

When would you pick this one? When one lucky face does most of the work.

## Common traps

Now the traps. Choice B, ninety-five over two hundred sixteen, is the sneaky one.

It multiplies the chance of a factor of three by the chance of a factor of four.

That works only when one need doesn't change the chance of the other. But a six helps with both!

Choice C, one hundred thirty-three over two hundred sixteen, is the chance of a multiple of six.

It needs a three and just ONE factor of two. So six, one, one counts there, but not here!

Choice D, five over eight, is the chance of a factor of four alone. It forgets the three.

Choice E, nineteen over twenty-seven, is the chance of a factor of three alone. It forgets the four.

## Your turn: a variant

Your turn! Roll three dice and multiply. What's the probability of a multiple of fifteen?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

Welcome back! Fifteen is three times five. So we need a five, AND a three or a six.

No five: five times five times five is one hundred twenty-five rolls. No three or six: sixty-four rolls.

Neither one means only ones, twos and fours. Three times three times three is twenty-seven, counted twice.

One hundred twenty-five plus sixty-four, minus twenty-seven, is one hundred sixty-two misses.

That leaves fifty-four rolls out of two hundred sixteen. So the probability is

One over four!

## Recap

Here's the big idea: when a product must do two jobs, count the misses for each job.

Add them, take away the overlap once, then subtract from all the rolls.

Keep exploring, and I'll see you next time!
