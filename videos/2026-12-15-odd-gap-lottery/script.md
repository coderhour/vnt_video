# Five Numbers, Every Gap Odd | AMC 10-Style Level 5

## The question

Willa fills a lottery card with five numbers, and every gap is odd.

Hi, I'm Vantee.

Like that lottery card, this AMC 10-style puzzle picks five different numbers from one to twenty.

Sorted from small to large, the smallest is odd and every two neighbors differ by an odd number.

How many such sets are there? Four hundred sixty-two, four hundred ninety-five, seven hundred ninety-two, one thousand two hundred eighty-seven, or one thousand five hundred eighty-four?

Odd gaps look like one to four, or eight to eleven. A gap like three to five is even, so it's banned.

Here's one set that works: three, eight, nine, fourteen, nineteen. Its gaps are five, one, five and five.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shift and halve

Welcome back! An odd jump always flips odd to even, or even to odd.

The first is odd, so it goes odd, even, odd, even, odd. Each one matches its place number.

Let's subtract the place number. Three minus one, eight minus two, nine minus three, fourteen minus four, nineteen minus five.

We get two, six, six, ten, fourteen. All even! So halve them: one, three, three, five, seven.

These never go down. A gap of one makes a repeat, and a gap of three or five climbs by one or two.

How small can they get? The first number is at least one, and one minus one is zero.

How big? The last number is odd, so it's at most nineteen. Nineteen minus five is fourteen, and half is seven.

So every set becomes five numbers from zero to seven that never go down. Repeats are allowed.

Backwards works too: double each new number, add its place, and you get a valid set.

Repeats make counting tricky, so let's spread them out. Add zero, one, two, three and four, in order.

One, three, three, five, seven becomes one, four, five, eight, eleven. Now they always climb!

The top can reach seven plus four, eleven. Any five different numbers from zero to eleven work.

That's twelve choose five: twelve times eleven times ten times nine times eight, over one hundred twenty.

That's ninety-five thousand forty over one hundred twenty. So the number of sets is…

Seven hundred ninety-two!

## Solution 2: count the gaps

Second way: the first number is one plus an even jump, and each gap is one plus an even jump.

For our set, the even jumps are two, four, zero, four, four. Halve each: one, two, zero, two, two.

The last number is one, plus four, plus twice the sum of the halves. It can't pass nineteen.

So the five double steps add up to at most seven. A sixth pile takes the leftovers, making exactly seven.

Seven stars and five bars fill twelve spots. Choose where the five bars go: twelve choose five again!

When would you pick this one? When the rules are all about the gaps.

## Common traps

Choice A, four hundred sixty-two, caps the last number at seventeen, so the new numbers stop at six. That's eleven choose five.

But nineteen is allowed as the last number, and it gives seven.

Choice D, one thousand two hundred eighty-seven, lets them reach eight. That's thirteen choose five.

But eight would need a last number of twenty-one, past twenty.

Choice B, four hundred ninety-five, is twelve choose four. That's what you'd get if you chose four spots instead of five.

Choice E, one thousand five hundred eighty-four, doubles the count by also letting the smallest number be even.

## Your turn: four numbers to fifteen

Your turn! Pick four different numbers from one to fifteen.

The smallest is odd, and neighbors differ by an odd number. How many sets?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four numbers: the answer

The pattern is odd, even, odd, even. So the last number is even, at most fourteen.

Fourteen minus four is ten, and half is five. Spread by adding zero to three: the top is five plus three, eight.

So we pick four different numbers from zero to eight. That's nine choose four.

Nine times eight times seven times six, over four times three times two times one. The count is…

One hundred twenty-six!

## Recap

With an odd start and odd gaps, each number is odd or even just like its place.

Subtract the place number, halve, and spread the repeats out. Then it's just choosing.

Peek at the gaps on the next lottery ticket you see, and enjoy the puzzle hunt!
