# AMC 10 Core Strategy: Parity and remainders

## The strategy

Shuffle the digits one to nine into one big number. Can it ever be prime?

One division settles it.

Hi, I'm Vantee.

Today's strategy is parity and remainders, used as a filter. The right divisor can wipe out almost every case.

## When to use it

Signal one: special numbers. The question is about squares, cubes, or primes.

Signal two: digits. They get added up, or shuffled around.

Signal three: whole numbers only, and far too many cases to test one by one.

## How it works

Odd or even is just the remainder when you divide by two. Now you get to choose the divisor.

Step one: pick a divisor that leaves your special numbers only a few remainders.

Step two: cross out every case with a wrong remainder.

Step three: test the survivors yourself. Passing the filter proves nothing!

Let's try it. Just one of these four is a perfect square. All end in six, so the last digit can't help.

Divide by four. An even number is two k. Its square is four k squared. Remainder zero.

An odd number is two k plus one. Its square is four k squared, plus four k, plus one. Remainder one.

So a square leaves zero or one. Never two or three!

One hundred is a multiple of four, so only the last two digits matter. Twenty-six and forty-six leave two. Cross them out!

Fifty-six and seventy-six leave zero. Two survivors, so test them.

Thirty-four squared is one thousand one hundred fifty-six. That's our square!

The next square is already one thousand two hundred twenty-five. So the last number passed the filter, but it's not a square.

Why is crossing out safe? A number has only one remainder. So if the remainders differ, the numbers can't be equal.

But different numbers can share a remainder. So a match only means maybe.

One more tool: in a sum or product, you can swap each part for its remainder. The final remainder stays the same.

## Example 1: a prime plus twenty

Example one. For how many primes p is p squared plus twenty also prime?

The signal: primes, and a square. Two is a weak divisor here: every odd p gives an odd total. No help.

Try three. No prime above three is a multiple of three. So p leaves one or two.

One squared is one. Two squared is four, and that leaves one again. So p squared always leaves one!

Twenty leaves two. One plus two is three, so the total is a multiple of three.

It's bigger than three, so it can't be prime. Every p above three is out!

Only the small primes, two and three, are left. Test both. Two gives twenty-four. Not prime.

Three gives twenty-nine. Prime! So the answer is one: only p equals three.

## Example 2: digit sums

Example two is contest-style. Take a positive whole number, and add three times its digit sum. You get two thousand thirty-four.

How many numbers work?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: digits. So divide by nine. Here's why.

Ten, one hundred, and one thousand are each one more than a multiple of nine.

So wherever a digit sits, it adds just itself to the remainder. A number and its digit sum leave the same remainder!

Call the digit sum d. The number acts like d. Add three d, and the total acts like four d.

Two thousand thirty-four has digit sum nine, so it's a multiple of nine. Then four d must be one too.

Four and nine share no factor except one. So d itself is a multiple of nine.

How big can d be? Below two thousand thirty-four, the most is twenty-eight, from one thousand nine hundred ninety-nine.

So d is nine, eighteen, or twenty-seven. Twenty-eight cases are down to three! Now test them.

Nine: subtract twenty-seven. That's two thousand seven, with digit sum nine. It works!

Eighteen: subtract fifty-four. That's one thousand nine hundred eighty, with digit sum eighteen. It works!

Twenty-seven: subtract eighty-one. That's one thousand nine hundred fifty-three. But its digit sum is eighteen. It fails!

Two numbers work. The answer is B!

Choice A, one, stops at the first number that works. C, three, trusts every survivor without a test.

D, four, lets in a digit sum of thirty-six, which is too big. E, twenty-eight, never uses a filter at all.

And our shuffled digits? They add up to forty-five, a multiple of nine. So nine divides every shuffle. Never prime!

## Example 3: four squares

Example three is a challenge. The squares of four positive whole numbers add up to one thousand nine hundred twenty.

What do the four numbers themselves add up to?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: squares. Divide by four first. The total leaves zero, and each square leaves zero or one.

All even fits. But all odd fits too: one plus one plus one plus one is four, which leaves zero.

Dividing by four can't decide, so take a stronger divisor: eight. Look at the odd squares: one, nine, twenty-five, forty-nine.

The steps are eight, sixteen, twenty-four: always a multiple of eight. So every odd square leaves one.

Four odd squares would leave four. But one thousand nine hundred twenty is eight times two hundred forty. It leaves zero!

So all four are even. Halve each one, and every square is divided by four. The new total is four hundred eighty.

That's a multiple of eight, so halve again: one hundred twenty. Eight divides that too, so halve once more: thirty.

Thirty leaves six. Even squares leave zero or four, so how can four squares make a six?

Only like this: one, one, four, and zero.

Of the squares below thirty, only sixteen leaves zero, and only four leaves four. One and nine make the other ten.

So the small numbers are one, two, three and four. They add up to ten.

We halved three times, so double three times: twenty, forty, eighty. The answer is D!

Ten, twenty and forty come from doubling back too few times. One hundred sixty doubles once too often.

Test it! The numbers are eight, sixteen, twenty-four and thirty-two. Add their squares, and you do get one thousand nine hundred twenty.

## Common traps

Three traps. Trap one: trusting a survivor. When you divide by six, every prime above three leaves one or five.

Thirty-five leaves five too. But it's five times seven!

Trap two: forgetting the small primes. In example one, the filter only covered primes above three. And three was the answer!

Trap three: keeping a weak divisor. If nothing gets crossed out, switch to another one.

Also, learn when NOT to filter. What's the remainder when two to the one hundredth is divided by seven?

There are no cases to cross out. You want the remainder itself, so use modular arithmetic.

## Pro tips

Three quick tips. Know your divisors. For squares, try three, four or eight. For cubes, seven or nine.

For digits, nine. For primes above three, six.

Tip two: stack your filters. One thousand one hundred seventy-six got past four, but its digit sum is fifteen.

So it's a multiple of three, but not of nine. No square can do that!

Tip three: watch for equal steps. In p, p plus two, and p plus four, one is always a multiple of three.

## Last video's challenge

Before we wrap up: last video's challenge!

Let c be the largest. The sum is at most three c, so the product is at most six c. So a times b is at most six.

The product is also more than two c, so a times b is at least three. Test each pair: c is twice a plus b, over a b minus two.

Three sets work: one, three, eight; one, four, five; and two, two, four. The other pairs repeat one or fail. The answer is B!

## Your challenge

Now here's your challenge!

Five prime numbers. Each one is twelve more than the one before. What do all five add up to?

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up. The signals: squares, cubes, primes or digits, and too many cases to test.

The steps: pick a divisor with few remainders, cross out what doesn't fit, and test the survivors.

A filter can say no. Only a test can say yes! Happy hunting, and see you soon!
