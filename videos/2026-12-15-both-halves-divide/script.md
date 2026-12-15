# Both Halves Must Divide It: How Many? | AMC 10 Number Theory

## The question

Twelve thirty-six or twelve forty-eight? Only one passes today's test.

Guess which one, right now!

Hi, I'm Vantee.

Here's the test. Cut a four-digit number into its first two digits and its last two digits.

The number must divide evenly by both halves.

If the back half starts with zero, like one thousand two hundred five, that half is just five.

The back half can't be zero. How many four-digit numbers pass the test?

So the front, the first two digits, and the back, the last two digits, must both divide the number.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Split the number

Let's test our guesses. One thousand two hundred forty-eight divided by twelve is one hundred four.

Divided by forty-eight, it's twenty-six. Both divide evenly, so one thousand two hundred forty-eight passes!

One thousand two hundred thirty-six divided by twelve is one hundred three. Good so far.

But divided by thirty-six, it's thirty-four, remainder twelve. It fails!

Why does forty-eight work, but thirty-six doesn't? Let's find out.

Use place value: the number is the front times one hundred, plus the back.

The front always divides one hundred copies of itself.

So the front divides the whole number exactly when it also divides the back.

That means the back is a whole number of fronts. Call it k fronts.

Here forty-eight is four twelves, so k is four. But thirty-six is three twelves, so k is three.

Now the back must divide the number too.

The number is the front one hundred times, plus the front k times.

The back is k fronts, so it divides the k fronts part for free.

So it must divide the front times one hundred.

k copies of the front fit evenly into one hundred copies exactly when k divides one hundred.

Four divides one hundred, and three doesn't. That's why only one guess passed!

One hundred divides by one, two, four, five, ten, twenty, twenty-five, fifty, and one hundred.

The front is at least ten, so k of ten or more makes the back one hundred or more. Too big!

So k can only be one, two, four, or five.

k equals one: the back copies the front, like thirty-seven thirty-seven.

Fronts ten to ninety-nine all work, so that's ninety numbers.

k equals two: the back is double the front, so the front is at most forty-nine. Forty numbers.

k equals four: the front is at most twenty-four. That's fifteen numbers.

k equals five: the front is at most nineteen. That's ten numbers.

Ninety plus forty plus fifteen plus ten is one hundred fifty-five. That's choice D!

## Solution 2: Build by multiplying

Build it by multiplying: front times 100, plus front times k, is front times 100 plus k.

Twelve times one hundred four is one thousand two hundred forty-eight.

Divide by the back, k fronts, and the fronts cancel. You get one hundred plus k, over k.

That's one hundred over k, plus one. So k must divide one hundred, the same rule!

Any number with k equals four, divided by its back, gives twenty-six. Try 2,496!

Now count front by front. Fronts ten to nineteen take all four k values: ten times four is forty.

The fronts twenty to twenty-four take k equals one, two, and four: five times three is fifteen.

Fronts twenty-five to forty-nine take one and two: twenty-five times two is fifty.

The fronts fifty to ninety-nine take only copies: fifty more.

Forty plus fifteen plus fifty plus fifty is one hundred fifty-five again!

When would you pick this one? When you want a one-step test: is one hundred over k whole?

## Common traps

Choice A, ninety, counts only the copies, like thirty-seven thirty-seven.

Choice B, one hundred thirty, stops after the doubles.

Choice C, one hundred forty-five, forgets k equals five, like one thousand nine hundred ninety-five.

Choice E, one hundred seventy-nine, also lets k be three. That adds twenty-four numbers.

But three doesn't divide one hundred. Remember, twelve thirty-six failed!

## Your turn: a variant

Your turn! Now cut a three-digit number into its first digit and its last two digits.

Both parts must divide it, and the last two digits can't be zero. How many numbers pass?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Same trick: the back is k fronts, and k divides one hundred.

But now the front is one digit, so bigger k values fit!

k equals one, two, four, five, or ten: all nine fronts work. Five times nine is forty-five.

k equals twenty allows fronts up to four. Twenty-five allows up to three. Fifty allows only one.

Forty-five plus four plus three plus one is fifty-three!

## Recap

Remember: what divides the whole and one part of a sum also divides the other part.

You've got this!
