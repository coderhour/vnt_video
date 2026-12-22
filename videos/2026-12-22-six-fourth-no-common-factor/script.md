# abc = 6^4, gcd 1: How Many Triples?

## The question

Three positive whole numbers multiply to six to the fourth.

Do MOST of those triples share no common factor? Guess now!

Hi, I'm Vantee.

Here's an AMC 10-style question. How many ordered triples a, b, c of positive integers

have a times b times c equal to six to the fourth, and greatest common divisor one?

Is it eighty-one, one hundred forty-four, or one hundred ninety-six?

Or is it two hundred sixteen, or two hundred twenty-five?

Ordered means sixteen, eighty-one, one and eighty-one, sixteen, one are different triples.

Greatest common divisor one means no number bigger than one divides all three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: share out the primes

Welcome back! Six to the fourth is two to the fourth times three to the fourth.

So a, b and c are built only from twos and threes. We hand out four twos and four threes.

Let's do the twos first. Each number gets some of the four twos, maybe none.

Now the divisor rule. If all three numbers got a two, two would divide all three.

So at least one number must get NO twos. The same goes for the threes.

Let's make a list of ways to share four twos, with at least one number getting none.

Four, zero, zero: one number takes all four twos. That's three ways, one for each number.

Three, one, zero: three choices for who gets three, then two for who gets one. Six ways.

Two, two, zero: just pick the number left out. Three ways.

What about two, one, one? No: then every number gets a two. There's no other way to split four.

So three plus six plus three: twelve ways to share the twos.

The threes work exactly the same way: twelve ways.

And any split of the twos goes with any split of the threes.

For example, twos four, zero, zero and threes zero, three, one give sixteen, twenty-seven and three.

Twelve times twelve is…

One hundred forty-four!

## Solution 2: throw out the bad ones

Here's a second way: count every triple, then throw out the bad ones.

Without the divisor rule, two, one, one is allowed too. It has three arrangements.

So twelve plus three is fifteen splits for the twos, and fifteen for the threes.

Fifteen times fifteen is two hundred twenty-five triples in all.

Bad triples have a common factor. If two divides all three, the twos must split two, one, one.

That's three splits for the twos, times fifteen for the threes: forty-five triples.

If three divides all three, it's forty-five again, the same way.

But careful! Triples where six divides all three got thrown out twice.

Those split as two, one, one for both primes: three times three, nine triples. Add them back.

Two hundred twenty-five minus forty-five minus forty-five is one hundred thirty-five.

Add back the nine: one hundred forty-four. It matches!

So one hundred forty-four of two hundred twenty-five triples share no factor. That's most of them!

When would you pick this one? When the bad cases are easier to count than the good ones.

## Common traps

Choice E, two hundred twenty-five, counts every triple and ignores the divisor rule.

Choice D, two hundred sixteen, only throws out the nine triples where six divides all three.

But a common factor of just two, or just three, breaks the rule too.

Choice C, one hundred ninety-six, is fourteen squared: fourteen splits for each prime.

That throws out just one arrangement of two, one, one, instead of all three.

Choice A, eighty-one, is nine squared. It forgets the splits where one number takes all four.

## Your turn: product four hundred

Your turn! How many ordered triples of positive integers have product four hundred,

and greatest common divisor one?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Product four hundred: the answer

Four hundred is two to the fourth times five squared.

The four twos split just like before: twelve ways.

Two fives split two, zero, zero or one, one, zero. That's three ways each, so six ways.

Could all three numbers get a five? No: that needs three fives, and there are only two.

So every split of the fives is fine. Twelve times six is…

Seventy-two!

## Recap

The big idea: share out each prime's power among the numbers, one prime at a time.

For a greatest common divisor of one, every prime must skip at least one number.

Then multiply the counts across the primes.

Pick your own product tonight and try it. Keep exploring!
