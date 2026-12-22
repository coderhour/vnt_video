# 100 Lamps, a Locker Puzzle Twist | AMC 10 Number Theory

## The question

One hundred lamps, all off. A helper starts flipping.

How many lamps end up glowing?

Here's the AMC 10-style question. The lamps are numbered one to one hundred.

There's one round for each perfect square: one, four, nine, up to one hundred.

In each round, the helper flips every lamp whose number is a multiple of that square.

Off becomes on, and on becomes off. How many lamps are on at the end?

Choice A: ten. Choice B: sixty-one. Choice C: sixty-six.

Choice D: sixty-seven. Choice E: sixty-eight.

Hi, I'm Vantee.

A lamp ends up on when it's flipped an odd number of times.

Lamp n gets one flip for every perfect square that divides n.

So we want the lamps with an odd number of square divisors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the square part

Let's test lamp twelve. The squares one and four divide it.

That's two flips, so lamp twelve ends up off.

The trick: split each number into its biggest square factor, the square part, times the rest.

Twelve is four times three. Forty-eight is sixteen times three.

The rest has no square factor except one, so it adds no new square divisors.

So a lamp's flips are just the squares that divide its square part.

There are ten possible square parts: one, four, nine, and so on up to one hundred.

Count the squares inside each. Four, nine, twenty-five and forty-nine hold two each.

Sixteen holds one, four and sixteen. Eighty-one holds one, nine and eighty-one. Three each.

Thirty-six, sixty-four and one hundred hold four each. One holds just itself.

So a lamp stays on only when its square part is one, sixteen or eighty-one.

For square part sixteen, take sixteen times one, two, three, five or six. That's five lamps.

Sixteen times four is sixty-four, but its square part is sixty-four itself. So it's out.

Square part eighty-one: just lamp eighty-one.

Square part one means no square bigger than one divides the number.

Let's count the numbers that DO have such a square, then take them away.

Only four, nine, twenty-five and forty-nine matter. Bigger squares are multiples of these.

Multiples of four: twenty-five. Of nine: eleven. Of twenty-five: four. Of forty-nine: two.

Thirty-six, seventy-two and one hundred got counted twice. Each is a multiple of two of these.

Twenty-five plus eleven plus four plus two, minus three, is thirty-nine.

One hundred minus thirty-nine leaves sixty-one lamps.

Sixty-one plus five plus one is sixty-seven. The answer is D!

## Solution 2: pair up the squares

Here's a slicker way to see the rule: pair up the squares.

Lamp seventy-two has square part thirty-six. Its squares are one, four, nine and thirty-six.

Pair them so each pair multiplies to thirty-six: one with thirty-six, four with nine.

Every square has a partner, so the count is even. Lamp seventy-two is off.

Now lamp forty-eight. Its squares are one, four and sixteen. One pairs with sixteen.

Four would pair with itself, since four times four is sixteen. So the count is odd!

A square is left alone only when the square part is a perfect square times itself.

That's one times one, four times four, and nine times nine. The same rule!

Choose this way when there are lots of lamps, and a table would get long.

## Common traps

Choice A, ten, is the famous locker puzzle answer: the perfect squares.

That's when every number flips its multiples. Here only squares do the flipping.

Lamp two gets just one flip, from the square one. It's on, but two isn't a square.

Choice B, sixty-one, counts only square part one. It forgets sixteen and eighty-one.

Choice C, sixty-six, is what you'd get by leaving out lamp eighty-one.

Choice E, sixty-eight, is what you'd get by counting lamp sixty-four too.

But one, four, sixteen and sixty-four all divide sixty-four. Four flips leave it off.

## Your turn

Your turn! Just fifty lamps now, so the rounds go up to forty-nine. How many end up on?

Pause the video and try it. Start with the square parts!

*(Pause and try it: 5 s countdown)*

Lamps with square part sixteen are sixteen, thirty-two and forty-eight. Eighty-one is too big.

Multiples of four: twelve. Of nine: five. Of twenty-five: two. Of forty-nine: one.

Only thirty-six got counted twice. Twelve plus five plus two plus one, minus one, is nineteen.

Fifty minus nineteen is thirty-one. Thirty-one plus three is thirty-four lamps.

## Recap

A lamp's flips are the squares that divide its square part.

The count is odd only when that square part is a perfect square times itself.

Keep that pencil moving!
