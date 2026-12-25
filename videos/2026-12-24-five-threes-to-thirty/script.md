# 3⁵ Fits Into How Many Factorials? | AMC 8 Number Theory

## The question

Thirty factorials line up for one test. How many pass?

Hi, I'm Vantee.

Here, n factorial means one times two times three, all the way up to n.

For how many positive integers n from one to thirty

is n factorial divisible by three to the fifth?

Is it fifteen, eighteen, nineteen, twenty, or twenty-six?

Three to the fifth means five threes, multiplied together.

So n factorial needs at least five threes inside it. Having more than five is fine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Collect the threes

Welcome back! Let's grow n factorial one number at a time, and watch for threes.

Three brings the first three. Six is two times three, so it brings the second.

Nine is three times three, so it brings TWO threes at once. Now we have four.

Ten and eleven bring none. So eleven factorial still has only four threes.

Twelve is four times three. That's the fifth three!

Can a three ever leave? No. Each step only multiplies by one more number.

So twelve factorial passes, and so does every factorial after it, up to thirty.

Count both ends: thirty minus twelve, plus one, gives…

Nineteen values! Choice C.

## Solution 2: Count the ones that fail

Here's another way: count the values of n that fail, and take them away.

To count threes quickly, divide n by three and round down. That counts the multiples of three.

Then divide n by nine and round down, because each multiple of nine brings a second three.

For numbers below twenty-seven, that catches every three.

For eleven, that's three plus one. Four threes, not enough.

For twelve, it's four plus one. Five threes, just enough!

Smaller factorials can't have more threes, so one through eleven all fail. That's eleven values.

Thirty minus eleven is nineteen. Same answer!

When would you pick this one? When fewer values fail than pass.

## Common traps

Choice A, fifteen, is what you'd get if you gave nine just one three, and forgot the plus one.

Then the fifth three seems to come at fifteen, and thirty minus fifteen is fifteen. But nine brings two!

Choice B, eighteen, stops counting at twenty-nine. But thirty is in the range too.

Choice D, twenty, starts at eleven. But eleven factorial has only four threes.

Choice E, twenty-six, is what you'd get if you counted from five to thirty.

But five factorial is one hundred twenty, and it has just a single three inside.

## Your turn: count the twos

Your turn! For how many positive integers n from one to forty

is n factorial divisible by two to the eighth?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Count the twos: the answer

Count the twos: the number two brings one, four brings two, and six brings one. Four so far.

Eight is two times two times two, so it brings three more. Now we have seven.

Nine brings none. Ten brings one more, so the number of twos reaches eight!

So n runs from ten to forty. Forty minus ten, plus one, gives…

Thirty-one values!

## Recap

The big idea: find the first factorial with enough copies of the prime.

Every bigger one passes as well, so count from there to the end, and include both ends.

Happy factoring, and see you next time!
