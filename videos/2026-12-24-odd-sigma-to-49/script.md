# Odd Divisor Sums From 1 to 49 | AMC 8-Style Level 5

## The question

The divisors of six add to twelve. Which totals come out odd?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: take a whole number n, and add up all its positive divisors.

For how many whole numbers n from one to forty-nine is that sum odd?

Choice A, four. Choice B, seven. Choice C, ten. Choice D, eleven. Or choice E, twelve.

Divisors go in evenly. Six has one, two, three and six. That's twelve, an even sum, so six is out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pair up the divisors

Welcome back! Let's start small and make a list, from one to twenty.

The sum is odd for just seven of them: one, two, four, eight, nine, sixteen and eighteen.

One, four, nine and sixteen are squares. Two, eight and eighteen are twice a square.

Is that luck? Here's the reason. Adding an even number never changes odd or even.

So only the odd divisors matter. The sum is odd when n has an ODD number of odd divisors.

Take thirty-six. Its odd divisors are one, three and nine.

Those are the divisors of nine, the odd part of thirty-six, left once every two is removed.

Divisors come in pairs that multiply to nine: one with nine. But three pairs with itself!

Three odd divisors, an odd count. Sure enough, the divisors of thirty-six add up to ninety-one.

Only a perfect square has a middle divisor with no partner.

So the sum is odd exactly when the odd part of n is a perfect square.

So n is an odd square times some twos. What does that look like?

An even number of twos keeps it a square: sixteen times nine is twelve squared.

An odd number of twos makes twice a square: eight times nine is two times six squared.

So n must be a square, or twice a square.

And each of those works: take out the twos, and an odd square is left.

## Counting up to 49

Now let's count. Seven squared is exactly forty-nine, so it's in. That makes seven squares.

Twice a square: two times k squared is at most forty-nine, so k squared is at most twenty-four.

Four squared is sixteen. Five squared is twenty-five, too big. So four doubles: two, eight, eighteen and thirty-two.

No number is on both lists. Squares have an even number of twos, doubles an odd number.

Seven plus four makes…

Eleven numbers! That's choice D.

## Solution 2: one prime at a time

Here's another way: one prime at a time. Split n into prime powers, like eight times nine.

Multiply the divisor sums of the prime powers, and you get the divisor sum of n.

For seventy-two, that's one plus two plus four plus eight, times one plus three plus nine.

Multiply those out, and every divisor of seventy-two shows up exactly once.

A product is odd only when EVERY factor is odd. So let's check each prime power.

Powers of two: one plus two plus four, and so on. Every term but the one is even, so the sum is odd.

Powers of three: one plus three is four, even. One plus three plus nine is thirteen, odd.

For any odd prime, every term is odd. So the sum is odd only with an odd number of terms.

There's one more term than the exponent. So odd primes need even exponents, and two can have any.

That's a square, or twice a square, again. Pick this way when you like splitting into primes.

## Common traps

Choice A, four, counts only the doubles. It misses squares like nine and twenty-five.

Choice B, seven, counts only the squares. It misses doubles like two, eight and eighteen.

Choice C, ten, is what you'd get if you skipped n equals one. Its only divisor is one, so the sum is one, odd.

Choice E, twelve, goes one step too far: it counts fifty, twice five squared. But n stops at forty-nine.

## Your turn: up to 300

Your turn! For how many n from one to three hundred is the sum of all the divisors odd?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Up to 300: the answer

Seventeen squared is two hundred eighty-nine. Eighteen squared is too big. So seventeen squares.

For doubles, k squared is at most one hundred fifty. Twelve squared is one hundred forty-four.

Thirteen squared is one hundred sixty-nine, too big. So twelve doubles. Seventeen plus twelve is…

Twenty-nine numbers!

## Recap

Only the odd divisors decide odd or even, and they pair up unless the odd part is a square.

Turn the rule into a shape: a square, or twice a square. You have got this!
