# You Can Make 7 but Never 8. Why? | AMC 10 Floor Function

## The question

Round down a number, its double, its triple, and five times it. Then add.

You can make seven. But you can NEVER make eight!

How many whole numbers n, from one to one hundred, can be written in this form?

n equals floor of x, plus floor of two x, plus floor of three x, plus floor of five x.

Here, x can be any real number. And the choices run from seventy-one to seventy-five.

Hi, I'm Vantee.

First, what does floor mean? The floor of a number rounds it DOWN to a whole number.

For example, the floor of seven over two is three. The floor of five is just five.

So pick any x. Round down x, two x, three x and five x, and add. Which totals can we make?

One quick note. A negative x gives a negative total, so we only need x of zero or more.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the staircase

Welcome back! Let's draw a staircase graph, for x between zero and one.

Floor of x stays at zero the whole way. Floor of two x steps up to one at one over two.

Floor of three x steps up at one over three, and again at two over three.

Floor of five x steps up four times: at one, two, three and four over five.

Stack them up. No two steps share the same x, so the total climbs by one each time.

It climbs from zero all the way to seven, and nothing gets skipped. Yet!

Now watch x reach one. All four floors step up at the same moment!

The four floors become one, two, three and five. The total is eleven.

So the total leaps from seven straight to eleven. Eight, nine and ten get skipped!

Add one to x, and the floors go up by one, two, three and five. That's eleven more.

So the pattern repeats every eleven: eleven up to eighteen, then a leap to twenty-two.

Divide by eleven. Remainders zero to seven all work. Eight, nine and ten never do.

## Solution 1: count the skips

Now count the skipped ones. One hundred is nine blocks of eleven, plus one.

Each block has three numbers we can't make. Nine times three is twenty-seven.

What about one hundred itself? It has remainder one, so we CAN make it.

One hundred minus twenty-seven is seventy-three! Choice C.

## Solution 2: count the jumps

Here's another way. Forget the skipped numbers, and count the jumps.

As x grows, the total never goes down. So every jump lands on one new, bigger total.

Between zero and one, we drew one, plus two, plus four jumps. That's seven.

At one, all the floors jump together. That's just ONE more jump, so eight in all.

When x is nine, the total is nine plus eighteen plus twenty-seven plus forty-five: ninety-nine.

Getting there takes nine times eight jumps. That's seventy-two new totals.

The next jump, at nine and one fifth, lands on one hundred. That makes seventy-three again!

When would you pick this one? When you can list every jump between zero and one.

## Common traps

Now, let's look at the wrong answers. Each one is a trap.

Choice A, seventy-one, is what you'd get if you missed both ninety-nine and one hundred.

Choice B, seventy-two, is what you'd get if you stopped at ninety-nine.

Choice D, seventy-four, is what you'd get if you counted zero too. But n starts at one.

Choice E, seventy-five, is what you'd get if you guessed that one in every four is skipped.

It's really three in every eleven, and that's a little more than one in four.

So here's a great habit. Check both ends of your list: where it starts, and where it stops.

## Your turn: a variant

Ready for a challenge? Same idea, with a small twist.

Change five x to SIX x. So add floor of x, of two x, of three x, and of six x.

How many whole numbers from one to seventy-five can you make?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Draw the staircase from zero to one. At one over six, the total steps up to one.

At one over three, two floors step up at once. The total jumps from one to three.

Two floors also step up at one over two, and at two over three. That makes five, then seven.

At five over six, the total is eight. Then at one, it leaps to twelve.

It repeats every twelve. In each row, six work: one, three, five, seven, eight and twelve.

Seventy-five is six rows of twelve, plus three. Six rows, times six each, gives thirty-six.

In the short last row, seventy-three and seventy-five work. Seventy-four is skipped.

Thirty-six plus two is thirty-eight! That's the answer.

## Recap

The big idea: find where the floors jump. A jump bigger than one skips numbers.

Here, the pattern repeats every eleven, and remainders eight, nine and ten are always skipped.

Now go try the variant again without me!
