# Fibonacci: Divisible by 3 but Not 9?

## The question

The thousandth Fibonacci number has two hundred nine digits.

But remainders smaller than nine can tell us if nine divides it!

Hi, I'm Vantee.

The Fibonacci numbers start with one and one. Each next number adds the two before it.

How many of the first one thousand can be divided by three, but not by nine?

Take the number three. It's a multiple of three but not of nine, so it counts.

One hundred forty-four is nine times sixteen. That's a multiple of nine, so it's out.

We're counting places in the list, from place one to place one thousand.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: remainder loops

Welcome back! These numbers get huge, so let's keep only the remainders.

A number is a multiple of three exactly when it leaves remainder zero.

Remainders follow the same rule: add the last two. If you reach three or more, take away three.

That's safe, because taking away threes never changes what's left over.

Start with one and one. One plus one is two.

One plus two is three. Take away three, and it's zero. So the number in place four is a multiple of three!

Keep adding: two, two, one, zero. Then one and one again!

Each step needs only the last two remainders. So when one, one comes back, everything repeats.

Each loop has zeros at places four and eight. So every fourth number is a multiple of three.

Now the nines. It's the same game, but this time we take away nine.

One, one, two, three, five, eight. Then five plus eight is thirteen, which leaves four.

Next come three, seven, one, eight, and zero! The number in place twelve is the first multiple of nine.

Is it every twelfth place? Let's keep going to be sure.

Eight, eight, seven, six, four, one. Then five, six, two, eight, one, zero.

Now one and one are back! The loop has twenty-four places, with zeros at twelve and twenty-four.

So every twelfth number is a multiple of nine.

One thousand divided by four is two hundred fifty. That's how many multiples of three we have.

One thousand divided by twelve is eighty-three, with four left over. So we have eighty-three multiples of nine.

Every multiple of nine is also a multiple of three. So all eighty-three are inside the two hundred fifty.

Take them out. Two hundred fifty minus eighty-three is one hundred sixty-seven. That's choice D!

## Solution 2: blocks of twelve

Here's a way that needs only twelve remainders. Go back to the first zero, at place twelve.

The next two are eight and eight. That's eight times our starting pair, one and one.

The rule only adds. So the second block is eight times the first, with nines taken away.

Eight and nine share no factor above one. So times eight never makes or breaks a multiple of three or nine.

The next block is eight times this one, and so on. So every block of twelve has the same pattern.

In each block, the multiples of three are at places four, eight, and twelve.

In block one, the remainders by nine are three, three, and zero. The first two count, the last one doesn't.

The same goes for every block, so that's two each. Eighty-three full blocks give one hundred sixty-six.

Those blocks end at place nine hundred ninety-six. So four places are left.

Place one thousand is the fourth place in its block, so it counts!

That's our giant from the start. Three divides it, and nine doesn't.

One hundred sixty-six plus one is one hundred sixty-seven. It matches!

Pick this way when a pattern comes in blocks. Just remember to check the leftovers.

## Common traps

Choice E: two hundred fifty. That's every multiple of three, with the multiples of nine still in.

Choice A: eighty-three. That counts the multiples of nine, the very ones we take out.

Choice C: one hundred sixty-six. That's the full blocks, but it leaves out place one thousand.

Choice B: one hundred twenty-five. You'd get it if you took out every eighth place.

But place eight is twenty-one, and nine doesn't divide twenty-one. So place eight stays in.

## Your turn: a variant

Your turn! Now take the first one hundred Fibonacci numbers.

How many are multiples of two, but not multiples of four?

Pause here, write out the remainders, and look for the loops!

*(Pause and try it: 5 s countdown)*

Remainders by two go one, one, zero, then one, one again. So every third number is even.

Remainders by four go one, one, two, three, one, zero. Then one, one again!

So every sixth number is a multiple of four.

Up to place one hundred, that gives thirty-three even numbers, and sixteen multiples of four.

Thirty-three minus sixteen is seventeen. That's the answer!

## Recap

When each number adds the two before it, keep only the remainders and find the loop.

The zeros mark the multiples. Count them, then take out the ones you don't want.

Keep that pencil moving!
