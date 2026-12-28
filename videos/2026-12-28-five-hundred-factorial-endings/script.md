# Five Hundred Factorials, How Many Zero Counts? | AMC 10-Style Level 4

## The question

Five hundred factorials. How many different zero counts show up? Guess now!

Hi, I'm Vantee.

Here, n factorial means one times two times three, all the way up to n.

Let n go from one to five hundred, and look at the zeros at the end of n factorial.

How many different numbers of zeros can appear there?

Is it one hundred, one hundred one, one hundred twenty, one hundred twenty-four, or one hundred twenty-five?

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

One hundred twenty-five is five times five times five. THREE fives at once!

The count leaps from twenty-eight to thirty-one. Twenty-nine and thirty both vanish.

See the pattern? The first five moves the count up by one. Every extra five skips one number.

Where do the counts start? One factorial is just one, with no zeros. So they start at zero.

Where do they end? Five hundred factorial has one hundred multiples of five. That's one hundred fives.

Twenty multiples of twenty-five bring one extra five each.

Four multiples of one hundred twenty-five bring one more each. Four fives would need six hundred twenty-five. Too big!

One hundred plus twenty plus four makes one hundred twenty-four zeros.

From zero to one hundred twenty-four, there are one hundred twenty-five whole numbers.

Each extra five skipped one of them. Twenty plus four makes twenty-four skipped numbers.

One hundred twenty-five minus twenty-four leaves…

One hundred one different counts!

## Solution 2: count the changes

Here's a faster way: count how many times the count changes.

The count only changes at multiples of five, and it always goes UP. Each one makes a brand new count.

Five hundred over five is one hundred multiples of five, so one hundred new counts.

Then add one more for the count zero, which was there before the first change. One hundred one again!

And the jumps? A jump skips numbers, but it still lands on just one new count.

When would you pick this one? When the range is big, and listing every skip would take forever.

## Common traps

One hundred is the trap of leaving out the count zero.

But one, two, three and four factorial end in no zeros at all. Zero shows up!

One hundred twenty-four is what you'd get if you stopped at the zeros of five hundred factorial.

But that's the biggest count, not how many different counts there are.

One hundred twenty is what you'd get if you stopped there too, and also missed the last four extra fives.

One hundred twenty-five counts every number from zero to one hundred twenty-four.

But the jumps skip twenty-four of them.

## Your turn: fifty to three hundred

Your turn! This time, we don't start at one.

Now n goes from fifty to three hundred. How many different numbers of zeros can n factorial end in?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Fifty to three hundred: the answer

We start at fifty factorial. We saw that it ends in twelve zeros, so twelve is our first count.

Now count the changes after fifty. Up to three hundred, there are sixty multiples of five.

Ten of those go up to fifty, so fifty are left. That's fifty new counts, plus the first one…

Fifty-one different counts!

Check by the jumps: three hundred factorial has sixty plus twelve plus two fives. That's seventy-four zeros.

From twelve to seventy-four, there are sixty-three whole numbers.

Ten multiples of twenty-five after fifty skip one each. One hundred twenty-five and two hundred fifty skip one more.

That's twelve skips. Sixty-three minus twelve is fifty-one. It checks!

## Recap

The big idea: the zero count only changes at multiples of five. Each change makes one new count.

So count the changes, then add one for the count you started with.

Next time you count changes, remember the starting value. Happy solving!
