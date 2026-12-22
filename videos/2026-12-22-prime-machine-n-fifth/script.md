# How Many Primes Does n^5 + n^4 + 1 Make?

## The question

Maya's machine makes big numbers.

She feeds it one through one hundred. How many primes come out?

For how many integers n from one to one hundred is n to the fifth, plus n to the fourth, plus one, a prime?

Your choices are zero, one, two, three, or four.

Hi, I'm Vantee.

So we plug in every whole number from one to one hundred.

Then we count how many of the outputs are prime.

Remember, a prime has exactly two factors: one and itself.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: test and spot the factors

Let's test some small numbers. n equals one gives one, plus one, plus one. That's three, a prime!

n equals two gives thirty-two, plus sixteen, plus one. That's forty-nine.

But forty-nine is seven times seven. Not prime.

n equals three gives two hundred forty-three, plus eighty-one, plus one. That's three hundred twenty-five.

Three hundred twenty-five is thirteen times twenty-five. Not prime either.

Now feed in ten. Ten to the fifth, plus ten to the fourth, plus one, is one hundred ten thousand, one.

It splits as one hundred eleven, times nine hundred ninety-one.

Look at the first factors: seven, thirteen, and one hundred eleven.

Seven is four plus two plus one. Thirteen is nine plus three plus one.

And one hundred eleven is one hundred plus ten plus one. That's n squared plus n plus one!

The other factors are seven, twenty-five, and nine hundred ninety-one.

They fit n cubed minus n plus one. Eight minus two plus one is seven. Twenty-seven minus three plus one is twenty-five.

A pattern isn't a proof. So let's multiply the two guesses out.

n squared times the second factor gives n to the fifth, minus n cubed, plus n squared.

n times it gives n to the fourth, minus n squared, plus n.

And one times it gives n cubed, minus n, plus one.

Add the rows. The n cubed, n squared, and n terms all cancel!

We're left with exactly n to the fifth, plus n to the fourth, plus one.

So every output is a product of two whole numbers.

A product of two positive whole numbers is prime only if one of them is one.

For n of one or more, n squared plus n plus one is at least three. It's never one.

n cubed minus n plus one equals one only when n cubed equals n. Here, that means n equals one.

From n equals two on, both factors are bigger than one. So no primes there.

Only n equals one works, and it gives three times one, which is three.

So the answer is B: exactly one.

## Solution 2: add and subtract

Now a way to find the factors with no guessing.

Add n cubed, then subtract n cubed. The value doesn't change.

The first three terms all share n cubed. They make n cubed, times n squared plus n plus one.

What's left is minus n cubed, plus one. That's minus, n cubed minus one.

And n cubed minus one is n minus one, times n squared plus n plus one.

Both parts now share n squared plus n plus one. Let's pull it out.

Inside, n cubed take away the group n minus one gives n cubed minus n plus one. Same factors as before!

When would you pick this one? When powers are missing.

Add and subtract the one that lets the top terms share a factor.

## Common traps

Choice A, zero, comes from thinking a product of two factors is never prime.

But at n equals one, one factor IS one. Three times one is three, a prime.

Choice C, two, is what you'd get if you also counted n equals zero.

But zero is outside the range, and its output is one, which isn't prime.

Choice D, three, is what you'd get from all three solutions of n cubed equals n.

Those are minus one, zero, and one. Two are out of range, and both give an output of one.

Choice E, four, is just too many. Every n from two up splits into two factors bigger than one.

## Your turn: a variant

Your turn! For how many n from one to one hundred is n to the fifth, plus n, plus one, prime?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

This time, add and subtract n squared.

n to the fifth minus n squared is n squared, times n cubed minus one.

n cubed minus one holds n squared plus n plus one, and the leftover terms ARE n squared plus n plus one.

Pull it out: n squared plus n plus one, times n cubed minus n squared plus one.

The second factor is one only at n equals one, where the output is three.

So the answer is one again. Same trick, new expression!

## Recap

To show a formula is rarely prime, add and subtract a term until it splits into two factors.

Then a prime can only hide where one factor equals one.

Keep that pencil moving!
