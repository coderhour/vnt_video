# Base 10 Minus Base 9: How Close? | AMC 10 Number Theory

## The question

The digits one, zero, zero can mean one hundred. Or they can mean eighty-one!

It depends on the base you read them in.

Hi, I'm Vantee.

Take a three-digit number with every digit at most eight.

Read it in base ten. Read the same digits in base nine. Then subtract.

For how many of these numbers is the difference at most sixty?

In base ten, the places are worth one hundred, ten, and one.

In base nine, they're worth eighty-one, nine, and one. Its digits only go up to eight.

Take the digits two, five, seven. In base ten, that's two hundred fifty-seven.

In base nine, it's two eighty-ones, five nines, and seven ones. That's two hundred fourteen.

The difference is forty-three. That's at most sixty, so this number counts!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: subtract by place

Welcome back! Let's compare the two readings one place at a time.

The last digit counts ones in both bases. So it cancels, whatever it is!

The middle digit counts tens in one base and nines in the other. Each one of them adds one to the gap.

The first digit counts hundreds or eighty-ones. Each one of them adds nineteen.

So the gap is nineteen times the first digit, plus the middle digit.

Test it on two, five, seven. Thirty-eight plus five is forty-three. It works!

Now let's go through the first digit. It can't be zero, or we wouldn't have a three-digit number.

If it's one, the biggest gap is nineteen plus eight, which is twenty-seven.

That's fine! So all nine middle digits work, from zero to eight.

If it's two, the biggest gap is thirty-eight plus eight, forty-six. All nine work again.

If it's three, we start at fifty-seven. Careful, sixty is close!

We can add at most three. So the middle digit is zero, one, two, or three. That's four choices.

If it's four, the gap starts at seventy-six. Too big! Larger first digits are even worse.

Nine plus nine plus four is twenty-two. That's how many pairs we have for the first two digits.

The last digit dropped out, so it's free. Zero to eight gives nine choices for every pair.

Twenty-two times nine is one hundred ninety-eight. That's choice C!

## Solution 2: count in base nine

Here's another way. Let's line up all the numbers we're allowed to use, from smallest to largest.

As we move along the line, the gap never gets smaller.

When the first digit goes up, we gain nineteen. The middle digit can lose at most eight.

So the numbers that work all come first. The last one is three, three, eight, with a gap of sixty.

We never use the digit nine, so next comes three, four, zero. That's the first one that fails.

Only the digits zero to eight, in order? That's just counting in base nine!

So a number's base nine value tells us how many numbers come before it, starting from zero.

For three, four, zero, that's three eighty-ones plus four nines. Two hundred seventy-nine come before it.

But eighty-one of those come before one, zero, zero. They have fewer than three digits, so take them out.

Two hundred seventy-nine minus eighty-one is one hundred ninety-eight. It matches!

Pick this way when the numbers that work form one unbroken run.

## Common traps

Every wrong choice can come from one row: the one where the first digit is three.

Choice B: one hundred eighty-nine. You'd get it if you stopped at a middle digit of two.

But three gives a gap of exactly sixty. And at most sixty includes sixty!

Choice A: one hundred eighty. You'd get it if you also forgot that the middle digit can be zero.

Choice D: two hundred seven. You'd get it if you let four in. But that gap is sixty-one.

Choice E: two hundred sixteen. You'd get it if you let five in as well. That gap is sixty-two.

## Your turn: a variant

Your turn! Now every digit is at most seven, and we subtract the base eight reading.

For how many three-digit numbers is the difference at most eighty?

Pause here, and find the gap for each place first!

*(Pause and try it: 5 s countdown)*

In base eight, the places are worth sixty-four, eight, and one.

So the gap is thirty-six times the first digit, plus two times the middle digit.

If the first digit is one, the biggest gap is thirty-six plus fourteen, fifty. All eight middle digits work.

If it's two, we start at seventy-two. We can add at most eight, so the middle digit is zero to four.

If it's three, the gap starts at one hundred eight. Too big!

Eight plus five is thirteen pairs. Times eight last digits, that's one hundred four!

## Recap

When the same digits are read in two bases, subtract place by place.

Count the digits that stay within the limit, then multiply by the choices for the free digit.

Happy solving!
