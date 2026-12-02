# Swap the Halves, Gap 2475: How Many Numbers? | AMC 8-Style Level 5

## The question

Ella swaps her number's two halves. Guess: more than seventy starting numbers, or fewer?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: Ella SWAPS a four-digit number's first two digits and last two.

So three thousand eight hundred twelve becomes one thousand two hundred thirty-eight.

Her number is two thousand four hundred seventy-five more than the new number.

And the new number also has four digits. How many numbers could she start with?

Sixty-four, sixty-five, seventy-four, seventy-five, or ninety?

So the swap must shrink Ella's number by exactly two thousand four hundred seventy-five.

And the new number can't start with a zero. We want every starting number that works.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into halves

Welcome back! Let's treat each half as one two-digit number: a front half and a back half.

Three thousand eight hundred twelve is thirty-eight hundreds plus twelve.

After the swap, one thousand two hundred thirty-eight is twelve hundreds plus thirty-eight.

In general, Ella's number is one hundred front halves, plus one back half.

The new number is one hundred back halves, plus one front half.

Subtract, and we're left with ninety-nine front halves minus ninety-nine back halves.

So the gap is always ninety-nine times the difference of the halves!

Check: thirty-eight minus twelve is twenty-six. Ninety-nine times twenty-six is two thousand five hundred seventy-four.

Our gap is two thousand four hundred seventy-five. Divide by ninety-nine: twenty-five, because ninety-nine times twenty-five is exactly that.

So the front half is always the back half plus twenty-five.

Now the limits. The new number starts with the back half, so the back half is at least ten.

The front half is at most ninety-nine, so the back half is at most ninety-nine minus twenty-five: seventy-four.

The back half runs from ten to seventy-four. Seventy-four minus ten is sixty-four.

Add one, because ten counts too. So the number of starting numbers is…

Sixty-five!

Both ends work: three thousand five hundred ten, and nine thousand nine hundred seventy-four.

## Solution 2: slide the gap

Here's a picture way. Line up the two-digit numbers, ten to ninety-nine. That's ninety numbers.

Both halves live on this line, always twenty-five apart, like the two ends of a sliding ruler.

The first spot is ten and thirty-five. The last spot is seventy-four and ninety-nine.

The top twenty-five can't be back halves, so ninety minus twenty-five leaves sixty-five spots. Fewer than seventy!

When would you pick this one? When two numbers must stay a fixed gap apart inside a range.

## Common traps

Choice D, seventy-five, comes from letting the back half start at zero, from zero to seventy-four.

Then three thousand five would count. But its swap is just five hundred thirty, with three digits.

Choice A, sixty-four: that's what you'd get if you did seventy-four minus ten and forgot to add one.

Choice C, seventy-four: that's what you'd get if you started the back half at one. Zero up front again!

Choice E, ninety: that's what you'd get if you counted every back half from ten to ninety-nine.

But a back half of eighty needs a front half of one hundred five. That's not two digits!

## Your turn: a new gap

Your turn! Same swap, but now Ella's number is three thousand one hundred sixty-eight more than the new number.

The new number still has four digits. How many numbers could she start with?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## New gap: the answer

Divide by ninety-nine: ninety-nine times thirty-two is three thousand one hundred sixty-eight.

So the front half is the back half plus thirty-two.

The back half runs from ten up to ninety-nine minus thirty-two, which is sixty-seven.

Sixty-seven minus ten is fifty-seven. Add one for the ten, and that's…

Fifty-eight numbers!

## Recap

The big idea: swapping two halves changes the number by ninety-nine times their difference.

Then count the back halves that fit, and include both ends.

Swap the halves of any number with four digits, and divide the change by ninety-nine. Until the next swap!
