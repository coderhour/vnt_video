# No Consecutive Sum: How Many? | AMC 8-Style Level 5

## The question

Some numbers refuse to split into neighbors. How many under one hundred?

Hi, I'm Vantee.

How many positive integers less than one hundred cannot be written

as the sum of two or more consecutive positive integers?

Is it five, six, seven, eight, or nine?

Consecutive means next to each other, with no gaps, like four, five and six.

We need at least two numbers in the run. Five on its own doesn't count.

Every number in the run must be positive, so no zero and no negative numbers.

And watch the word cannot: we're counting the numbers that no run can make.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fill in the board

Welcome back! Let's make a list, one run length at a time, on a board from one to ninety-nine.

Start with runs of two numbers. One plus two equals three. Two plus three equals five.

Two neighbors are one odd and one even, so their sum is always odd.

That lights up every odd number from three to ninety-nine.

Runs of three make every multiple of three from six up.

Runs of four start at ten and go up by four each time, all the way to ninety-eight.

What's still dark? One, two, and the multiples of four that aren't multiples of three.

Runs of five start at fifteen and go up by five. New ones: twenty, forty and eighty.

Runs of seven start at twenty-eight and go up by seven. New ones: twenty-eight and fifty-six.

Runs of eight start at thirty-six and go up by eight. New ones: forty-four, fifty-two, sixty-eight, seventy-six and ninety-two.

Runs of eleven start at sixty-six and go up by eleven. Only eighty-eight is new.

The other lengths up to thirteen add nothing new. Runs of fourteen start at one hundred five, too big.

Still dark: one, two, four, eight, sixteen, thirty-two and sixty-four. That makes…

Seven numbers! Choice C.

## Solution 2: the odd factor rule

But WHY do those seven numbers fail? Let's build runs out of blocks.

Here's four plus five plus six, as three stacks of blocks.

Move one block from the tallest stack to the shortest. Now every stack is five!

So a run with an odd length makes length times middle. Three times five is fifteen.

Now an even run: two plus three plus four plus five.

Pair the outside numbers, then the inside numbers. Each pair adds up to seven.

Each pair has one odd number and one even number, so every pair sum is odd.

Either way, the total has an odd factor bigger than one: the length, or the pair sum.

All seven are powers of two, counting one. Their only odd factor is one, so no run can make them.

Every other number has an odd factor bigger than one, and we can use it to build a run.

Eighteen is three times six. So take three numbers around six: five, six and seven.

Forty-four is four times eleven. But eleven numbers around four would go below one.

So use eleven as the pair sum instead: four pairs that each add up to eleven.

Two plus nine, three plus eight, four plus seven, five plus six. That's two through nine!

So only the powers of two fail. Seven numbers again, and this way works for a huge range.

## Common traps

Choice A, five, is what you'd get if you forgot one and two. The smallest run already makes three.

Choice B, six, is what you'd get if you forgot one. But no run can make it, so it counts.

Choice D, eight, is what you'd get if you doubled once more. One hundred twenty-eight is too big.

Choice E, nine, needs two more fails. But all the others have an odd factor bigger than one.

## Your turn: under one thousand

Ready for a challenge? Same question, but now for positive integers less than one thousand.

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

The fails are the powers of two. Seven are under one hundred, and we keep doubling from sixty-four.

One hundred twenty-eight, two hundred fifty-six, five hundred twelve. The next one is over one thousand.

So three more join our seven. That makes…

Ten numbers!

## Recap

Big idea: every run's total has an odd factor bigger than one, so it's never a power of two.

Try building thirteen from neighbors before dinner. Catch you next time!
