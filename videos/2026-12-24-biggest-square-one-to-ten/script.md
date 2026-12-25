# 1 × 2 × 3 × … × 10: The Largest m? | AMC 8 Number Theory

## The question

How big a square can you build out of one through ten?

Hi, I'm Vantee.

Here's an AMC 8-style question. Multiply one times two times three, all the way up to ten.

What is the largest whole number m such that m squared divides that product?

Is it one hundred eighty, two hundred forty, three hundred sixty, seven hundred twenty, or one thousand four hundred forty?

Let's try m equals two. Two squared is four, and four divides the product. So two works.

But we want the LARGEST m that works.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: halve the primes

Welcome back! Let's break the product into primes, its building blocks.

First, the twos. Two has one, four has two, six has one, eight has three, and ten has one. That's eight twos.

Now the threes. Three has one, six has one, and nine has two. That's four threes.

Five and ten have one five each, so two fives. And seven shows up just once.

Now the key move. Look at six squared: two times three, times two times three.

Six has one two, but its square has two. Squaring doubles the count of every prime.

So work backward. Each prime can go into m only half as many times as it's in the product.

Eight twos let the number m have four. Four threes let the number m have two. Two fives let the number m have one.

And the single seven? The square would need two sevens, so m gets none.

Four twos multiply to sixteen, and two threes multiply to nine. Then there's one five.

Sixteen times nine is one hundred forty-four. Times five, and m is…

Seven hundred twenty, choice D!

## Solution 2: group into squares

Here's another way: group the numbers themselves into squares.

Four is two squared. Nine is three squared. Two times eight is sixteen, and that's four squared.

One changes nothing. So three, five, six, seven and ten are left.

Three times six is eighteen, and five times ten is fifty. Eighteen times fifty is nine hundred: thirty squared!

Only the seven is left over, and it has no second seven to pair with.

So m is two times three times four times thirty. That's seven hundred twenty again!

When would you pick this one? When the numbers are small, and you spot squares quickly.

## Common traps

Choice A, one hundred eighty, is what you'd get if you counted just one two in each even number.

Five twos would let the number m have only two. But four hides two twos, and eight hides three!

Choice B, two hundred forty, is what you'd get if you counted just one three in nine.

Three threes would let the number m have only one. But nine is three times three, so there are four.

Choice C, three hundred sixty, is what you'd get if you counted two twos in eight, not three.

Seven twos would let the number m have only three. We have eight, so four fit.

Choice E, one thousand four hundred forty, has five twos. Its square needs ten, and we have only eight.

## Your turn: stop at nine

Your turn! Now multiply one times two times three and so on, but stop at nine.

What is the largest whole number m such that m squared divides this product?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Stop at nine: the answer

Without the ten, we lose one two and one five.

Seven twos make three pairs, with one left over. So m gets three twos: eight.

Four threes still let the number m have two, and that's nine. The single five and the single seven don't make pairs.

Eight times nine, and m is…

Seventy-two, well done!

## Recap

The big idea: in a perfect square, every prime comes in pairs.

So count each prime, halve the count, round down, and multiply the primes you keep.

Keep building squares, and I'll see you next time!
