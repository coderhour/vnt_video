# One Hundred Factorials: How Many Zero Counts? | AMC 8-Style Level 5

## The question

Line up one hundred factorials. How many different zero counts appear?

Hi, I'm Vantee.

Here, n factorial means one times two times three, all the way up to n.

Let n go from one to one hundred, and look at the zeros at the end of n factorial.

How many different numbers of zeros can appear there?

Is it twenty, twenty-one, twenty-four, twenty-five, or one hundred?

So for every n, count the zeros at the end of n factorial, and collect all those counts.

Different counts means each number is collected just once. How many do we collect?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch the jumps

Welcome back! A zero at the end comes from a ten, and every ten needs a two times a five.

Twos are everywhere, so the fives decide. Count the fives, and you've counted the zeros.

Five factorial ends in one zero, ten factorial in two, twenty factorial in four. Each multiple of five adds a five.

In between, no new five comes in, so the count stays the same.

Now twenty-five. It's five times five, so it brings TWO fives at once.

Twenty-four factorial ends in four zeros, twenty-five factorial in six. The count jumps right over five!

Every multiple of twenty-five does this. Fifty takes the count from ten to twelve, skipping eleven.

Seventy-five skips seventeen, and one hundred skips twenty-three.

Where do the counts start? One factorial is just one, with no zeros. So they start at zero.

Where do they end? One hundred factorial has twenty multiples of five, and four multiples of twenty-five.

Those four bring one extra five each, so that's twenty plus four: twenty-four zeros.

From zero to twenty-four, there are twenty-five whole numbers.

The jumps skipped four of them: five, eleven, seventeen and twenty-three. All the other changes add just one.

Twenty-five minus four leaves…

Twenty-one different counts!

## Solution 2: count the changes

Here's a faster way: count how many times the count changes.

The count only changes at multiples of five, and it always goes UP. Each one makes a brand new count.

From five to one hundred, that's one hundred over five: twenty multiples of five. Twenty new counts.

Then add one more for the count zero, which was there before the first change. Twenty-one again!

And the jumps? A jump skips a number, but it still lands on just one new count.

When would you pick this one? When the range is big, and listing every skip would take forever.

## Common traps

Twenty is the trap of leaving out the count zero.

But one, two, three and four factorial end in no zeros at all. Zero shows up!

Twenty-five counts every number from zero to twenty-four. But the jumps skip four of them.

Twenty-four is what you'd get if you stopped at the zeros of one hundred factorial.

But that's the biggest count, not how many different counts there are.

One hundred gives every factorial its own count.

But counts repeat: five, six, seven, eight and nine factorial all end in exactly one zero.

## Your turn: up to one hundred fifty

Your turn! Same question, bigger range.

Now n goes from one to one hundred fifty. How many different numbers of zeros can n factorial end in?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Up to one hundred fifty: the answer

Count the changes. One hundred fifty over five is thirty multiples of five, so thirty new counts.

Then add the count zero. Thirty plus one makes…

Thirty-one different counts!

Check by the jumps: one hundred fifty factorial has thirty plus six plus one fives. That's thirty-seven zeros.

One hundred twenty-five brings THREE fives, so it skips two counts. The other five multiples of twenty-five skip one each.

From zero to thirty-seven there are thirty-eight numbers. Take away seven skips: thirty-one. It checks!

## Recap

The big idea: the zero count only changes at multiples of five. Each change makes one new count.

So count the multiples of five, then add one for the count zero.

Next time you meet a factorial, go looking for its fives. Catch you later!
