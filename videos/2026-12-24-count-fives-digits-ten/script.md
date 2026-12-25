# Multiples of 5 Whose Digits Make 10 | AMC 8 Number Theory

## The question

Count by fives. When do the digits add up to ten?

Hi, I'm Vantee.

Here's an AMC 8-style question. Take the positive whole numbers less than one thousand.

How many are divisible by five and have digits that add up to ten?

Is it nine, ten, fourteen, fifteen, or nineteen?

Take three hundred twenty-five. Five divides it, and three plus two plus five is ten. It counts!

Three hundred thirty is divisible by five too, but its digits add to only six. It's out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split by the last digit

Welcome back! Five divides a number when its last digit is zero or five, and only then.

So let's make two piles: numbers that end in zero, and numbers that end in five.

First pile. The last digit is zero, so the other digits must add to ten.

One digit can't make ten by itself, so we need a hundreds digit and a tens digit.

One and nine, two and eight, three and seven, and so on, up to nine and one.

The hundreds digit can be anything from one to nine, and the tens digit is what's left. Nine numbers!

Second pile. The last digit is five, so the other digits only need to add to five.

One hundred forty-five, two hundred thirty-five, three hundred twenty-five, four hundred fifteen, and five hundred five. That's five numbers.

With six or more in front, the digits already add to too much.

But what if there's no hundreds digit? Then the tens digit is five. That's fifty-five, and it fits!

Five plus five is ten, and fifty-five is less than one thousand. So this pile has six.

No number is in both piles, so we just add. Nine plus six is…

Fifteen numbers! Choice D.

## Solution 2: go by the hundreds digit

Here's another way: go by the hundreds digit, one column at a time.

With no hundreds digit, a last digit of zero can't reach ten. So only fifty-five works.

With one in front, the last two digits add to nine: one ninety and one forty-five. Two numbers.

Two, three, four and five in front give two numbers each as well. One ends in zero, and one ends in five.

With six in front, the last two add to four, so the last digit can't be five. We get just six hundred forty.

Seven, eight and nine in front give one number each as well.

So five columns have two numbers, and the other five columns have one. Ten plus five is fifteen again!

When would you pick this one? When you want a full list you can check.

## Common traps

Choice A, nine, counts only the numbers that end in zero. But numbers that end in five work, too.

Choice C, fourteen, is what you'd get if you forgot fifty-five. Two-digit numbers are less than one thousand, too!

Choice B, ten, is the digit sum we want. It's not how many numbers have it.

Choice E, nineteen, is too many. Nine numbers end in zero, so ten would have to end in five.

But there the other digits add to five, and we found only six ways to do that.

## Your turn: a variant

Your turn! Again, take the positive whole numbers less than one thousand.

How many are divisible by five and have digits that add up to eight?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Ending in zero, the other digits add to eight. The hundreds digit can be one to eight, so that's eight numbers.

And this time, eighty works too. It has no hundreds digit! So this pile has nine.

Ending in five, the others add to three: thirty-five, one twenty-five, two fifteen, three hundred five. Four numbers.

Nine plus four is…

Thirteen numbers!

## Recap

The big idea: when a rule fixes the last digit, split the numbers by that last digit.

Then count each pile, and don't forget the shorter numbers.

Give yourself a high five, and I'll see you next time!
