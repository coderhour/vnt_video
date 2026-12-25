# n² − 1 Divisible by 105: How Many n? | AMC 10 Number Theory

## The question

Thirty-four isn't near a multiple of one hundred five.

But square it, take away one, and one hundred five divides it!

For how many integers n, from one to two thousand twenty-four,

is n squared minus one divisible by one hundred five?

Choice A: thirty-nine. Choice B: one hundred fifty-two. Choice C: one hundred fifty-three. Choice D: one hundred fifty-four. Choice E: one hundred sixty.

Hi, I'm Vantee.

So we square n, take away one, and hope for a multiple of one hundred five. Let's call those n winners.

Is n equals one a winner? It gives zero. That's one hundred five times zero, so yes!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One prime at a time

Let's start by factoring. n squared minus one is n minus one, times n plus one.

Those are the two neighbors of n. For thirty-four, they're thirty-three and thirty-five.

Now split one hundred five into primes: three times five times seven. The product needs all three.

A prime can't be split between two numbers. So each prime must divide one neighbor or the other.

Thirty-three brings the three. Thirty-five brings the five and the seven. That's why thirty-four wins!

Take the prime three. It must divide the number just before n, or the number just after n.

So when we divide n by three, the remainder is one or two.

In the same way, dividing by five leaves one or four, and dividing by seven leaves one or six.

Now give every n a three-part code: its remainders by three, by five, and by seven.

Thirty-four has the three-part code: one, then four, then six. Every part passes!

How many codes are there? Three times five times seven, so one hundred five codes.

Now look at the numbers from one to one hundred five. Could two of them share a code?

Then three, five, and seven would all divide their gap. So the gap is at least one hundred five. Too far!

So every code is used exactly once. Two times two times two is eight winning codes, so eight winners.

Adding one hundred five doesn't change the code. So every block of one hundred five has eight winners.

Nineteen full blocks reach one thousand nine hundred ninety-five.

Nineteen times eight is one hundred fifty-two winners so far. But we're not done!

Twenty-nine numbers are left over. Their codes match the numbers one to twenty-nine.

Seven lets the fewest numbers through, so let's list its neighbors first: one, six, eight, thirteen, and so on.

Which of those are also next to a multiple of five? Only one, six, and twenty-nine.

But six is a multiple of three, so its neighbors aren't. One and twenty-nine pass every test.

In our leftover piece, those are one thousand nine hundred ninety-six and two thousand twenty-four. The very last number wins!

One hundred fifty-two plus two is one hundred fifty-four, choice D!

## Solution 2: Meet the eight winners

Here's another way: find the eight winners by sharing the primes between the two neighbors.

One neighbor could take all three primes. Then it's zero or one hundred five, so n is one or one hundred four.

Otherwise, one neighbor takes two primes, and the other takes one. The neighbors are always two apart.

Five and seven together? Thirty-five pairs with thirty-three, and seventy pairs with seventy-two.

So n is the number in the middle: thirty-four, or seventy-one.

For three and seven, use multiples of twenty-one, two away from a multiple of five. We get forty-one and sixty-four.

For three and five, use multiples of fifteen, two away from a multiple of seven. Twenty-nine and seventy-six. That's all eight!

Now go too far, then step back. Twenty blocks would give one hundred sixty winners.

But we stop at number twenty-nine of the last block. The six winners after it don't count.

One hundred sixty minus six is one hundred fifty-four. It matches!

Choose this way when a block gets cut short, because you know exactly where each winner sits.

## Common traps

Choice A, thirty-nine, counts only the numbers right next to a multiple of one hundred five. It misses thirty-four!

Choice B, one hundred fifty-two, counts the nineteen full blocks and forgets the leftovers.

Choice C, one hundred fifty-three, is what you'd get if you missed two thousand twenty-four, the very last number.

Choice E, one hundred sixty, counts twenty full blocks. But the last block is cut short.

## Your turn: a variant

Your turn! For how many integers n, from one to five hundred,

is n squared minus one divisible by seventy-seven?

Pause the video, and don't forget the leftovers!

*(Pause and try it: 5 s countdown)*

Seventy-seven is seven times eleven. Two choices for each prime make four winners in every block of seventy-seven.

Six full blocks make four hundred sixty-two numbers. That's six times four, so twenty-four winners.

Thirty-eight numbers are left, so check one to thirty-eight. One is a winner again.

The others next to a multiple of eleven are ten, twelve, twenty-one, twenty-three, thirty-two, and thirty-four.

Only thirty-four is also next to a multiple of seven. So two more: twenty-four plus two is twenty-six!

## Recap

Split one hundred five into primes. Two choices for each of the three primes make eight winners in every block.

Then count the full blocks, and ALWAYS check the leftovers.

Keep that pencil moving!
