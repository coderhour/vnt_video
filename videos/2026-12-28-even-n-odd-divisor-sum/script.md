# Even Number, Odd Divisor Sum? | AMC 10 Number Theory

## The question

Eighteen's divisors add to thirty-nine. Twenty's add to forty-two.

How rare are odd sums?

Today's AMC 10-style puzzle looks at the even positive integers n, up to one thousand.

For how many of them is the sum of the positive divisors of n odd?

Choice A, fifteen. Choice B, twenty-two. Choice C, thirty-one.

Choice D, thirty-seven. Or choice E, fifty-three.

Hi, I'm Vantee.

So for each even number, add up every number that divides it. Call that total sigma of n.

Then count how many totals are odd. Checking five hundred sums by hand? No thanks!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pair up the divisors

Welcome back! Let's start small and make a list, from one to twenty.

Sigma is odd for just seven of them: one, two, four, eight, nine, sixteen and eighteen.

One, four, nine and sixteen are squares. Two, eight and eighteen are twice a square.

We only want the even ones: two, four, eight, sixteen and eighteen.

Is that luck? Here's the reason. Adding an even number never changes odd or even.

So only the odd divisors matter. Sigma of n is odd when n has an ODD number of odd divisors.

Take thirty-six. Its odd divisors are one, three and nine.

Those are the divisors of nine, the odd part of thirty-six, left once every two is removed.

Divisors come in pairs that multiply to nine: one with nine. But three pairs with itself!

Three odd divisors, an odd count. Sure enough, sigma of thirty-six is ninety-one.

Now twelve. Odd part three, divisors one and three. One pair, so sigma of twelve is even.

Only a perfect square has a middle divisor with no partner.

So sigma of n is odd exactly when the odd part of n is a perfect square.

So n is an odd square times some twos. What does that look like?

An even number of twos keeps it a square: sixteen times nine is twelve squared.

An odd number of twos makes twice a square: eight times nine is two times six squared.

So n must be a square, or twice a square.

## Counting up to 1000

Now let's count. Call twice a square a double. Every double is even, so they all pass.

Two times k squared is at most one thousand, so k squared is at most five hundred.

Twenty-two squared is four hundred eighty-four. Twenty-three squared is too big. So twenty-two doubles.

Next, the even squares. Those come from squaring even numbers: two, four, six, and so on.

Thirty squared is nine hundred. Thirty-two squared is too big. Two up to thirty, by twos: fifteen even squares.

No number is on both lists. Squares have an even number of twos, doubles an odd number.

Twenty-two plus fifteen is thirty-seven. That's choice D!

## Solution 2: one prime at a time

Here's a faster way, with the divisor-sum formula.

Split n into prime powers. Then sigma of n is the product of each prime power's sum.

For example, seventy-two is eight times nine, so its sigma is fifteen times thirteen.

A product is odd only when EVERY factor is odd. So let's check each prime power.

Powers of two: one plus two plus four, and so on. Every term but the one is even, so the sum is odd.

Powers of three: one plus three is four, even. One plus three plus nine is thirteen, odd.

For an odd prime, every term is odd. Even exponent, odd number of terms, so an odd sum.

So every odd prime needs an even exponent, and two can have any exponent.

So n is an even square, or twice a square, again. Same count, thirty-seven!

When would you pick this one? When you know the formula, and odd or even is all you need.

## Common traps

Choice A, fifteen, counts only the even squares. It misses doubles like two, eight and eighteen.

Choice B, twenty-two, counts only the doubles. It misses even squares like four and sixteen.

Choice C, thirty-one, is what you'd get by counting every square, odd ones too, and no doubles.

Choice E, fifty-three, is what you'd get with every square and every double: thirty-one plus twenty-two.

But sixteen of those squares are odd, and we want even numbers. Fifty-three minus sixteen is thirty-seven.

## Your turn: up to 400

Your turn! For how many even n up to four hundred is sigma of n odd?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Up to 400: the answer

For doubles, k squared is at most two hundred. Fourteen squared is one hundred ninety-six. So fourteen doubles.

Even squares: two squared, four squared, up to twenty squared. That's exactly four hundred, so it counts!

So ten even squares. Fourteen plus ten is twenty-four!

## Recap

Only the odd divisors decide odd or even, and they pair up unless the odd part is a square.

So sigma of n is odd exactly when n is a square, or twice a square.

Then keep only the even ones, and count each list.

See you at the next one!
