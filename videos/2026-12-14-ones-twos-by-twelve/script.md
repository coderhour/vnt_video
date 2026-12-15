# Ones and Twos, Divisible by 12 | AMC 8-Style Level 5

## The question

Yusuf may only use ones and twos. Can he hit a multiple of twelve?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: an eight-digit number uses only the digits one and two.

How many such numbers are divisible by twelve?

Twenty, twenty-one, twenty-two, twenty-four, or thirty-two?

Each of the eight places holds a one or a two, and twelve must go in evenly, with nothing left over.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the ending, then the digit sum

Welcome back! Twelve is four times three, and four and three share no factor.

So a number divides by twelve exactly when it divides by four AND by three.

Careful: two times six is twelve too.

But eighteen divides by two and by six, and not by twelve.

Start with four. A number divides by four when its last two digits do.

With only ones and twos, the last two digits are eleven, twelve, twenty-one or twenty-two.

Eleven and twenty-one are odd. Twenty-two is four times five, plus two. Only twelve works!

So every number we want ends in one, two. Only the first six digits are free.

Now three. A number divides by three when its digit sum does.

The ending one, two adds three, and adding three doesn't change the test.

So the first six digits must add to a multiple of three.

Six ones make six. Each one you swap for a two adds one more.

So the front adds to six plus the number of twos.

That's a multiple of three for zero, three or six twos.

Zero twos: the front is all ones. Six twos: the front is all twos. That's one number each.

Three twos: pick which three of the six places get a two.

Six choices, then five, then four. That's one hundred twenty picks in order.

Each group of three places shows up in three times two times one, six orders.

So divide by six: twenty.

One, plus twenty, plus one. The number of multiples of twelve is…

Twenty-two!

## Solution 2: the remainder table

Here's another way: build the front one digit at a time.

Sort the fronts by their digit sum's remainder after dividing by three: zero, one or two.

Each digit adds one or two. So each new count is the other two old counts, added together.

One digit is a one or a two, so the counts start at zero, one, one.

After two digits: two, one, one. Then two, three, three.

Then six, five, five. Then ten, eleven, eleven. Then twenty-two, twenty-one, twenty-one.

So twenty-two six-digit front parts leave remainder zero. Same answer!

When would you pick this one?

When the number is long, like twenty digits. The table just keeps going.

## Common traps

Choice A, twenty, leaves out the all ones and the all twos front parts. But zero and six are multiples of three!

Choice B, twenty-one, is what you'd get if you said a third of the sixty-four front parts work.

Six free places, two choices each, make sixty-four. Sixty-four over three is about twenty-one.

But the table showed the split isn't even: twenty-two, twenty-one, twenty-one.

Choice E, thirty-two, is what you'd get if you said half of the sixty-four front parts work.

Choice D, twenty-four, is too many as well.

Both ways found the complete list, and it stops at twenty-two.

## Your turn: seven digits

Your turn! Now the number has seven digits, still only ones and twos.

How many are divisible by twelve?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Seven digits: the answer

The ending must still be one, two, so five digits are free in front.

Five ones make five. The ending adds three, so that's eight, plus one for each two.

Eight plus one is nine, and eight plus four is twelve. Fifteen would need seven twos, too many.

One two: five places to put it. Four twos: the lone one has five places too.

Five plus five. The answer is…

Ten numbers!

## Recap

The big idea: split twelve into four and three, two numbers that share no factor.

Let the last two digits handle four. Then let the digit sum handle three.

Make up a ones and twos number of your own, and give it the twelve test. Have a great one!
