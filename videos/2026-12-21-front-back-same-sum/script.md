# Front Pair, Back Pair, Same Sum | AMC 8-Style Level 5

## The question

Wilma's ticket: two plus seven equals four plus five. Backwards, it still works!

Hi, I'm Vantee.

How many four-digit numbers have first two digits that add up to the same as the last two?

Like twenty-seven forty-five: two plus seven is nine, and four plus five is nine.

Two hundred eighty-five, three hundred thirty, five hundred seventy, six hundred, or six hundred fifteen?

So split the number into a front pair and a back pair. Both pairs need the same sum.

The front pair can't start with zero, or it isn't a four-digit number.

But the back pair can. Thirty-two oh five counts: three plus two is five, and zero plus five is five.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort by the target sum

Welcome back! Let's sort the numbers by their shared sum. Call it the target.

The smallest target is one, like ten oh one. The biggest is eighteen: nine plus nine.

For each target, count front pairs and back pairs. Any front fits any back, so multiply.

Target four. Up front: one three, two two, three one, or four zero. That's four choices.

The back pair also gets zero four. That's five choices. Four times five is twenty numbers.

Every target from one to nine works this way: the back gets one more choice than the front.

So targets one to nine give one times two, two times three, all the way to nine times ten.

That's two, six, twelve, twenty, thirty, forty-two, fifty-six, seventy-two, and ninety.

Together they make three hundred thirty.

Now targets ten to eighteen. Take fifteen: the pairs run from six nine up to nine six.

That's four pairs, and none starts with zero. Front and back get four each: sixteen numbers.

From ten up to eighteen, the choices drop: nine, eight, seven, all the way down to one.

So we add the squares: eighty-one, sixty-four, forty-nine, down to one. Those make two hundred eighty-five.

Three hundred thirty plus two hundred eighty-five makes

Six hundred fifteen!

## Solution 2: Let zero lead, then remove

Here's a slicker way. For now, let the front pair start with zero as well.

Then front and back follow the same rule, so each target's count is multiplied by itself.

With any digits, target zero has one pair, target nine has ten, and target eighteen has one.

So add one squared, two squared, up to ten squared, then nine squared back down to one.

Up the hill: three hundred eighty-five. Down the hill: two hundred eighty-five. Together, six hundred seventy.

Now remove the fakes, like zero three one two. Its front sum is just its second digit.

A second digit of zero leaves one back pair, a one leaves two, up to nine, which leaves ten.

One plus two, up to ten, makes fifty-five. Six hundred seventy minus fifty-five is six hundred fifteen again!

When would you pick this one? When two parts follow one rule, except for one edge case.

## Common traps

Choice A, two hundred eighty-five, counts only the targets from ten to eighteen.

Choice B, three hundred thirty, counts only the targets from one to nine. Both halves matter!

Choice C, five hundred seventy? That's what you'd get if the back pair couldn't start with zero either.

Then every target gives a square, and two hundred eighty-five twice is five hundred seventy.

Choice D, six hundred, is just a round number, fifteen short of the real count.

## Your turn: a variant

Your turn! Same rule, but every digit must be zero, one, two, three, or four.

How many four-digit numbers have a front pair and a back pair with the same sum?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Let zero lead again. With digits zero to four, the pair counts climb one, two, three, four, five, then fall.

Square them: one, four, nine, sixteen, twenty-five, sixteen, nine, four, one. That's eighty-five.

The fake ones: one plus two plus three plus four plus five, fifteen. Eighty-five minus fifteen makes

Seventy!

## Recap

The big idea: group by the shared sum, multiply the counts of both sides, then add across the sums.

Next ticket you grab, check whether its two pairs match. Have fun counting, friends!
