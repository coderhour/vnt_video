# Peak Numbers Like 13860: How Many? | AMC 10-Style Level 5

## The question

A mountain trail climbs to one summit, then only goes down.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a peak number has five digits, all different.

The digits go strictly up to the largest digit, then strictly down.

The largest digit can't be the first digit or the last digit.

For example, one three eight six zero. How many peak numbers are there?

Choice A, one thousand seven hundred sixty-four. Choice B, two thousand two hundred sixty-eight.

Choice C, two thousand six hundred forty-six. Choice D, three thousand five hundred twenty-eight.

Or choice E, four thousand four hundred ten.

So the digits climb to a summit, then slide down. The summit sits somewhere in the middle.

We want to count every five-digit number with that shape.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pick the digits, then the sides

Welcome back! Let's take apart our example, one three eight six zero.

The summit is eight, the largest digit. One and three are on its left. Six and zero are on its right.

The left side MUST go up, so one has to come before three.

The right side MUST go down, so six has to come before zero.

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

Add the cases, and we get two thousand six hundred forty-six. Choice C!

## Solution 2: count all, then fix the zero

Here's a faster way. First, pretend zero is a normal digit.

Pick any five of the ten digits: ten choose five, which is two hundred fifty-two.

Times fourteen splits gives three thousand five hundred twenty-eight.

Now throw out the bad ones, with zero on the left. Only the one hundred twenty-six sets with zero can be bad.

Here's a mirror trick: send every digit to the other side.

Zero on the left becomes zero on the right, and back again. So the fourteen splits pair up.

Exactly half are bad: seven splits for each set. One hundred twenty-six times seven is eight hundred eighty-two.

Three thousand five hundred twenty-eight minus eight hundred eighty-two leaves two thousand six hundred forty-six. Choice C again!

When would you pick this one?

When just one item breaks the rule: count it all, then remove the bad cases.

## Common traps

Choice D, three thousand five hundred twenty-eight, lets zero go on either side.

Then the digits zero, one, three, eight, six would count. But that starts with zero, so it's not a five-digit number!

Choice A, one thousand seven hundred sixty-four, throws out every number with a zero.

But our example, one three eight six zero, has a zero, and it's a fine peak number.

Choice E, four thousand four hundred ten, is what you'd get by adding the bad numbers instead of removing them.

Choice B, two thousand two hundred sixty-eight, undercounts the zero numbers. It adds five hundred four, not eight hundred eighty-two.

## Your turn: four-digit peaks

Your turn! Same rules, but now a peak number has FOUR digits, like one four nine zero.

How many four-digit peak numbers are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four-digit peaks: the answer

Three digits besides the summit: two to the third is eight, minus the two empty sides. Six splits.

Without zero: nine choose four is one hundred twenty-six. Times six is seven hundred fifty-six.

With zero: nine choose three is eighty-four. Zero goes right.

The other two digits give four splits, minus the empty left. That's three. Eighty-four times three is two hundred fifty-two.

Seven hundred fifty-six plus two hundred fifty-two is one thousand eight!

## Recap

When the shape forces the order, don't arrange digits. Choose the set, then choose each side.

And watch for the one piece that breaks the rule, like a zero in front.

See you at the next one!
