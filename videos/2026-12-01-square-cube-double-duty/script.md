# Square and Cube Under 10,000 | AMC 8-Style Level 5

## The question

Basil's n faces two tests: square and cube. How many pass under ten thousand?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: twelve times n must be a perfect square, and eighteen times n a perfect cube.

How many positive integers n less than ten thousand work? One, two, three, four, or five?

Thirty-six is a perfect square: six times six.

Twenty-seven is a perfect cube: three times three times three. The same n must pass both tests.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: list the cubes

Welcome back! Let's start with the cube test. Eighteen times n is some whole number, cubed.

Eighteen is two times three times three, so that cube is a multiple of two, and of three.

If a prime like two or three divides a cube, it divides the number being cubed.

So that number is a multiple of six. Call it six k. Six k, cubed, is two hundred sixteen times k cubed.

Divide by eighteen: n is twelve times k cubed, and it must stay under ten thousand.

Twelve times nine cubed is eight thousand seven hundred forty-eight. Twelve times ten cubed is twelve thousand, too big.

So k runs from one to nine: only nine candidates to test.

Now the square test. Twelve n is twelve times twelve k cubed: one hundred forty-four times k cubed.

One hundred forty-four is already a square, twelve times twelve. So k cubed must be a square too.

Notice that k cubed is k squared times k, and k squared is already a square.

So k cubed is a square exactly when k is.

From one to nine, the squares are one, four and nine. So n is twelve, seven hundred sixty-eight, or eight thousand seven hundred forty-eight.

Let's check twelve. Twelve times twelve is one hundred forty-four, twelve squared. Eighteen times twelve is two hundred sixteen, six cubed.

So how many values of n work?

Three!

## Solution 2: count the twos and threes

Here's a second way: count prime factors. Twelve is two squared times three. Eighteen is two times three squared.

Let x count the twos inside n. Twelve n then has x plus two twos: even, for the square. So x is even.

Eighteen n has x plus one twos: a multiple of three, for the cube. So x is two, eight, fourteen, and so on.

Same for the threes, with y of them: y plus one is even, and y plus two is a multiple of three.

So the threes number one, seven, or thirteen.

Any other prime needs an even count that's a multiple of three: a multiple of six.

So n is two squared times three, that's twelve, times a sixth power: twelve times t to the sixth.

One, sixty-four and seven hundred twenty-nine are the sixth powers that fit. Four to the sixth is too big.

When would you pick this one? For a huge limit: sixth powers grow fast, so lists stay short.

## Common traps

Choice A, one, is what you'd get if you found the smallest n, twelve, and stopped there.

Choice B, two, stops at seven hundred sixty-eight and misses eight thousand seven hundred forty-eight.

Seven hundred twenty-nine looks big, but twelve times it is still under ten thousand.

Choice D, four, also counts four to the sixth. Twelve times four thousand ninety-six is forty-nine thousand one hundred fifty-two.

That's way over ten thousand, so it's out.

Choice E, five, is just too many.

A fifth value needs t equals five: twelve times five to the sixth is over one hundred eighty thousand.

## Your turn: three n and two n

Your turn! Now three times n must be a perfect square, and two times n a perfect cube.

How many positive integers n less than ten thousand work?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Three n and two n: the answer

Cube first. Two n is a cube with a factor of two, so it's two p, cubed: eight p cubed. So n is four p cubed.

Four times p cubed under ten thousand means p cubed under two thousand five hundred. So p goes up to thirteen.

Square test: three n is twelve p cubed. That's four times three p cubed.

Four is a square, so three p cubed must be a square too.

Three p cubed is three p times p squared. So three p is a square.

Then p is three times a square: three, twelve, twenty-seven… and twenty-seven is past thirteen.

So n is four times three cubed, one hundred eight, or four times twelve cubed, six thousand nine hundred twelve. How many is that?

Two!

## Recap

The big idea: write n as a fixed part times a power, then count the powers under the limit.

A square that is also a cube is a sixth power. Pass one test first, then check the other.

Next time a square and a cube team up, think sixth powers. Have fun exploring!
