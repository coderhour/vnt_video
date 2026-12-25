# A 58-Digit Number Breaks in Two | AMC 10 Number Theory

## The question

This number has fifty-eight digits.

Yet you can prove it isn't prime by hand, without dividing once.

Here's the recipe: n to the fourth, plus four to the n.

For how many positive integers n, up to one hundred, is the result a prime number?

Your choices are zero, one, two, three, or fifty.

Hi, I'm Vantee.

Notice that n does two jobs. It's a base on the left, and an exponent on the right.

A prime has exactly two factors: one and itself. We count the results that are prime.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## First look: small numbers

Welcome back! Let's start small. When n is one, we get one plus four. That's five.

Five is prime, so n equals one counts!

If n is even, we add an even number to an even number. The result is even, and bigger than two.

So no even value of n works. That's fifty numbers gone.

When n is three, we get one hundred forty-five. That ends in five, so five divides it.

When n is five, we get one thousand six hundred forty-nine. Is that prime? It's hard to tell.

## Solution 1: a square minus a square

Here's the plan: turn our sum into one square minus another square.

First, look at two to the fifth. That's five twos multiplied together.

Set one two aside. The other four split into two equal groups, four times four.

So two to the fifth is two times four squared.

Any odd n works the same way. Two to the n is two times k squared, where k is one group.

Here k is one when n is one, two when n is three, and four when n is five.

Now, four is two squared. So four to the n is two to the n, all squared.

That means both parts are squares: n squared, all squared, and two k squared, all squared.

Let's square their sum: n squared plus two k squared. We get both parts, plus a middle part.

The middle part is four n squared k squared. And that's two n k, all squared!

Take it away, and our number is one square minus another square.

A square minus a square always splits: the difference, times the sum.

Test it with n equals five and k equals four. We get fifty-seven squared minus forty squared.

Fifty-seven minus forty is seventeen, and fifty-seven plus forty is ninety-seven.

So one thousand six hundred forty-nine is seventeen times ninety-seven. It isn't prime!

But careful: one times a prime is still a prime. Could the smaller factor be one?

The smaller factor is n squared, plus two k squared, minus two n k.

Use just one k squared to build n minus k, all squared. The other k squared is left over.

From n equals three on, k is at least two. So this factor is at least four, and no result is prime.

When n is one, k is one too. The smaller factor is zero plus one, so we get one times five.

Only n equals one works. The answer is B, one!

## Solution 2: cross them out

Here's a faster start: look only at the last digits. Even n is already crossed out.

Powers of four end in four, six, four, six. An odd exponent always gives four.

If n ends in one, three, seven, or nine, then n to the fourth ends in one.

One plus four is five. So the result ends in five, and five divides it.

Only n equals one gives five itself. The other thirty-nine are gone!

Ten suspects are left: five, fifteen, and so on, up to ninety-five.

Last digits can't finish those. But the squares split every one, even our fifty-eight-digit giant.

When would you pick this one? Use digits to shrink a long list fast, then use squares to finish.

## Common traps

Choice A, zero, is what you'd get if you skipped n equals one. But five is prime!

Choice C says two. That's what you'd get if you also trusted n equals five. It's seventeen times ninety-seven.

Choice D, three, is what you'd get if you trusted n equals fifteen as well. That one splits too.

Choice E, fifty, is what you'd get if every odd n worked. But n equals three already fails.

## Your turn: a variant

Your turn! Now the exponent on the four is n plus two.

For how many positive integers n, up to one hundred, is this new result prime?

Pause the video and test it with our two squares!

*(Pause and try it: 5 s countdown)*

Even n is out again. If n is odd, then n plus two is odd, so the same squares work.

The smaller factor is still n minus k, all squared, plus k squared.

But now k starts at two, so that factor is always at least four.

This time, n equals one fails too: sixty-five is five times thirteen. So the answer is zero!

## Recap

Two powers added together? Try to rewrite them as one square minus another square.

Then a prime can only hide where the smaller factor is one.

Keep that pencil moving!
