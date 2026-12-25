# How Many Squares Hide in 1!·2!···9!? | AMC 10 Number Theory

## The question

Zoe builds nine rows of number blocks. Each row goes one number higher.

She multiplies all the blocks. That's one factorial times two factorial, all the way up to nine factorial.

How many positive perfect squares divide that product?

Choice A: three hundred thirty-six. Choice B: five hundred four. Choice C: six hundred seventy-two.

Choice D: seven hundred twenty. Choice E: one thousand three hundred forty-four.

Hi, I'm Vantee.

Four factorial is one times two times three times four. So each row of blocks is its own factorial.

The product has twenty-two digits. We won't test squares one by one. We need a plan!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count down the columns

What makes a perfect square? Let's look at thirty-six. It's two twos and two threes.

Deal them into two equal groups: six and six. Each prime splits evenly.

So a perfect square uses an even number of each prime. Zero is even, too.

Here's the plan. Count each prime in the product, then count the even choices.

Counting primes row by row is slow. Let's look down the columns instead.

Block one is in all nine rows. Block two is in eight rows, because the first row stops at one.

Each column is one block shorter. Block nine shows up just once, in the last row.

First, let's hunt for twos. They hide in blocks two, four, six and eight.

Block two appears eight times. That gives eight twos.

Block four appears six times, and four is two times two. Six times two is twelve more.

Block six appears four times, and six is two times three. That's four more.

Block eight appears twice, and eight holds three twos. That's six more.

Eight plus twelve plus four plus six. That makes thirty twos in all!

Now let's hunt for threes. Block three appears seven times. Block six gives four more.

Block nine appears once, but nine is three times three. That's two more, so thirteen threes.

Only block five holds a five, and it appears five times. Only block seven holds a seven: three times.

Now we build a square. How many twos can it use? Zero, two, four, all the way up to thirty.

That's zero pairs up to fifteen pairs, so we have sixteen choices.

With thirteen threes, we can use zero, two, four, up to twelve. That's seven choices.

With five fives, we can use zero, two or four. With three sevens, zero or two.

Any choice goes with any other, so we multiply. Sixteen times seven is one hundred twelve.

Three times two is six. And one hundred twelve times six is six hundred seventy-two! Choice C.

## Solution 2: pair up the rows

Here's a clever way: pair up the rows. Row nine is just row eight with an extra block, nine.

So together, those two rows make eight factorial squared, times nine.

Rows six and seven leave an extra seven. Rows four and five leave an extra five.

Rows two and three leave an extra three. And row one is just one.

The extra nine is three squared, so it joins the big square. That leaves one seven, one five and one three.

Each leftover prime is alone, with no partner. So no square can ever use the leftovers.

That means our squares must divide the big square. So their square roots must divide the big root.

Count the twos in eight, six, four and two factorial: seven, four, three and one. That's fifteen.

In the same way, we count six threes, two fives and one seven.

A square root can use ANY number of each, even or odd. So we get sixteen, seven, three and two choices.

The product is six hundred seventy-two again! Use this way when neighbors in a product are almost twins.

## Common traps

Choice A, three hundred thirty-six, is what you'd get if you left out the sevens.

But a square can use zero sevens or two sevens. That doubles the count.

Choice E, one thousand three hundred forty-four, lets a square use zero, one, two or three sevens.

But one seven or three sevens can't split into two equal groups.

Choice B, five hundred four, is what you would get if you forgot all eight copies of block two.

Then you'd have only twenty-two twos, and just twelve choices for them.

Choice D, seven hundred twenty, isn't a multiple of seven. But the threes give seven choices, so it can't be right.

## Your turn: seven rows

Your turn! Zoe builds a smaller staircase, with only seven rows, and multiplies all the blocks.

How many positive perfect squares divide her new product?

Pause here, and count down the columns!

*(Pause and try it: 5 s countdown)*

This time, block two appears six times, block four appears four times, and block six appears twice.

Six plus eight plus two is sixteen twos. Zero, two, four, up to sixteen: nine choices.

Block three gives five threes, and block six gives two. Seven threes make four choices.

Three fives make two choices. There's only one seven, so we can't use it. That's one choice.

Nine times four times two times one is seventy-two. Great job if you got it!

## Recap

When factorials stack up, count each prime down the columns.

A perfect square uses an even number of each prime. So count the even choices, and multiply.

Happy solving!
