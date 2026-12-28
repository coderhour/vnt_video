# Digit Sum = Digit Product: How Many? | AMC 10 Number Theory

## The question

Two times two is four. Two plus two is four. Which other numbers can do that?

How many positive integers less than ten thousand have the sum of their digits equal to the product of their digits?

Here are the choices: sixteen, nineteen, twenty-eight, forty, or forty-six.

Hi, I'm Vantee.

Take the number one, two, three, one. Multiply its digits: six. Add them: seven. So close, but no!

Our job: count every positive number under ten thousand where the two answers match.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one length at a time

Welcome back! First, no digit can be zero: the product would be zero, but the sum would not.

Less than ten thousand means one, two, three or four digits. Let's take one length at a time.

With one digit, the sum is the digit itself, and so is the product. One to nine all work: nine numbers!

Now line up the digits from smallest to biggest, and call the biggest one d.

With two digits, the sum is at most two times d. The product is d times the smaller digit.

They match, so the smaller digit is one or two. If it's one, d equals d plus one. Never!

If it's two, two d equals d plus two, so d is two. That's just one number: twenty-two.

With three digits, the sum is at most three times d, so the other two multiply to three or less.

One, one: d equals d plus two. Never! One, two: two d equals d plus three, so d is three.

One, three: three d equals d plus four, so d is two. But the biggest must be at least three. That fails!

So the digits are one, two, three. Three choices, then two, then one: six numbers.

Now four digits. The sum is at most four times d, so the other three digits multiply to four or less!

Three digits that multiply to four or less: one, one, one, or one, one, two, or one, one, three.

Or one, one, four, or one, two, two. Let's test each with d.

One, one, one: the product is d, but the sum is d plus three. Never equal!

One, one, two: two d equals d plus four. So d is four!

One, one, three: three d equals d plus five. Then d is two and a half. Not a digit!

One, one, four: four d equals d plus six. Then d is two, but it must be at least four!

Last, one, two, two: four d equals d plus five. Not a whole number either!

So only one set works: one, one, two, four. Product eight, sum eight!

Now count its orders. Place the four first. It has four spots to choose from.

Then the two picks one of the three spots left. The matching ones fill the rest, in just one way.

Four times three is twelve numbers. Now add: nine plus one plus six plus twelve is...

Twenty-eight! Choice C.

## Solution 2: fill in the ones

Here's another way. Adding a digit one raises the sum by one, but the product stays the same.

So start with big digits, meaning two or more, and fill the gap with ones.

A single digit has no gap: nine numbers. Two and two has no gap either: twenty-two.

Two and three: product six, sum five. One extra one closes the gap: one, two, three.

Two and four: product eight, sum six. Use two ones: one, one, two, four.

Two and five, or three and three, each leave a gap of three. That makes five digits, too long!

Bigger pairs, or three big digits, make at least five digits too.

So it's nine, plus one, plus six, plus twelve. Twenty-eight again!

When would you pick this one? When the numbers get longer.

## Common traps

Choice B, nineteen, is what you'd get if you left out the one-digit numbers. But all nine count!

Choice A, sixteen, is what you'd get if you missed the twelve four-digit numbers.

Choice D, forty, is what you'd get if you counted twenty-four orders of one, one, two, four.

But swapping the two ones changes nothing. Twenty-four over two is twelve: every number got counted twice.

Choice E, forty-six, is that same slip, plus the six orders of one, one, three, three.

But its product is nine, and its sum is only eight!

## Your turn: one more

Your turn! How many positive integers less than one thousand have a digit product exactly one MORE than their digit sum?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## One more: the answer

Fill in the ones again. Now the product must beat the sum by exactly one.

One digit alone ties, and so do two and two. Extra ones only raise the sum. Both are out!

Two and three: six is already one more than five. That's twenty-three and thirty-two.

Two and four: product eight, sum six. Put in a single one, and the sum is seven. That works!

Any other group of big digits needs at least four digits. Too long!

One, two, four has six orders again. And two plus six is...

Eight!

## Recap

The big idea: bigger digits make products outgrow sums, so few digit sets can tie.

You have got this!
