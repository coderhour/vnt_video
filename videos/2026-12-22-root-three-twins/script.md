# (1+√3)^2024: How Many Factors of 2? | AMC 10 Number Theory

## The question

One plus root three squared, plus one minus root three squared: exactly eight.

Every root three cancels! Now try the power two thousand twenty-four.

Hi, I'm Vantee.

Take one plus root three to the two thousand twenty-fourth, plus one minus root three to the same power.

What is the largest whole number k so that two to the k divides it?

The choices are one thousand eleven, one thousand twelve, one thousand thirteen, one thousand fourteen and two thousand twenty-four.

So the sum is one giant whole number. We count the factors of two hiding inside it.

Two to the k must divide it, but two to the k plus one must not.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: square first

Let's square the base first. Squaring is where the root threes pair up.

One plus root three, squared, is one, plus two root three, plus three.

That's four plus two root three, which is two times, two plus root three.

The twin works the same way: one minus root three, squared, is two times, two minus root three.

Two thousand twenty-four is two times one thousand twelve.

So each big power is two to the power one thousand twelve, times a smaller power.

Pull that out: our number is two to the power one thousand twelve, times a bracket.

The bracket is two plus root three, plus two minus root three, each to the power one thousand twelve.

Now the only question is: how many twos are inside the bracket?

Let's try small powers and look for a pattern.

Power zero gives one plus one, which is two. Power one gives four.

Power two: seven plus four root three, plus seven minus four root three. That's fourteen.

Keep going and you get fifty-two, then one hundred ninety-four.

Every bracket so far is even. Halve them: one, two, seven, twenty-six, ninety-seven.

Odd, even, odd, even, odd. Even powers give odd halves!

Why does the pattern last forever? Let's find a rule.

Call the twins a and b. Their sum is four, and their product is one.

Multiply a to the m plus b to the m by a plus b.

You get the next term, plus a b times the term before it.

So four times any term equals the next term plus the one before. Four times fourteen is fifty-two plus four.

The halves follow the same rule: four times seven is twenty-six plus two.

Four times anything is even. So each half has the same parity as the half two steps back.

At position zero the half is one, which is odd. So every even position stays odd.

One thousand twelve is even, so the bracket is two times an odd number. That's one more two!

Check with power four: the sum is fifty-six, which is eight times seven. Three twos, and two plus one is three!

So k is one thousand twelve plus one, which is one thousand thirteen. The answer is C!

## Solution 2: expand the bracket

Here's a faster parity check, after the same first step. Expand the bracket.

Each term is a binomial coefficient, times a power of two, times a power of root three.

In the twin, the odd powers of root three get a minus sign.

So when we add the twins, odd powers cancel, and even powers double. That doubling is our extra two.

Inside, every term still has a factor of two, except the very last one.

The last term is root three to the power one thousand twelve, which is three to the power five hundred six.

Three to any power is odd. Evens plus one odd is odd, so again k is one thousand thirteen.

Pick this way when you can spot the one term with no factor of two.

## Common traps

Choice E, two thousand twenty-four, is what you'd get counting one two for each of the two thousand twenty-four factors.

But only the square of one plus root three hides a two. Power four gives three twos, not four.

Choice B, one thousand twelve, stops after squaring. It misses the extra two in the bracket.

Choice D, one thousand fourteen, is what you'd get if the half were even.

That only happens at odd positions, like one and three, where the halves are two and twenty-six. One thousand twelve is even.

Choice A, one thousand eleven, is too small. We already pulled out two to the power one thousand twelve.

## Your turn: a variant

Your turn! Take one plus root seven to the hundredth, plus one minus root seven to the hundredth.

What is the largest k so that two to the k divides it?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Square first: one plus root seven, squared, is eight plus two root seven.

That's two times, four plus root seven. So we pull out two to the fiftieth.

Expand the bracket. Even powers double, and every term has a factor of four, except the last.

The last term is seven to the twenty-fifth, which is odd.

So the bracket is two times an odd number, and k is fifty plus one, which is fifty-one.

## Recap

Square first to pull out the twos. Then check if the bracket is two times an odd number.

Twins like these add up to whole numbers. The one term with no factor of two decides odd or even.

Happy solving, and see you next time!
