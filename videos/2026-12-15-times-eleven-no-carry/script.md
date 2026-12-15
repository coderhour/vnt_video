# Times 11 Doubles the Digit Sum? | AMC 10 Number Theory

## The question

The tempting answer is three hundred thirty. It's wrong, and here's the trap.

Hi, I'm Vantee.

Today's AMC 10-style question. S of n means the sum of the digits of n.

For how many positive whole numbers n, less than one thousand,

is the digit sum of eleven n equal to twice the digit sum of n?

Let's test one: eleven times twenty-three is two hundred fifty-three.

Two plus five plus three is ten. Twenty-three's digits make five, and twice five is ten. It works!

But eleven times fifty-seven is six hundred twenty-seven, with digit sum fifteen.

Fifty-seven's digits make twelve, so we wanted twenty-four. It fails!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: carries, then cases

Welcome back! Eleven n is ten n plus n. Let's add them in columns.

Ten n is n with a zero on the end, so it has the same digit sum as n.

So if nothing carries, the digit sum of eleven n is exactly twice the digit sum of n.

Twenty-three gives three, then two plus three, then two. Two hundred fifty-three, no carry!

Now fifty-seven. In the middle column, five plus seven is twelve. A one carries over.

A ten in one column became a one in the next. So the digit sum drops by nine.

Twenty-four minus nine is fifteen. That's exactly what we saw!

Every carry costs nine, and nothing earns it back. So we need NO carries at all.

For a three-digit number a b c, the columns give c, b plus c, a plus b, and a.

So no carries means a plus b is at most nine, and b plus c is at most nine.

In short: every two neighboring digits add to nine or less.

Now let's count, sorted by the number of digits.

One digit: eleven times seven is seventy-seven. All nine one-digit numbers work like that.

Two digits, a b: we need a plus b at most nine, and a can't be zero.

If a is one, b can be zero to eight: nine ways. If a is two, eight ways, and so on.

Nine plus eight, all the way down to one, is forty-five.

Three digits: start with the middle digit, b, because it touches both neighbors.

If b is zero, the first digit is one to nine, and the last is zero to nine. Nine times ten is ninety.

If b is one, the first is one to eight, the last zero to eight. Eight times nine is seventy-two.

Each step, both lists shrink by one: fifty-six, forty-two, thirty, twenty, twelve, six, two, and zero.

Those add up to three hundred thirty numbers with three digits.

Nine, plus forty-five, plus three hundred thirty. The answer is three hundred eighty-four! That's choice C.

## Solution 2: zeros in front

Here's a faster count. Write every n with three digits, using zeros in front.

So seven gets two zeros in front, and forty-five gets one zero in front.

Zeros in front change nothing: same columns, same carries.

Now every digit runs from zero to nine. Pick the middle digit b first.

The first digit a needs a plus b at most nine. So it has ten minus b choices.

The last digit c also has ten minus b choices. Together, ten minus b, squared.

So b equals zero gives one hundred. Then eighty-one, sixty-four, and so on, down to one.

The first ten square numbers add up to three hundred eighty-five.

But zero zero zero is n equals zero, which isn't positive. Take it away: three hundred eighty-four!

When would you pick this way? When leading zeros let every digit run free.

## Common traps

Now the traps. Choice B, three hundred thirty, is what you'd get if you only counted three-digit numbers.

That's the trap from the start! The fifty-four numbers below one hundred count too.

Choice D, three hundred eighty-five, is what you'd get if you kept zero zero zero.

Choice A, two hundred eighty-five, is what you'd get if the first and last digits both had to be at least one.

That gives nine minus b, squared, for each b. But a last digit of zero is fine: one hundred twenty works!

Choice E, five hundred fifty, is what you'd get if you only checked b plus c.

Then nine hundred ten sneaks in. But nine plus one carries, so it fails.

## Your turn: times 101

Your turn! This time, multiply by one hundred one instead of eleven.

For how many positive n, less than one thousand, is the digit sum of one hundred one n twice that of n?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Times 101: the answer

One hundred one n is one hundred n plus n. This time the shift is two places.

For a b c, the columns give c, b, a plus c, b, and a.

Only a and c meet in a column. So a plus c is at most nine, and b is free.

If a is zero, c has ten choices. If a is one, nine. Down to one: fifty-five pairs.

Fifty-five pairs, times ten middle digits, is five hundred fifty. Minus the all-zeros case: five hundred forty-nine!

## Recap

Big idea: when you add two numbers, every carry lowers the digit sum by nine.

So if the digit sums add up exactly, nothing carried. Then count the digits that fit.

Keep exploring, and see you next time!
