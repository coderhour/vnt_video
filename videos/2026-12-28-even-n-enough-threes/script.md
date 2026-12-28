# How Many n! Hide Enough 3s? | AMC 10 Factorials

## The question

Guess first! Is twenty factorial divisible by three to the ninth power?

Hi, I'm Vantee.

Here's the question. n factorial means one times two times three, all the way up to n.

Take a positive even number n, up to five hundred. Cut it in half, and subtract one.

Raise three to that power. For how many n does the result divide n factorial?

The choices: six, fifteen, sixteen, twenty, or twenty-one.

A power of three divides n factorial when n factorial has at least that many threes in it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the threes

Welcome back! Let's count the threes in n factorial.

In n factorial, every multiple of three gives one three. That's n over three, rounded down.

Every multiple of nine gives one more. Then twenty-seven, eighty-one, and two hundred forty-three.

Call the total F. It's the number of threes in n factorial.

How many do we need? F must be at least half of n, minus one.

Double both sides: two F must be at least n minus two.

So n minus two F can be at most two. That's our test!

Back to our guess, where n is twenty. Half of it, minus one, is nine. We need nine threes.

Here F is six plus two. That's only eight, so twenty factorial doesn't make it!

Checking all two hundred fifty is slow. So let's regroup n minus two F.

Minus two copies of n over three is the same as minus three copies, plus one copy back.

Now pair them up. n, minus three copies of n over three, is the remainder of n divided by three.

The next pair does the same to n over three. Every pair is a remainder!

So keep dividing by three, and add up the remainders. That sum is n minus two F.

Try n equals twenty. Twenty divided by three is six, remainder two. Six gives two, remainder zero.

Two gives zero, remainder two. The remainders add to four. That's over two, so twenty fails.

Now eighteen. Its remainders are zero, zero and two. They add to two, so eighteen works!

The sum must be at most two. It can't be zero, because n isn't zero.

Can it be one? No! n is even, and two F is even, so n minus two F is even too.

So the sum is exactly two. Either one remainder is two, or two remainders are one. The rest are zero.

The remainders build n back up: they count ones, then threes, then nines, and so on.

One remainder of two gives two times a power of three: two, six, eighteen, fifty-four.

Then one hundred sixty-two and four hundred eighty-six. The next one is too big, so that's six numbers.

Two remainders of one give two different powers of three, added together.

Six powers fit, from one up to two hundred forty-three. Pick two: six times five, over two, is fifteen pairs.

Even two hundred forty-three plus eighty-one fits. And odd plus odd is even, so all fifteen count!

Six plus fifteen is twenty-one! Choice E.

## Solution 2: pay with coins

Here's a faster way. Pay n with coins worth one, three, nine, twenty-seven, eighty-one and two hundred forty-three.

Use the biggest coins first, so you never need three alike. Twenty is nine, nine, one and one. Four coins!

A nine coin adds three to n over three, and one to n over nine. That's four threes.

That's nine minus one, cut in half. Every coin works the same way!

So F is n minus the number of coins, divided by two. And n minus two F is just the number of coins!

So we want at most two coins. One coin alone is odd, so an even n needs exactly two.

Two of the same coin give six. Two different coins give fifteen. That's twenty-one again!

When would you pick this one? When a prime meets a factorial, pay n in coins of that prime.

## Common traps

Choice A, six, is what you'd get if you only counted two of the same coin.

Choice B, fifteen, is what you'd get if you only counted two different coins.

Choice C, sixteen, is what you'd get if you left two hundred forty-three out of the pairs. That's six plus ten.

Choice D, twenty, is what you'd get if you missed n equals two. But two one-coins make two!

## Your turn: a variant

Your turn! Same idea, new prime. This time n can be even or odd, from one to one thousand.

For how many n does two to the power n minus one divide n factorial?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Now F counts the twos in n factorial. We need at least n minus one, so n minus F is at most one.

The coins are one, two, four, eight, all the way up to five hundred twelve. At most one of each!

An eight coin adds four plus two plus one. That's seven twos, one less than its value.

Every coin works like that, so n minus F is the number of coins. We need exactly one coin!

So n is a coin itself. From one to five hundred twelve, that's ten numbers!

## Recap

Big idea: pay n with the fewest coins. n minus the number of coins, over two, counts the threes in n factorial.

Keep that pencil moving!
