# 26931 Goes Up, Then Down: How Many Do? | AMC 10-Style Level 4

## The question

A mountain trail climbs to one summit, then only goes down.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a number has five digits, all different.

The digits go strictly up to the largest digit, then strictly down.

The largest digit sits in the second, third or fourth place.

For example, two six nine three one. How many numbers like that are there?

Choice A, one thousand seven hundred sixty-four. Choice B, two thousand sixteen.

Choice C, two thousand five hundred twenty. Choice D, two thousand six hundred forty-six.

Or choice E, three thousand five hundred twenty-eight.

So the digits climb to a summit, then slide down. The summit sits somewhere in the middle.

We want to count every five-digit number with that shape.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pick the digits, then the sides

Welcome back! Let's take apart our example, two six nine three one.

The summit is nine, the largest digit. Two and six are on its left. Three and one are on its right.

The left side MUST go up, so two has to come before six.

The right side MUST go down, so three has to come before one.

So once we pick the five digits, and which ones go left, the whole number is fixed!

The summit never needs a choice. It's always the largest digit.

Each of the other four digits picks a side, left or right. That's two to the fourth, sixteen ways.

But neither side can be empty, or the summit would be first or last.

Take away all-left and all-right. That leaves fourteen ways to split.

Now watch out for zero, the troublemaker.

On the left, zero is the smallest, so it would come first. A number can't start with zero!

Case one: no zero at all. We pick five of the digits one to nine. That's nine choose five.

Picking five to use is like picking four to leave out.

That's nine times eight times seven times six, over four times three times two times one: one hundred twenty-six.

Each set splits fourteen ways. One hundred twenty-six times fourteen is one thousand seven hundred sixty-four.

Case two: zero is in. We pick the other four digits from one to nine.

That's nine choose four, which is one hundred twenty-six again.

Zero must go right. The three digits left over each pick a side: two times two times two, eight ways.

The right side already holds zero, so it's never empty. Only an empty left side is banned.

Eight minus one is seven. One hundred twenty-six times seven is eight hundred eighty-two.

Add the cases, and we get two thousand six hundred forty-six. Choice D!

## Solution 2: count all, then fix the zero

Here's a faster way. First, pretend zero is a normal digit.

Pick any five of the ten digits: ten choose five, which is two hundred fifty-two.

Times fourteen splits gives three thousand five hundred twenty-eight.

Now throw out the bad ones, with zero on the left. Only the one hundred twenty-six sets with zero can be bad.

Here's a mirror trick: the summit stays, and every other digit switches sides.

Zero on the left becomes zero on the right, and back again. So the fourteen splits pair up.

Exactly half are bad: seven splits for each set. One hundred twenty-six times seven is eight hundred eighty-two.

Three thousand five hundred twenty-eight minus eight hundred eighty-two leaves two thousand six hundred forty-six. Choice D again!

Pick this way when just one item breaks the rule: count it all, then remove the bad cases.

## Common traps

Choice E, three thousand five hundred twenty-eight, lets zero go on either side.

Then the digits zero, one, nine, six, two would count. But that starts with zero, so it's not a five-digit number!

Choice A, one thousand seven hundred sixty-four, skips every number with a zero, even good ones like one three eight six zero.

Choice C, two thousand five hundred twenty, is what you'd get if each zero set had six splits, not seven.

That throws out numbers like one two six nine zero. But its right side isn't empty. Zero is there!

Choice B, two thousand sixteen, is what you'd get if you skip zero AND let a side be empty: one hundred twenty-six times sixteen.

## Your turn: four-digit valleys

Your turn! Flip it: four different digits go strictly down to the smallest, then strictly up.

The smallest is in the second or third place, like eight three one six. How many four-digit numbers do that?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four-digit valleys: the answer

Now the smallest digit is the bottom. The other three digits each pick a side.

That's two to the third, eight ways, minus the two empty sides. Six splits.

What about zero? If it's there, it's the smallest, so it sits at the bottom, never first!

So nothing to throw out. Ten choose four is two hundred ten. Times six is one thousand two hundred sixty!

## Recap

When the shape forces the order, don't arrange digits. Choose the set, then choose each side.

And watch for the one piece that breaks the rule, like a zero in front.

Keep exploring!
