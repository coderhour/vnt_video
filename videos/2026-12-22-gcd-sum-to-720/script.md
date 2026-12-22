# Sum of gcd(k, 720) Without Listing | AMC 10-Style Level 5

## The question

Add up the G C D of seven hundred twenty with every number up to it.

Over ten thousand, or under?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: the G C D of one and seven hundred twenty, plus the G C D of two and seven hundred twenty,

and so on, up to the G C D of seven hundred twenty with itself. What's the total?

Choice A: three thousand seven hundred eighty. Choice B: nine thousand seventy-two.

Choice C: twelve thousand ninety-six. Choice D: twenty-one thousand six hundred.

Choice E: forty-three thousand two hundred.

The G C D is the biggest number that divides both. The G C D of twenty-one and seven hundred twenty is three.

Here's a helpful start: seven hundred twenty is sixteen, times nine, times five.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into 16, 9 and 5

Welcome back! Sixteen holds all the twos of seven hundred twenty, nine its threes, five its five.

So a G C D with seven hundred twenty splits into three parts: the twos, the threes and the fives.

Look at sixty. Its G C D with sixteen is four, with nine is three, and with five is five.

Four times three times five is sixty. And the G C D of sixty and seven hundred twenty is sixty!

Also, the G C D with sixteen repeats every sixteen numbers: seventeen acts like one. Same for nine and five.

Let's see why that helps, on a small case: twelve, which is four times three.

Put each number from one to twelve in a grid. Its row is its remainder when you divide by four.

Its column is its remainder when you divide by three. Every box gets exactly one number!

Two numbers in one box would differ by a multiple of four and of three, so of twelve. Too big here!

The rows give G C Ds with four: one, two, one, four. They add to eight.

The columns give G C Ds with three: one, one, three. They add to five.

Each box is its row part times its column part, and each row part meets each column part once.

So the grid adds to eight times five: forty. Adding all twelve by hand also gives forty!

Same idea for seven hundred twenty: a box that's sixteen by nine by five, one number per spot.

So the total is three small sums multiplied: the sixteen sum, the nine sum and the five sum.

The sixteen sum adds the G C D with sixteen, for every number from one to sixteen.

The eight odd numbers give one each: eight. Two, six, ten and fourteen give two each: eight.

Four and twelve give four each: eight again. Then the number eight gives eight, and sixteen gives sixteen. Total: forty-eight.

Now the sum for nine: six of the numbers from one to nine share nothing with nine. That's six ones.

Three and six give three each, and nine gives nine. Six plus six plus nine is twenty-one.

Now the sum for five: one, two, three and four give one each, and five gives five. That's nine.

Forty-eight times twenty-one is one thousand eight. Times nine is nine thousand seventy-two!

That's choice B. It's under ten thousand, so if you guessed under, nice work!

## Solution 2: count in layers

Now a faster way to get those small sums. Think of each G C D as a stack of layers.

Every number from one to sixteen gets a bottom layer of one. That's sixteen.

Numbers divisible by two climb from one to two: eight numbers each add one more.

Divisible by four, they climb from two to four: four numbers each add two more.

Then eight and sixteen each add four more, and sixteen alone adds eight more.

Each layer above the bottom adds eight! Sixteen plus four layers of eight is forty-eight.

For nine: a bottom layer of nine. Then three, six and nine each add two more: six.

Then nine alone adds six more. Nine plus six plus six is twenty-one again.

When would you pick layers? For a big power like two to the tenth, where listing takes forever.

## Common traps

Here's a quick check. The nine sum is twenty-one, so the total must be a multiple of seven.

Choice D, twenty-one thousand six hundred, is seven hundred twenty times thirty, the number of its divisors.

It has no factor of seven.

Choice E, forty-three thousand two hundred, is double that. No factor of seven either.

Choice A, three thousand seven hundred eighty, is what you get if you use eight instead of sixteen.

The sum for eight is twenty, and twenty times twenty-one times nine is three thousand seven hundred eighty.

But seven hundred twenty has four twos, not three. Its twos part is sixteen, not eight.

Choice C, twelve thousand ninety-six, passes the seven test: sixty-four times twenty-one times nine.

It's what you'd get if the sum for sixteen were four full layers of sixteen: sixty-four.

But only the bottom layer is full. Sixteen plus four layers of eight is forty-eight, not sixty-four.

## Your turn: two hundred

Your turn! Add the G C D of every number from one to two hundred, with two hundred.

Hint: two hundred is eight times twenty-five.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Two hundred: the answer

The sum for eight: a bottom layer of eight, then layers of four, four and four. That's twenty.

The twenty-five sum: a bottom layer of twenty-five. Five numbers add four more each: twenty.

Then twenty-five alone adds twenty more. Twenty-five plus twenty plus twenty is sixty-five.

Twenty times sixty-five is one thousand three hundred!

## Recap

Here's the big idea.

Split the number into prime powers, find one small G C D sum for each, and multiply.

You have got this!
