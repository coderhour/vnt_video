# Sum of Divisors Odd? Count to 2024 | AMC 10 Number Theory

## The question

Eighteen's divisors add to thirty-nine. Twenty's add to forty-two.

Odd sums are rare. How rare?

Today's AMC 10-style puzzle: sigma of n is the sum of all the positive divisors of n.

For how many whole numbers n from one to two thousand twenty-four is sigma of n odd?

Choice A, forty-four. Choice B, sixty-two. Choice C, seventy-four.

Choice D, seventy-five. Or choice E, seventy-six.

Hi, I'm Vantee.

So for each number, add up every number that divides it.

Then count how many of those sums are odd. Checking two thousand sums by hand? No thanks!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pair up the divisors

Welcome back! Let's start small and make a list, from one to twenty.

Sigma is odd for just seven of them: one, two, four, eight, nine, sixteen and eighteen.

One, four, nine and sixteen are squares. Two, eight and eighteen are twice a square.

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

## Counting up to 2024

Now let's count. Forty-four squared is one thousand nine hundred thirty-six.

Forty-five squared is two thousand twenty-five, too big. So there are forty-four squares.

Twice a square: two times k squared is at most two thousand twenty-four.

So k squared is at most one thousand twelve. Thirty-one squared is nine hundred sixty-one.

Thirty-two squared is one thousand twenty-four, too big. So there are thirty-one doubles.

No number is on both lists. Squares have an even number of twos, doubles an odd number.

Forty-four plus thirty-one is seventy-five. That's choice D!

So, the guess? Even sums win by a mile. Only seventy-five sums are odd!

## Solution 2: one prime at a time

Here's a faster way, with the divisor-sum formula.

Split n into prime powers. Then sigma of n is the product of each prime power's sum.

For example, seventy-two is eight times nine, so its sigma is fifteen times thirteen.

A product is odd only when EVERY factor is odd. So let's check each prime power.

Powers of two: one plus two plus four, and so on. Every term but the one is even, so the sum is odd.

Powers of three: one plus three is four, even. One plus three plus nine is thirteen, odd.

For any odd prime, every term is odd.

An even exponent gives an odd number of terms, so an odd sum.

So every odd prime needs an even exponent, and two can have any exponent.

That's a square, or twice a square, again. Same count, seventy-five!

When would you pick this one? When you know the formula, and odd or even is all you need.

## Common traps

Choice A, forty-four, counts only the squares. It misses doubles like two, eight and eighteen.

Choice B, sixty-two, is what you'd get using the cutoff thirty-one for both lists.

But thirty-one only works for the doubles. The squares go all the way to forty-four squared.

Choice C, seventy-four, is what you'd get if you skipped n equals one.

One's only divisor is one, so sigma of one is one. That's odd, and one is one squared!

Choice E, seventy-six, also counts two times thirty-two squared. That's two thousand forty-eight, too big!

## Your turn: up to 500

Your turn! For how many n from one to five hundred is sigma of n odd?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Up to 500: the answer

Squares: twenty-two squared is four hundred eighty-four. Twenty-three squared is too big.

So twenty-two squares. For doubles, k squared is at most two hundred fifty.

Fifteen squared is two hundred twenty-five. Sixteen squared is two hundred fifty-six, too big.

So fifteen doubles. Twenty-two plus fifteen is thirty-seven!

## Recap

Only the odd divisors decide odd or even, and they pair up unless the odd part is a square.

So sigma of n is odd exactly when n is a square, or twice a square.

Turn the rule into a shape, then count the shape. You have got this!
