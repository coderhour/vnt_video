# 125 Factorials: Odd Zeros or Even?

## The question

A printer types one factorial a day, up to day one hundred twenty-five.

How many of those pages end in an odd number of zeros?

Hi, I'm Vantee.

For how many integers n, from one to one hundred twenty-five, does n factorial end in an odd number of zeros?

Is it fifty, fifty-one, fifty-five, sixty, or sixty-three?

n factorial means one times two times three, all the way up to n.

Five factorial is one hundred twenty. It ends in one zero, and one is odd. So five counts!

Ten factorial ends in two zeros. Two is even, so ten doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Climb the steps

Where do zeros come from? Each zero at the end needs a ten, and ten is two times five.

A factorial always has enough twos to go around. So let's count just the fives.

From one to four, there's no five at all. That means zero zeros, and zero is even.

At n equals five, we pick up our first five. The count goes up to one.

Six, seven, eight and nine bring no new fives. So the count stays at one.

It only climbs at multiples of five. So from here on, each step is five numbers wide.

So far we have zero, one, two, three, four. Is five next?

Careful! Twenty-five is five times five, so it brings TWO fives.

So the count jumps from four right up to six. It skips five!

The same double jump happens at fifty, seventy-five, and one hundred.

Let's make a list of every step, with five steps in each row.

Row one is zero, one, two, three, four. Row two is six, seven, eight, nine, ten.

Row three starts at twelve. Row four starts at eighteen. Row five starts at twenty-four.

The last step here is twenty-eight. It takes us up to one hundred twenty-four.

Now find the odd counts. One and three, seven and nine, thirteen and fifteen.

Then nineteen and twenty-one, twenty-five and twenty-seven. That's ten odd steps.

Each odd step holds five numbers. Ten times five is fifty.

Are we done? Not yet! One number is still left: one hundred twenty-five.

It's five times five times five, so it brings THREE fives.

Twenty-eight plus three is thirty-one. That's odd, so one hundred twenty-five counts too.

Fifty plus one is fifty-one! That's choice B.

## Solution 2: Only odd or even

Could we skip the long list? We only care about odd or even.

Say we move n ahead by twenty-five, and stay below one hundred twenty-five.

We pass five multiples of five. One of them is a multiple of twenty-five, with an extra five.

Five plus one is six. So moving ahead by twenty-five always adds six zeros.

Six is even! And adding an even number keeps odd counts odd, and even counts even.

So below one hundred twenty-five, the odd and even pattern repeats every twenty-five numbers.

In row one, the odd counts are one and three. That's five to nine, and fifteen to nineteen: ten numbers.

That is five rows, up to one hundred twenty-four. Five times ten is fifty.

Then check one hundred twenty-five by itself.

Up to there, twenty-five numbers are multiples of five, and each one brings a five.

Multiples of twenty-five add five more, and one hundred twenty-five adds one more. That's thirty-one: odd!

So we get fifty-one again! For a long range, look for a pattern that repeats.

## Common traps

Now the traps. Choice A, fifty, is what you'd get if you forgot one hundred twenty-five.

Choice C, fifty-five, is what you'd get if you gave the last step all five numbers. Only one is in range.

Choice D, sixty, is what you'd get if every step climbed by one, and you forgot the last number.

Then the odd counts would be one, three, five, up to twenty-three. That's twelve steps of five.

Choice E, sixty-three, is what you'd get if you counted the odd values of n. We want an odd number of ZEROS.

## Your turn: a variant

Your turn! This time, n goes from one to fifty-seven.

For how many of these does n factorial end in an odd number of zeros?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Two full rows take us up to forty-nine. Ten from each row makes twenty.

Fifty brings two fives, so the count goes from ten to twelve. That's even, so this step is out.

Fifty-five brings one more five. Thirteen is odd, so this step counts.

But we stop at fifty-seven! So we only get fifty-five, fifty-six and fifty-seven.

Twenty plus three is twenty-three!

## Recap

The zero count only climbs at multiples of five. So count in steps, not one number at a time.

Watch for the bigger jumps, and always check where the last step ends.

Happy solving!
