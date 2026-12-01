# Exactly Two 3s in (3n)!/(n!)³? | AMC 10 Factorials

## The question

Guess first! Which has more threes: thirty factorial, or ten factorial cubed?

Hi, I'm Vantee.

Here's the question. n factorial means one times two times three, all the way up to n.

Take the factorial of three n, and divide it by n factorial cubed.

For how many n, from one to one hundred, is nine the largest power of three that divides it?

The choices: four, nine, twelve, thirteen, or fourteen.

Nine is three times three. So the number must have exactly two factors of three.

Not one, and not three or more: twenty-seven must NOT divide it.

Our job: count the whole numbers from one to one hundred that leave exactly two threes.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the threes

Welcome back! Let's count the threes, just like counting zeros at the end of a factorial.

In n factorial, every multiple of three gives one three. That's n over three, rounded down.

Every multiple of nine gives one more. Then twenty-seven, then eighty-one.

Call the total F. It's the number of threes in n factorial.

Now the factorial of three n. Only the multiples of three carry threes: three times one, up to three times n.

Take one three out of each. That's n threes, and one times two up to n is left.

That's n factorial again, with F more threes. So the top has n plus F threes.

The bottom is n factorial, three times over. So the bottom's count of threes is three F.

Subtract: n plus F, minus three F, leaves n minus two F. That's how many threes are left.

Back to our guess, where n is ten. F is three plus one, so thirty factorial has fourteen threes.

Ten factorial cubed has twelve. The top wins by two, so n equals ten counts!

Checking a hundred numbers like this is slow. So let's regroup n minus two F.

Minus two copies of n over three is the same as minus three copies, plus one copy back.

Now pair them up. n, minus three copies of n over three, is the remainder of n divided by three.

For n equals ten, that's ten minus three times three, which is one.

The next pair does the same to n over three. Every pair is a remainder!

So keep dividing by three, and add up the remainders. That sum counts the threes.

Try n equals one hundred. One hundred divided by three is thirty-three, remainder one.

Thirty-three gives eleven, remainder zero. Eleven gives three, remainder two.

Three gives one, remainder zero. One gives zero, remainder one.

One plus zero plus two plus zero plus one is four. So for n equals one hundred, we are left with four threes.

We need remainders that add to exactly two. Each one is zero, one or two.

So either one remainder is two, or two remainders are one. The rest are zero.

The remainders build n back up: they count ones, then threes, then nines, and so on.

One remainder of two gives two times a power of three: two, six, eighteen, fifty-four.

The next one, a hundred sixty-two, is too big. That's four numbers.

Two remainders of one give two different powers of three, added together.

Five powers, pick two: five times four, over two, is ten pairs.

But eighty-one plus twenty-seven is one hundred eight. Too big! That leaves nine.

Four plus nine is thirteen! Choice D.

## Solution 2: pay with coins

Here's a faster way. Pay n with coins worth one, three, nine, twenty-seven and eighty-one.

Use the biggest coins first. Then you never need three of the same coin.

One hundred is eighty-one, plus nine, plus nine, plus one. That's four coins.

A nine coin adds three to n over three, and one to n over nine. That's four threes.

Four is half of eight, and eight is nine minus one. Every coin adds half of one less than its value.

So F is n minus the number of coins, divided by two. And n minus two F is just the number of coins!

Two threes means two coins. Two of the same gives four. Two different: ten pairs, minus one hundred eight. Thirteen again!

When would you pick this one? When a prime meets a factorial, pay n in coins of that prime.

## Common traps

Choice A, four, is what you'd get if you only counted two of the same coin.

Choice B, nine, is what you'd get if you only counted two different coins.

Choice C, twelve, is what you'd get if you missed n equals two. But two one-coins make two!

Choice E, fourteen, is what you'd get if you kept one hundred eight, which is over one hundred.

## Your turn: a variant

Your turn! Same idea, new prime. Take the factorial of two n, over n factorial squared.

For how many n, from one to one hundred, is four the largest power of two that divides it?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Now F counts the twos in n factorial. The top has n plus F, the bottom two F. So n minus F are left.

Now the coins are one, two, four, eight, sixteen, thirty-two and sixty-four. At most one of each!

Four is two times two, so we need exactly two different coins.

Seven coins, pick two: seven times six, over two. Even sixty-four plus thirty-two fits, so twenty-one!

## Recap

Big idea: keep dividing n by three, and add the remainders. That sum is the number of threes left.

Now go try the variant again without me!
