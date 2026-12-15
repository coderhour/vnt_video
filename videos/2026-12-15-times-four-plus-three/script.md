# Times 4, Plus 3: When Is the GCD Exactly 15?

## The question

Terms sixty and sixty-one each have thirty-seven digits.

Yet the biggest factor they share is just three!

Hi, I'm Vantee.

Here's the question. A list starts with three.

Each next term is four times the last one, plus three.

For how many n from one to one hundred is the G C D of term n and term sixty exactly fifteen?

Choice A: seven. B: thirteen. C: fourteen. D: twenty-six. E: fifty.

Write out a few terms: three, fifteen, sixty-three, two hundred fifty-five.

The G C D is the greatest common divisor: the biggest number dividing both.

So we compare each term with term sixty, and count when that G C D is fifteen.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Add one, then shrink

Welcome back! The numbers get huge, so let's hunt for a pattern. Add one to every term.

Four, sixteen, sixty-four, two hundred fifty-six. Those are powers of four!

Why? Add one to both sides of the rule: next term plus one is four times, this term plus one.

So term n is four to the n, minus one.

Now the G C D. A shared divisor also divides one term minus copies of the other.

Try term six and term four: four thousand ninety-five, and two hundred fifty-five.

Take away sixteen copies of two hundred fifty-five. Fifteen is left. That's term two!

So term six and term four share the same G C D as term four and term two.

Six and four became four and two. The term numbers shrink just like a G C D of six and four!

This always works. Take the bigger term, minus a multiple of the smaller one.

What's left is the term numbered by their difference.

Keep going, and the G C D of term n and term sixty is the term numbered G C D of n and sixty.

Term two is fifteen, and no other term is fifteen.

So we need the G C D of n and sixty to be exactly two.

Then n is even. Write n as two times m, with m from one to fifty.

The G C D of two times m and sixty is two times the G C D of m and thirty.

So m must share nothing with thirty: no factor of two, three, or five.

Let's make a list: one, seven, eleven, thirteen, seventeen, nineteen, twenty-three, twenty-nine.

Then thirty-one, thirty-seven, forty-one, forty-three, forty-seven, and forty-nine, which is seven times seven.

That's fourteen values. The answer is C, fourteen!

## Solution 2: Base four and crossing out

Now a second view. Times ten, plus nine, sticks a nine on the end: nine, ninety-nine, nine hundred ninety-nine.

In base four, times four, plus three, sticks a three on the end.

So term n is written as n threes in base four!

Six threes, minus four threes shifted over, leaves two threes. The same shrinking!

So again we need the G C D of n and sixty to be exactly two.

Now count without a list. The even values of n up to one hundred: fifty of them.

Cross out the multiples of four, since four also divides sixty. Twenty-five are left.

Of those, eight are multiples of three, like six and eighteen. Five are multiples of five, like ten.

Thirty and ninety got crossed out twice, so add two back.

Twenty-five, minus eight, minus five, plus two is fourteen. Same answer!

When would you pick this one? When a list would be long, cross out instead.

## Common traps

Now the traps. Fifty counts every even n. Fifteen does divide both terms for those.

But n equals four gives a G C D of two hundred fifty-five, not fifteen.

Twenty-six counts the n that share nothing with sixty. Those give a G C D of three.

Thirteen is what you'd get by listing only one and the primes. Forty-nine counts too!

Seven is what you'd get if you stopped m at twenty-five instead of fifty.

## Your turn: a variant

Your turn! A new list starts with one. Each next term is two times the last, plus one.

For how many values of n from one to thirty is the G C D of term n and term twelve exactly three?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Add one: two, four, eight, sixteen. So term n is two to the n, minus one.

Same shrinking: the G C D is the term numbered G C D of n and twelve. Term two is three.

So the G C D of n and twelve must be two. Then n is two times m, and m shares nothing with six.

With m from one to fifteen, that's one, five, seven, eleven, and thirteen. Five values!

## Recap

Recap: add one to turn this list into powers of four.

Then shrink the term numbers like a G C D. You land on the term numbered G C D of n and sixty.

Keep that pencil moving!
