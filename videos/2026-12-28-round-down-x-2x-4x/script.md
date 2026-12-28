# Can You Hit Every Number up to 70? | AMC 10 Floor Function

## The question

Round down a number, its double, and four times it. Then add.

You can NEVER get one hundred. So which numbers CAN you get?

Hi, I'm Vantee.

How many whole numbers n, from one to seventy, can be written in this form?

n equals floor of x, plus floor of two x, plus floor of four x, for some real number x.

Is it thirty-five, forty, fifty, fifty-six, or seventy?

First, what does floor mean? The floor of a number rounds it DOWN to a whole number.

For example, the floor of seven over two is three. The floor of five is just five.

So pick any x. Round down x, two x and four x, and add. Which totals can we make?

One quick note. A negative x gives a negative total, so we only need x of zero or more.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the staircase

Welcome back! Let's draw a staircase graph, for x between zero and one.

Floor of x stays at zero the whole way. Floor of two x steps up to one at one over two.

Floor of four x steps up at one over four, one over two, and three over four.

Now stack them up. At one over four, the total goes from zero to one.

At one over two, TWO floors step up together. The total goes from one straight to three!

So two gets skipped. At three over four, the total steps up to four.

Now watch x reach one. All three floors step up at the same moment!

Floor of x becomes one, two x becomes two, four x becomes four. The total is seven.

So the total leaps from four straight to seven. Five and six get skipped!

Add one to x, and the floors go up by one, two and four. That's seven more.

So the pattern repeats every seven: seven, eight, ten, eleven, then a leap to fourteen.

Divide by seven. We can make remainders zero, one, three and four. Never two, five or six.

## Solution 1: rows of seven

Write the numbers in rows of seven. Seventy is seven times ten, so we get ten full rows.

In each row, four numbers work: the ones with remainders one, three, four and zero.

The other three, with remainders two, five and six, are always skipped.

Ten rows, times four in each row, is forty! Choice B.

## Solution 2: count the steps

Here's another way. Forget the rows, and count the steps of the staircase.

Floor of four x steps up every time x grows by one over four.

The other two floors only step up at some of those same moments.

So every quarter step lands on one new, bigger total. Nothing changes in between.

When x is ten, the total is ten plus twenty plus forty. That's seventy, our last number!

From zero to ten, there are ten times four quarter steps. That's forty new totals.

The first new total is one, and the last is seventy. So the answer is forty again!

When would you pick this one? When one floor steps up at every jump, like floor of four x.

## Common traps

Now, let's look at the wrong answers. Each one is a trap.

Choice A, thirty-five, is what you'd get if you guessed that every second number is skipped.

Choice C, fifty, is what you'd get if you missed the double step and kept remainder two.

Choice D, fifty-six, is what you'd get if you missed the leap at one and used rows of five.

Fourteen rows of five, with four that work in each, would make fifty-six.

Choice E, seventy, is what you'd get if you thought nothing is ever skipped.

So here's a great habit. Look for places where two or more floors step up together.

## Your turn: a variant

Ready for a challenge? Same idea, with a small twist.

This time, add floor of x, plus floor of THREE x, plus floor of SIX x.

How many whole numbers from one to seventy-five can you make?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Draw the staircase from zero to one. At one over six, the total steps up to one.

At one over three, two floors step up at once. The total jumps from one to three.

At one over two, the total is four. At two over three, it jumps again, to six.

At five over six, the total is seven. Then at one, it leaps to ten.

So it repeats every ten. Last digits zero, one, three, four, six and seven work.

Seventy is seven rows of ten, with six that work in each row. That's forty-two.

After seventy, only seventy-one, seventy-three and seventy-four work. That's three more.

Forty-two plus three is forty-five. That's the answer!

## Recap

The big idea: find where the floors jump. A jump bigger than one skips numbers.

Here, the pattern repeats every seven, and remainders two, five and six are always skipped.

Now go try the variant again without me!
