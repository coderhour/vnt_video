# When Does 81 Exactly Divide 5^n + 4^n? | AMC 10-Style Level 5

## The question

The tempting answer is twenty-eight. It's wrong.

Some values of n sneak in an extra three.

For how many whole numbers n, from one to five hundred,

is eighty-one the largest power of three that divides five to the n plus four to the n?

Choice A: eighteen. B: nineteen. C: twenty-eight. D: thirty-seven. E: fifty-five.

Hi, I'm Vantee.

Eighty-one is three to the fourth. So eighty-one must divide it, but two hundred forty-three must not.

Five to the five hundredth is gigantic, so we won't compute it. We'll count threes!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the threes

Welcome back! First, divide by three and look at the remainders.

Four leaves one, so all its powers leave one. Five squared, twenty-five, leaves one too.

For even n, five to the n is a power of twenty-five. Both parts leave one, so the sum leaves two.

No threes at all! So n must be odd.

Now a trick for odd values of n. Five is nine minus four, so by nine, five acts like minus four.

So for odd n, five to the n acts like minus four to the n. The two parts cancel by nine.

So nine always divides the sum: at least two threes for every odd n.

Any more threes? Let's make a table of odd values of n.

n equals one gives nine: two threes. n equals three gives one hundred eighty-nine.

That's twenty-seven times seven: three threes. n equals five and seven? Back to two threes.

n equals nine: four threes! n equals fifteen: three threes.

The pattern: two threes, plus the threes inside n.

Why? Call five to the m, x, and four to the m, y. Tripling m gives x cubed plus y cubed.

x cubed plus y cubed is x plus y, times x squared minus x y plus y squared.

And that second part equals x plus y, squared, minus three x y.

When x plus y holds a three, its square holds two. Three x y holds exactly one, since x and y have none.

So the second part contains exactly one three. Tripling n adds exactly ONE three!

Multiplying n by five, seven, or any odd k with no three? x plus y splits off, times k terms.

Each term leaves one by three, so the sum leaves what k leaves. Not zero, so no new three!

Proven: the threes in five to the n plus four to the n are two, plus the threes in n.

We need exactly four. So n holds exactly two threes: a multiple of nine, but not of twenty-seven.

And n is odd. So n is nine times m, with m odd and not a multiple of three.

Nine times m is at most five hundred, so m is at most fifty-five. That's twenty-eight odd values.

Take out the odd multiples of three: three, nine, and so on up to fifty-one. That's nine of them.

Twenty-eight minus nine is nineteen. The answer is B, nineteen!

## Solution 2: nine minus four

Here's a faster way. Five is nine minus four, so write five to the n as nine minus four, to the n.

Expand it with Pascal's triangle. For odd n, the last term is minus four to the n, and it cancels!

First what's left: n times nine times four to the n minus one. That's nine n, times a power of four.

Next: n choose two, times eighty-one, times a power of four, with a minus sign.

Every later term has nine cubed, so six threes or more. More than five, so they never matter.

For eighty-one to divide the total, it must divide nine n. So n is a multiple of nine.

Then n choose two, n times n minus one over two, has a nine in it. Times eighty-one: six threes.

Only the term nine n is left to check. For no fifth three, twenty-seven must not divide n.

Same rule: odd multiples of nine, but not of twenty-seven. Nineteen again!

When would you pick this one? When the two bases add up to nine, so one is nine minus the other.

## Common traps

Choice C, twenty-eight, counts every odd multiple of nine. But n equals twenty-seven gives five threes!

Choice D, thirty-seven, removes the multiples of twenty-seven but lets even n in. Even n have no threes!

Choice E, fifty-five, counts every multiple of nine up to five hundred, with no checks at all.

Choice A, eighteen, is what you'd get if you missed n equals four hundred ninety-five, the last one.

## Your turn: a variant

Your turn! Same idea, with new bases: seven to the n plus two to the n.

For how many n from one to one hundred is twenty-seven the largest power of three that divides it?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Seven plus two is nine again! For even n, both parts leave one by three, so n is odd.

Same rule: two threes, plus the threes in n. Twenty-seven needs three, so n holds exactly one.

So n is three times m, with m odd and not a multiple of three. Three times m is at most one hundred, so m is at most thirty-three.

That's seventeen odd values. Take out three, nine, fifteen, twenty-one, twenty-seven, and thirty-three.

Seventeen minus six is eleven. The answer is eleven!

## Recap

Big idea: if two bases add up to nine and neither is a multiple of three, write one as nine minus the other.

Then for odd n, the threes are two, plus the threes inside n. Even n give none.

Keep exploring, and I'll see you next time!
