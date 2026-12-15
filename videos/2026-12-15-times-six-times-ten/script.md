# Times 6 Doubles, Times 10 Triples | AMC 10-Style Level 5

## The question

Fabian's secret number: times six, its divisors double. Times ten, they triple!

Hi, I'm Vantee.

Here's an AMC 10-style question. How many positive integers n, up to nine hundred,

have this property: six n has exactly twice as many positive divisors as n,

and ten n has exactly three times as many positive divisors as n?

Is it ten, eleven, twelve, thirteen, or fourteen?

Eight's divisors are one, two, four and eight. That's four.

So times six must double the divisor count, and times ten must triple it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch each prime grow

Welcome back! First, the divisor recipe: add one to each prime's power, then multiply.

Fifty is two times five squared. One plus one, times two plus one: two times three, six divisors.

Split n into its twos, threes, fives and a leftover. Times six adds one two and one three.

If n has no twos, the part for the twos goes from one to two, so that doubles the count!

With one two, it goes from two to three: times three over two. With two twos, three to four: times four over three.

So one more copy of a prime at most doubles the count. It doubles only for a missing prime.

Now times ten: one more two and one more five, and the count must triple.

If neither part doubled, the most is three over two times three over two: nine over four. Less than three!

So one of them was missing and doubles. The other must grow by three over two, so it appears exactly once.

Either n has one two and no fives, or one five and no twos.

Now six n. If n had no twos, the part for the twos alone would already double the count.

Then the three's part couldn't grow at all. But one more three always grows it. Impossible!

So n has one two and no fives. The part for the twos gives three over two, so the threes must give four over three.

Three to four means n has exactly two threes!

So n is two times three squared, eighteen, times a leftover m with no two, three or five.

Check eighteen: six divisors. One hundred eight has twelve, and one hundred eighty has eighteen. It works!

Eighteen times m is at most nine hundred, so m is at most fifty.

Let's make a list: one, seven, eleven, thirteen, seventeen, nineteen, twenty-three, twenty-nine.

Thirty-one, thirty-seven, forty-one, forty-three, forty-seven, forty-nine. Count them, and you get…

Fourteen!

## Solution 2: repeat every thirty

Here's a faster count. Two, three and five all divide thirty, so the pattern repeats every thirty.

From one to thirty, eight numbers dodge two, three and five.

From thirty-one to fifty, add thirty to the ones up to twenty: six more.

Eight plus six, fourteen again. Pick this one when the list runs long.

## Common traps

Choice D, thirteen, is what you'd get if you skipped one or forty-nine. Both have no two, three or five!

Choice C, twelve, is what you'd get by counting only the primes from seven to forty-seven.

Choice A, ten, is what you'd get if your list stopped at forty. Choice B, eleven, if it stopped at forty-one.

But eighteen times fifty is exactly nine hundred, so the list runs all the way to fifty.

## Your turn: times six, times fifteen

Your turn! How many positive integers n, up to one thousand five hundred, have this property:

six n has three times as many divisors as n, and fifteen n has twice as many?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Times six, times fifteen: the answer

Six n triples the count, so the twos or the threes are missing, and the other appears exactly once.

Fifteen n doubles it. With no threes, the threes alone would double it, leaving no room for the fives. Impossible!

So n has one three and no twos. The fives must give four over three, so n has two fives.

So n is three times five squared, seventy-five, times m. And m is at most twenty, with no two, three or five.

One, seven, eleven, thirteen, seventeen, nineteen. So the count is…

Six!

## Recap

The big idea: one more copy of a prime at most doubles the count. Pin each power, then count.

Try twelve tonight: count its divisors, then double it and count again. Happy factoring!
