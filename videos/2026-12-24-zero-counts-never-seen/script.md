# Zero Counts No Factorial Has | AMC 8-Style Level 5

## The question

Zeros at the end of a factorial: which counts never happen?

Hi, I'm Vantee.

Here, n factorial means one times two times three, all the way up to n.

Let k be any whole number from one to thirty.

For how many values of k is there NO n factorial that ends in exactly k zeros?

Is it four, five, six, seven, or eight?

So for every n, count the zeros at the end of n factorial, and collect all those counts.

Then look at one to thirty. Which numbers never get collected?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch the jumps

Welcome back! A zero at the end comes from a ten, and every ten needs a two times a five.

Twos are everywhere, so the fives decide. Count the fives, and you've counted the zeros.

Five factorial ends in one zero, ten factorial in two, twenty factorial in four. Each multiple of five adds a five.

Now twenty-five. It's five times five, so it brings TWO fives at once.

Twenty-four factorial ends in four zeros, twenty-five factorial in six. The count jumps right over five!

Every multiple of twenty-five does this. Fifty takes the count from ten to twelve, skipping eleven.

Seventy-five skips seventeen, and one hundred skips twenty-three.

One hundred twenty-five is five times five times five. THREE fives at once!

The count leaps from twenty-eight to thirty-one. Twenty-nine and thirty both vanish.

Where do we stop? Right here. The count never goes back down, and it's already past thirty.

On the way, the other multiples of five bring just one five. Up by one, nothing skipped.

The counts we skipped: five, eleven, seventeen, twenty-three, twenty-nine and thirty.

So the number of counts that never show up is…

Six numbers!

## Solution 2: count what shows up

Here's a faster way: count the numbers that DO show up, then take them away.

The count only changes at multiples of five, and it always goes UP. Each one makes a brand new count.

One hundred twenty factorial: twenty-four multiples of five, plus an extra five from each of twenty-five, fifty, seventy-five and one hundred.

That's twenty-eight zeros. The next multiple, one hundred twenty-five, lands on thirty-one: too big. So stop at one hundred twenty.

Twenty-four multiples of five make twenty-four new counts, and all of them are from one to thirty.

Thirty minus twenty-four leaves six. Same answer!

When would you pick this one? When the range is big, and listing every skip would take forever.

## Common traps

Choice A, four, comes from leaving out the jump at one hundred twenty-five.

Choice B, five, comes from giving one hundred twenty-five just one skip, like twenty-five and fifty.

But the three fives in it make the count jump by three, so it skips two numbers: twenty-nine and thirty.

Choice D, seven, comes from thinking that a jump of three skips three numbers.

But the third step lands on thirty-one, and landing isn't skipping. Only two numbers get missed.

Choice E, eight, is what you'd get if you also called twenty-eight and thirty-one missing.

But that jump starts at twenty-eight, so it shows up. And thirty-one shows up too, outside our range.

## Your turn: one to sixty

Your turn! Same question, bigger range.

How many whole numbers from one to sixty are NOT the number of zeros at the end of any n factorial?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## One to sixty: the answer

Two hundred forty-five factorial has forty-nine multiples of five, nine of twenty-five, and one of one hundred twenty-five.

That's fifty-nine zeros. Two hundred fifty brings three more fives, and the count leaps to sixty-two.

So we stop at two hundred forty-five. Forty-nine multiples of five make forty-nine counts that show up.

Sixty minus forty-nine leaves…

Eleven numbers!

Check the skips: five, eleven, seventeen, twenty-three, twenty-nine, thirty, thirty-six, forty-two, forty-eight, fifty-four, sixty.

## Recap

The big idea: zeros come at multiples of five, and each extra five makes the count skip a number.

So count the extra fives, or count the numbers that show up and subtract.

Now go find the next count that gets skipped. See you soon!
