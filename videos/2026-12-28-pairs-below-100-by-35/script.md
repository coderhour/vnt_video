# a² + ab + b² divisible by 35, a < b

## The question

Almost five thousand pairs of numbers face one divisibility test.

How many pairs pass? Guess now!

Here's today's AMC 10-style question. Integers a and b, one to one hundred, a less than b.

For how many pairs is a squared plus a times b plus b squared divisible by thirty-five?

Choice A: twenty-eight. B: fifty-four. C: fifty-five. D: one hundred ten. E: one hundred ninety.

Hi, I'm Vantee.

Since a is less than b, one and two make one pair, not two. And equal numbers are out.

One hundred times ninety-nine, over two: four thousand nine hundred fifty pairs to test.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: remainder tables

Thirty-five is five times seven. Let's handle the five first, then the seven.

Adding five to a or b changes our sum by a multiple of five. So only remainders by five matter.

So let's fill a five by five table with the remainder of our sum in every case.

For example, a is one and b is two gives one plus two plus four: seven. That's remainder two.

Now look for zeros. There's only one, in the corner, where a and b both have remainder zero!

So the five forces BOTH numbers to be multiples of five. That's a huge cut.

So write a as five x and b as five y. Now x and y go from one to twenty, x less than y.

The sum is twenty-five times x squared plus x y plus y squared. The inner part needs a seven.

Adding seven to x or y changes it by a multiple of seven. So only remainders by seven matter.

Let's fill a seven by seven table of remainders. Green means a remainder of zero.

Row zero has just one green cell. With x at zero, the sum is y squared, so y must be zero too.

Every other row has exactly two green cells: y equals two x, or y equals four x.

Try y equals two x: x squared plus two x squared plus four x squared is seven x squared!

And y equal to four x gives twenty-one x squared. Both are multiples of seven.

Now count. From one to twenty, each remainder from one to six shows up three times.

But remainder zero shows up only twice: seven and fourteen.

Outside the corner, six rows have two green cells each. Each holds three times three pairs.

Twelve cells times nine is one hundred eight. But that counts every pair in both orders.

In those cells, x and y are never equal. We want x less than y, so take half: fifty-four.

The corner cell adds one more pair: seven and fourteen.

Fifty-four plus one is fifty-five. The answer is C!

## Solution 2: match the cubes

Here's a slicker way. Multiply our sum by a minus b. The middle terms cancel!

We get a cubed minus b cubed. If five divides our sum, the cubes match in remainder by five.

Cube zero, one, two, three, four. Remainders: zero, one, three, two, four. All different!

So a and b must have the same remainder. Then our sum acts like three a squared.

Five must divide three a squared, so it divides a, and b as well. Back to five x and five y.

Now the seven. The cubes of one, two and four all leave remainder one. That's one family.

The cubes of three, five and six all leave remainder six. That's the second family.

Take different remainders from one family. Seven divides the cubes' gap, but not x minus y.

Seven is prime, so it must divide our inner sum. Those pairs work!

Cubes from different families don't match, and zero's cube matches neither. Those pairs fail.

If x and y have the same remainder, we get three x squared. So both are multiples of seven.

Each family has three pairs of remainders, with three times three choices each: twenty-seven.

Twenty-seven, plus twenty-seven, plus the pair seven and fourteen: fifty-five again!

When would you pick this way? When you see a squared plus a b plus b squared, think cubes.

## Common traps

Choice A, twenty-eight, is what you'd get with only one of the families: twenty-seven plus one.

Choice B, fifty-four, forgets the corner pair: a is thirty-five and b is seventy.

Choice D, one hundred ten, counts every pair in both orders. But a must be less than b.

Choice E, one hundred ninety, uses only the five: it counts all pairs of multiples of five.

## Your turn: a variant

Your turn! Now a and b go from one to twenty-eight, still with a less than b.

How many pairs make the same sum divisible by fourteen?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Fourteen is two times seven. If a or b is odd, our sum is odd. So both numbers are even.

So a is two x and b is two y, up to fourteen. Now each remainder by seven shows up twice.

Each family has three pairs of remainders, with two times two choices each: twelve.

Twelve plus twelve, plus the pair seven and fourteen: twenty-five pairs!

## Recap

So out of four thousand nine hundred fifty pairs, exactly fifty-five pass the test.

Big divisor? Check one prime at a time. Here, five forces both numbers to be its multiples.

Keep that pencil moving!
