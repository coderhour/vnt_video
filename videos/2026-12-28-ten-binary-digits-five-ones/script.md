# Ten Binary Digits, Divisible by 3? | AMC 10 Number Theory

## The question

Ten weights, each one double the last. Grab five.

Can three friends split your total evenly?

Here's today's AMC 10-style puzzle.

How many ten-digit numbers in base two, with first digit one,

have exactly five digits equal to one, and are divisible by three?

Choice A: five. B: twenty. C: twenty-five. D: forty-two. E: fifty.

Hi, I'm Vantee.

Base two place values are our weights: one, two, four, eight, and so on.

Each one in base two means that weight is used. Five ones, five weights.

The first digit is one, so the biggest weight, five hundred twelve, is always used.

We want the totals that are multiples of three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainders

Welcome back! For multiples of three, only the remainders matter.

One leaves one. Two leaves two. Four leaves one. Eight leaves two.

Why? Doubling a remainder of one gives a remainder of two.

Doubling a remainder of two gives four, and four leaves one again.

So these five green weights each leave one.

The other five, the purple weights, each leave a remainder of two.

Now grab five weights, some green and some purple.

Each green adds one to the remainder. Each purple adds two.

Five hundred twelve is purple, so we always have at least one purple.

One purple and four greens: two plus four is six. A multiple of three!

Four purples and one green: eight plus one is nine. That works too!

Two purples make seven, three purples make eight, five purples make ten. All miss.

So there are two cases: four greens and one purple, or one green and four purples.

The first case: four greens. The one purple is five hundred twelve, already picked.

Taking four of the five greens means leaving one out. That's five ways.

The second case: five hundred twelve, plus three of the other four purples.

Leave one of those four out: four ways. Then pick one green: five ways.

Check one of these totals: five hundred fifty-five is three times one hundred eighty-five.

Four times five is twenty. Add five from the first case: twenty-five. That's C!

## Solution 2: plus one, minus one

Here's a slicker way. Two is one less than three.

Eight is nine minus one. Thirty-two is thirty-three minus one.

So for threes, each purple acts like minus one, and each green like plus one.

With at least one purple, five weights score three, one, minus one, minus three, or minus five.

Only three and minus three are multiples of three. Those are our same two cases.

Five ways plus twenty ways: twenty-five again.

In base two, that means: add every other digit, and subtract the rest.

Base ten has the same trick for eleven, because ten is one less than eleven.

Pick this way when the base is one less than the number you divide by.

## Common traps

Choice A, five, is what you'd get if you counted only the four greens case.

Choice B, twenty, is what you'd get if you counted only the four purples case.

For choice D, picking four more weights from nine gives one hundred twenty-six ways.

Forty-two is a third of that. But a guess isn't a count, and only twenty-five work.

Choice E, fifty, is what you'd get if you let the first digit be zero too.

But then the number wouldn't have ten digits. The first digit must be one.

## Your turn: a variant

Your turn! Now the base two number has nine digits, and the first digit is one.

How many have exactly five digits equal to one, and are divisible by three?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now the biggest weight is two hundred fifty-six, and it's green. It's always used.

Four more greens and four purples are left. All five greens would make five: a miss.

So the same two cases. Four greens, one purple: take three of the other four greens. Four ways.

Then pick one of the four purples: four ways. Four times four is sixteen.

One green and four purples: that takes every purple, so there's just one way.

Sixteen plus one is seventeen!

## Recap

Powers of two leave remainders one, two, one, two, when you divide by three.

Repeating remainders turn a divisibility test into a counting problem.

Keep that pencil moving!
