# Consecutive Sums, Exactly One Way | AMC 10-Style Level 4

## The question

Three plus four plus five makes twelve. Can any other counting numbers in a row do it?

Hi, I'm Vantee.

Here's the question. For how many integers n from one to fifty is there exactly one way

to write n as the sum of two or more consecutive positive integers?

Is it twenty-three, twenty-five, twenty-eight, twenty-nine, or thirty?

Consecutive means in a row, like seven plus eight for fifteen. Let's call that a run.

Fifteen all alone doesn't count: a run needs at least two numbers. We want exactly one run.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: staircases

Welcome back! Let's make a list of every run for fifteen.

Seven plus eight. Four plus five plus six. And one plus two plus three plus four plus five.

That's three runs, so fifteen is out. But why three? Let's find a rule.

Draw four plus five plus six as a staircase of blocks.

Copy it, turn the copy upside down, and fit them together.

Together they make a rectangle: three rows of ten blocks.

That's three terms, and ten is the first plus the last. So two times fifteen equals three times ten.

For every run, the row length is two times the first number, plus the rows minus one.

So rows plus row length is an even number minus one. That's odd!

One side is odd and the other is even, every time.

The row length is the rows plus two times first minus one, so the rows are the short side.

Now go backwards. Thirty is one by thirty, two by fifteen, three by ten, five by six.

Each pair is odd times even, so each one builds a staircase. One by thirty is fifteen alone, so skip it!

The odd side of each pair is an odd divisor of our number, and each odd divisor makes one pair.

So count a number's odd divisors, then take away one. That's how many runs it has.

We want exactly one run, so exactly two odd divisors.

Divide out every two. Twelve becomes three. Call what's left the odd part. It holds all the odd divisors.

Only a prime has exactly two divisors, one and itself. So the odd part must be an odd prime.

Start at three and keep doubling: three, six, twelve, twenty-four, forty-eight. That makes five.

From five: five, ten, twenty, forty. That makes four.

From seven: seven, fourteen, twenty-eight. From eleven: eleven, twenty-two, forty-four. Three each.

Thirteen, seventeen, nineteen and twenty-three can double only once. Two each makes eight.

Doubling twenty-nine is already too big. So these last primes count once each.

Twenty-nine, thirty-one, thirty-seven, forty-one, forty-three, forty-seven. That makes six.

Five plus four plus three plus three plus eight plus six makes…

Twenty-nine numbers!

That's choice D.

## Solution 2: middle number

Second way: a middle number. Four plus five plus six is three times its middle, five.

So pick an odd divisor of fifteen, like three. Put down three fives, then spread them out.

Now try the divisor fifteen. Fifteen ones, spread around one, run from negative six to eight.

Negative six up through six cancel to zero. What's left is seven plus eight!

Every run fits. If there's no middle number, like in seven plus eight, stretch it down through zero.

So runs match the odd divisors bigger than one. For one run, the odd part has to be prime.

This time, count by doublings. There are fourteen odd primes up to fifty.

Double them all: eight stay in range. Double again: four stay. Then two, and then one.

Fourteen plus eight plus four plus two plus one. Twenty-nine again! It's a great way to check a long list.

## Common traps

Choice A, twenty-three, stops at the prime twenty-three and forgets the six primes from twenty-nine to forty-seven.

Choice B, twenty-five, is what you'd get if you counted every odd number.

But fifteen is odd and has three runs. And six is even with one run: one plus two plus three.

Choice C, twenty-eight, is what you'd get if you left out the last prime, forty-seven.

Choice E, thirty, counts the number one. But one has just one odd divisor, so it has zero runs.

## Your turn: a variant

Your turn! How many numbers from fifty-one to seventy have exactly one run?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

One run, so the odd part is prime. First, the odd primes: fifty-three, fifty-nine, sixty-one, sixty-seven.

Now divide the twos out of each even number. Fifty-two leaves thirteen, and fifty-six leaves seven.

Fifty-eight leaves twenty-nine, sixty-two leaves thirty-one, and sixty-eight leaves seventeen.

Sixty-four leaves one: zero runs. The other evens leave a number that isn't prime. That makes…

Nine numbers! Did you get it?

## Recap

Here's the big idea: count the odd divisors, take away one, and you know the number of runs.

One run means an odd prime, doubled as often as you like. Keep exploring!
