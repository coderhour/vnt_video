# The Lopsided Spinner

## The question

The tempting answer is eleven over two spins. It's wrong!

But A fills HALF the spinner.

Today's AMC 10-style puzzle: a spinner has three sections, labeled A, B and C.

The probability of A is one over two. For B and for C, it's one over four each.

We spin again and again. What's the expected number of spins until all three letters have appeared?

The choices: eleven over two, seventeen over three, thirty-five over six, nineteen over three, or thirteen over two.

Hi, I'm Vantee.

Expected number means the average, over many, many games.

The letters can come in any order, and repeats are fine. We just need all three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Which came first?

Welcome back! First, cut the spinner into four equal quarters: two for A, one for B, one for C.

Let's build a tool. Suppose only the C quarter is lucky. How long until it shows up?

Call the average waiting time W. Every wait uses at least one spin.

Three times out of four, we miss. Then we're back at the start, because spinners have no memory.

So W equals one, plus three over four of W. That means one over four of W is one.

The average waiting time is four spins.

With two lucky quarters, we miss half the time. So half of W is one: two spins.

See the rule? The average waiting time is four, divided by the number of lucky quarters.

Now our game. Half the time, the first spin is A. That's one spin used.

Next, B and C are both new. Two lucky quarters: two more spins, on average.

Last, just one rare letter is missing. One lucky quarter: four more spins.

The waits come one after another, so add them. One plus two plus four is seven spins.

The other half of the time, the first spin is B or C. Say it's B.

Now A and C are new. That's three lucky quarters, so four over three more spins, on average.

Which new letter shows up? Two of those three quarters say A, and only one says C.

If it's A, we still need C: four more spins. If it's C, we still need A: only two more spins.

So the final stage takes two over three of four, plus one over three of two. That's ten over three.

One, plus four over three, plus ten over three, is seventeen over three spins.

What if C comes first? Same numbers, because B and C are the same size.

So half the games average seven spins, and the other half average seventeen over three.

The full average sits exactly halfway between. Write seven as twenty-one over three.

Halfway from seventeen over three to twenty-one over three is nineteen over three! The answer is D.

## Solution 2: Chase the rare letters

Here's a faster way. A comes up often, so let's chase the two rare letters first.

Wait only for B and C. At the start, that's two lucky quarters: two spins.

Then one rare letter is left: four more. So B and C are both in after six spins, on average.

Usually, A has already shown up by then. But if A comes last, we need two more spins, on average.

How often is A last? First, the opening spin must be B or C. That's a chance of one over two.

Then the other rare letter must come before A: one quarter against two quarters. That's a chance of one over three.

Multiply: A is last with a chance of one over six.

Two extra spins, but only one over six of the time. On average, that adds one over three.

Six, plus one over three, is nineteen over three again!

When would you pick this one? When one thing is common and the others are rare.

## Common traps

Quick check first. B and C alone take six spins, on average. So the answer must be more than six.

That rules out the first three choices at once! But let's see where they come from.

Choice A, eleven over two, is the right answer for three EQUAL sections. Ours aren't equal.

Choice B, seventeen over three, is only the half where the first spin is B or C.

Choice C, thirty-five over six, is what you'd get by forgetting the first spin when it's A.

Choice E, thirteen over two, is what you'd get if A always came right after a first B or C.

But the first letter can repeat, and the other rare letter can beat A.

## Your turn: a variant

Your turn! Now the spinner has five equal slices: three say A, one says B, and one says C.

What's the expected number of spins until all three letters have appeared?

Pause the video and work it out. Comment what you get!

*(Pause and try it: 5 s countdown)*

With five slices, the average waiting time is five, divided by the number of lucky slices.

Chase B and C first: two lucky slices, then one. Five over two, plus five, is fifteen over two.

A comes last with a chance of two over five, times one over four. That's one over ten.

Then A takes five over three more spins. One over ten of that is one over six.

Now add it on, and you get twenty-three over three spins!

## Recap

Split a long wait into stages, and ask which letter comes at each stage.

Then add the average waiting times. A case that happens more often counts more.

You have got this! Keep on spinning!
