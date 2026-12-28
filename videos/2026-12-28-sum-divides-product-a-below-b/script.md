# How Many Pairs Make a + b Divide ab?

## The question

Twenty-one plus twenty-eight is forty-nine, and forty-nine goes into their product!

Hi, I'm Vantee.

Here's the question. Take positive integers a and b, with a less than b, and b at most sixty.

How many of these pairs make a plus b divide a times b?

Is it eleven, twenty-four, thirty-one, sixty-two, or ninety-two?

Divides means goes in evenly. Three and six works: nine goes into eighteen.

And a must be less than b. So three, six counts, but six, three does not, and two, two is out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Divide out the GCD

Welcome back! Our strategy: pull out the greatest common divisor. Call it g.

Write a as g times x, and b as g times y. Now x and y share no factor.

For twenty-one and twenty-eight, g is seven, x is three, and y is four.

Now the sum is g times x plus y. The product is g squared times x y.

Cancel one g. So x plus y must go into g times x y.

Here's the key. Anything dividing both x plus y and x also divides the difference, y.

But x and y share no factor. So x plus y shares nothing with x, or with y.

So x plus y gets no help from x y. It must go into g by itself.

So g is a multiple of x plus y. Say g equals k times x plus y.

Then a is k times x times x plus y, and b is k times y times x plus y.

Check: x three, y four, k one. That gives twenty-one and twenty-eight!

Now count. Each base pair starts a ladder: the pair, then two times it, then three times it.

b is the bigger number, so just keep b up to sixty. Let's list the ladders by y.

When y is two, x is one. The base pair is three, six. Six fits into sixty ten times.

For y three, x is one or two. Four, twelve fits five times. Ten, fifteen fits four times.

When y is four, x is one or three. Not two, because two and four share a factor.

Five, twenty fits three times. Twenty-one, twenty-eight fits twice.

When y is five, x goes from one to four. Six, thirty fits twice.

Then fourteen, thirty-five, and twenty-four, forty, and thirty-six, forty-five fit once each.

Next, y is six: seven, forty-two. Then y is seven: eight, fifty-six. Each fits once.

The next x with no shared factor pushes b past sixty: we'd get sixty-six, or sixty-three.

And from y eight on, b is at least eight times nine, seventy-two. So our list is complete!

Add the first five ladders: ten, five, four, three, and two make twenty-four.

The last six add two and five ones. That's seven more, so thirty-one! Choice C.

## Solution 2: The factoring trick

Here's a second way. Call the quotient m, so a times b is m times a, plus m times b.

Subtract both m terms, then add m squared to each side.

The left side factors! a minus m, times b minus m, equals m squared.

Both brackets are positive. a times b beats m times b, so a beats m. Same for b.

Next, split m squared into two different factors. The smaller one goes with a.

Try m equals six. Then m squared is thirty-six.

Thirty-six is one times thirty-six, two times eighteen, three times twelve, or four times nine.

Add six to each factor. That gives seven, forty-two, and eight, twenty-four.

Then nine, eighteen, and ten, fifteen. All four fit under sixty!

Since a is less than b, m is less than half of b. So m stays under thirty.

Do this for every m under thirty, keep b up to sixty, and you get thirty-one pairs again!

When would you pick this one? When the quotient m is fixed, like six.

## Common traps

Choice A, eleven, is what you'd get if you counted base pairs and never climbed the ladders.

Choice B, twenty-four, is what you'd get if you stopped after the first five ladders.

Choice D, sixty-two, is thirty-one doubled: what you'd get if six, three counted too.

Choice E, ninety-two, is sixty-two plus the thirty equal pairs, like two, two.

But a must be less than b, so flipped pairs and equal pairs are both out.

## Your turn: a variant

Your turn! Same question, but now b is at most forty. How many pairs are there?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Three, six fits six times. Four, twelve fits three times. Ten, fifteen fits twice.

Five, twenty fits twice. Twenty-one, twenty-eight fits just once now.

Six, thirty, then fourteen, thirty-five, then twenty-four, forty fit once each.

Six, three, two, two, and four ones make seventeen!

## Recap

The big idea: pull out the GCD, so the leftover parts share no factor.

Then x plus y shares nothing with x times y, so it must go into the GCD.

See you at the next one!
