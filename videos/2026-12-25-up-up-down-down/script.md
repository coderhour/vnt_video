# Up, Up, Down, Down: 5-Digit Numbers | AMC 10 Counting

## The question

One thousand five hundred ninety-six is the tempting answer here. It's wrong!

One small digit makes all the difference.

Here's an AMC 10-style question. A five-digit number has digits A, B, C, D, E, in that order.

The digit A is less than B, and B is less than C. Then C is greater than D, and D is greater than E.

How many five-digit numbers fit that rule?

The choices are one thousand five hundred ninety-six, one thousand eight hundred ninety, two thousand one hundred forty-two, two thousand five hundred twenty, and two thousand eight hundred ninety-one.

Hi, I'm Vantee.

So the digits climb to the middle, then fall. The number three seven nine seven two works.

Notice the seven shows up twice. That's allowed! The rule never compares the left side with the right.

But three seven seven two one fails. Going from seven to seven is not a climb.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fix the middle digit

Welcome back! Let's fix the middle digit first, because every other digit must be smaller than it.

Could the middle be two? The left side needs two digits below two, and zero can't lead. Not enough digits!

So the middle is at least three. With middle three, the left side must be one, then two.

The right side picks two digits from zero, one, and two. It can be one zero, two zero, or two one. That's three numbers.

Here's the key. Once you pick two digits for a side, their order is forced.

The left pair must go up, and the right pair must go down. So we only count pairs!

Next, middle four. The left side picks two digits from one, two, three. That's three pairs.

The right side can use zero too. Four choices, then three, is twelve. Each pair got counted twice, so six pairs.

Any left pair can go with any right pair. Three times six is eighteen numbers.

Why no zero on the left? It would be the smallest digit there, so it would land in front.

Middle five: four digits for the left make six pairs. Five for the right make ten pairs. Six times ten is sixty.

A new digit pairs with every digit before it. Ten plus five is fifteen, then twenty-one, twenty-eight, thirty-six.

Middle six: ten times fifteen is one hundred fifty. Middle seven: fifteen times twenty-one is three hundred fifteen.

Middle eight: twenty-one times twenty-eight is five hundred eighty-eight. Middle nine: twenty-eight times thirty-six is one thousand eight.

Now add them up. Three plus eighteen plus sixty is eighty-one. Add one hundred fifty to get two hundred thirty-one.

Add three hundred fifteen: five hundred forty-six. Add five hundred eighty-eight: one thousand one hundred thirty-four.

Last, add one thousand eight. The answer is two thousand one hundred forty-two! Choice C.

## Solution 2: count the different digits

Here's another way. Sort the numbers by how many different digits they use: five, four, or three.

Five different digits: the biggest sits in the middle. Pick two of the other four for the left: six ways.

Without zero, choose five digits from nine, or choose the four to leave out. One hundred twenty-six sets, times six, is seven hundred fifty-six.

With zero, choose four more: one hundred twenty-six sets again. Zero goes right, with one of three small digits.

That's three ways. One hundred twenty-six times three is three hundred seventy-eight.

Next, four different digits. One of the three small ones is a twin, on both sides. Three ways to pick it.

The other two go one on each side: two ways. So six ways per set, and without zero, seven hundred fifty-six again.

With zero, choose three more digits from nine: eighty-four sets. Zero goes right, so it can't be the twin.

One of the other two small digits is the twin, and the last one goes left. Two ways: one hundred sixty-eight numbers.

Three different digits means both sides match, like one two three two one. Zero can't join, so that's eighty-four numbers.

Add all five groups, and we get two thousand one hundred forty-two again!

When would you pick this one? When a question also cares about repeated digits.

## Common traps

Choice A, one thousand five hundred ninety-six, never lets the right side use zero.

Then middle four gives three times three, not three times six. But one three four two zero is a fine number!

Choice E, two thousand eight hundred ninety-one, is what you'd get if zero could go on the left too, for middles three to nine.

But the digits zero, one, four, two, one don't make a five-digit number.

Choice B, one thousand eight hundred ninety, is what you'd get if Solution 2 skipped its two smallest groups, one hundred sixty-eight and eighty-four.

Choice D, two thousand five hundred twenty, is what you'd get if zero could go left in the group with five different digits.

That group would use six ways with zero, not three. That's three hundred seventy-eight too many.

## Your turn: four digits

Your turn! Now the number has four digits. The first digit is less than the second.

The second is greater than the third, and the third is greater than the fourth. How many fit?

Pause here and work it out. Which digit will you fix first?

*(Pause and try it: 5 s countdown)*

Begin with the second digit, the biggest one. The left is one digit, not zero. The right pair can use zero.

Second digit two: one way on the left, one pair on the right. Just one number, one two one zero.

Three gives two times three, six. Four gives three times six, eighteen. Five gives four times ten, forty.

Six gives five times fifteen, seventy-five. Seven gives six times twenty-one, one hundred twenty-six.

Eight gives seven times twenty-eight, one hundred ninety-six. Nine gives eight times thirty-six, two hundred eighty-eight.

Add all eight results, and the answer is seven hundred fifty!

## Recap

When digits rise, then fall, fix the biggest. Pick digits for each side, and their order is forced.

And always check where zero is allowed to sit.

Now go try the variant again without me!
