# Factorials Skip Some Zero Counts! | AMC 10 Number Theory

## The question

Factorials can end in lots of zeros. But some numbers of zeros can never happen!

Hi, I'm Vantee.

Here, n factorial means one times two times three, all the way up to n.

Take the whole numbers k from one to one hundred.

For how many of them is there NO n factorial that ends in exactly k zeros?

Is it sixteen, seventeen, nineteen, twenty, or twenty-four?

So for every n, count the zeros at the end of n factorial, and collect all those counts.

Then look at one to one hundred. How many of those numbers never get collected?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch the jumps

Welcome back! A zero at the end comes from a ten, and every ten needs a two times a five.

Twos are everywhere, so the fives decide. Count the fives, and you've counted the zeros.

Five factorial ends in one zero, ten factorial in two, twenty factorial in four. Each multiple of five adds a five.

Now twenty-five. It's five times five, so it brings TWO fives at once.

Twenty-four factorial ends in four zeros, twenty-five factorial in six. The count jumps right over five!

Every multiple of twenty-five does this. Fifty takes the count from ten to twelve, skipping eleven.

Seventy-five skips seventeen, and one hundred skips twenty-three.

One hundred twenty-five is five times five times five. THREE fives at once!

The count leaps from twenty-eight to thirty-one. Twenty-nine and thirty both vanish.

So the first five moves the count up by one, and every extra five skips a number.

Where do we stop? When the count reaches one hundred.

Five hundred is too far: it has one hundred multiples of five, plus extra fives. So test four hundred.

It has eighty multiples of five, sixteen of twenty-five, and three of one hundred twenty-five.

Each multiple on each list gives one five. Eighty plus sixteen plus three makes ninety-nine zeros.

Four hundred five factorial adds one more five: exactly one hundred, with no skip.

Now count the skips. Each of the sixteen multiples of twenty-five skips a number. That's sixteen.

One hundred twenty-five, two hundred fifty and three hundred seventy-five each skip one more. That's three extra.

Sixteen plus three makes…

Nineteen numbers!

## Solution 2: count what shows up

Here's a faster way: count the numbers that DO show up, then take them away.

The count only changes at multiples of five, and only goes UP. Each one makes a brand new count.

The count reaches one hundred at four hundred five factorial, so we go from five to four hundred five.

Four hundred five over five is eighty-one. So eighty-one of our numbers show up.

One hundred minus eighty-one leaves nineteen. Same answer!

And zero? Four factorial ends in no zeros, but our numbers start at one. So we don't count zero here.

When would you pick this one? When the range is big, and listing every skip would take forever.

## Common traps

Sixteen is what you'd get if you gave every multiple of twenty-five just one skip.

But one hundred twenty-five, two hundred fifty and three hundred seventy-five bring THREE fives. They skip two each.

Seventeen is what you'd get if you gave that extra skip to one hundred twenty-five only.

But two hundred fifty and three hundred seventy-five need it too. That's two more skips.

Twenty is what you'd get if you stopped at four hundred factorial, so one hundred looked missing.

But four hundred five factorial ends in exactly one hundred zeros. One hundred shows up!

Twenty-four is the number of zeros at the end of one hundred factorial.

But here, one hundred is the number of zeros, not the n in n factorial.

## Your turn: one to one hundred fifty

Your turn! Same question, bigger range.

How many whole numbers from one to one hundred fifty are NOT the number of zeros at the end of any n factorial?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## One to one hundred fifty: the answer

First, where does the count reach one hundred fifty? Let's test six hundred factorial.

It has one hundred twenty plus twenty-four plus four fives. That's one hundred forty-eight zeros.

Six hundred five makes it one hundred forty-nine. Six hundred ten makes it exactly one hundred fifty.

Six hundred ten over five is one hundred twenty-two, so one hundred twenty-two counts show up.

One hundred fifty minus one hundred twenty-two is…

Twenty-eight numbers!

Check by the jumps: twenty-four multiples of twenty-five, plus four extra skips from the multiples of one hundred twenty-five.

## Recap

The big idea: zeros come at multiples of five, and each extra five makes the count skip a number.

So count the extra fives, or count the numbers that show up and subtract.

Every extra five is a little skip. Keep that pencil moving!
