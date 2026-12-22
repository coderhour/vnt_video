# Falling Digits, Divisible by 9: How Many? | AMC 10 Counting

## The question

Staircase numbers step down, like nine five four. How many under ten thousand does nine divide?

Hi, I'm Vantee.

Here's the full question. How many positive whole numbers less than ten thousand

have digits that strictly decrease from left to right, and are divisible by nine?

One-digit numbers count. Is it twenty-nine, thirty-six, forty, forty-four, or forty-eight?

Strictly decreasing means every step goes down. So no digit repeats.

Less than ten thousand means one, two, three, or four digits.

The nine test: a number is divisible by nine when its digits add up to a multiple of nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: list by length

Welcome back! Pick some different digits, like five, nine, and four.

Only one order steps down: nine five four. So each set of digits makes exactly one number.

Zero can join, but only at the end, like ninety. And zero alone isn't positive.

Let's make an organized list, by length. One digit: just nine.

Two digits must add to nine. Eighteen would need nine plus nine, a repeat.

So ninety, eighty-one, seventy-two, sixty-three, fifty-four. That's five numbers.

Three digits add to nine or eighteen. Twenty-seven would need three nines.

Sum nine, with a zero: eight one zero, seven two zero, six three zero, five four zero.

Without a zero: six two one, five three one, four three two. Seven numbers.

Sum eighteen, with a nine: nine eight one, nine seven two, nine six three, nine five four.

Without a nine: eight seven three, eight six four, seven six five. Fourteen in all.

Four digits add to nine, eighteen, or twenty-seven. Nine eight seven six is only thirty, less than thirty-six.

Sum nine needs small digits: six two one zero, five three one zero, four three two zero.

Sum twenty-seven needs big ones: nine eight seven three, nine eight six four, nine seven six five.

The eighteen group is the big one. Let's sort it by the first digit.

First digit nine: the other three add to nine. Those are our seven sum-nine numbers from before!

First digit eight: the rest add to ten, using digits below eight. Six numbers.

First digit seven: the rest add to eleven. Four numbers.

First digit six: just six five four three. A five can't start: five four three two is fourteen.

Seven plus six plus four plus one: eighteen numbers with sum eighteen.

Three plus eighteen plus three: twenty-four four-digit numbers.

One plus five plus fourteen plus twenty-four. The answer is forty-four, choice D!

## Solution 2: free digits

Here's a faster way. Watch what zero and nine do to the digit sum.

Adding a zero changes nothing. Adding a nine adds nine, so a multiple of nine stays one.

So set zero and nine aside. Build a core from one to eight first, then add them back.

The core adds to zero, nine, or eighteen. Eight seven six five is only twenty-six, less than twenty-seven.

Empty core: one. Singles: none. Pairs adding to nine: one eight, two seven, three six, four five.

Triples: one two six, one three five, two three four, three seven eight, four six eight, five six seven.

Four-digit cores add to eighteen, like eight seven two one. There are eight of them.

Now add zero and nine back. The number must keep four digits or fewer.

A pair can take zero, nine, both, or neither. Four ways each, so sixteen.

A triple has room for one more: zero, nine, or nothing. Three ways each, so eighteen.

A four-digit core takes nothing: eight. The empty core gives nine and ninety: two.

Two plus sixteen plus eighteen plus eight: forty-four again!

Pick this way when some digits don't change the test. Set them aside, and add them back last.

## Common traps

Choice A, twenty-nine, is what you get if you never use zero. Fifteen of our numbers end in zero.

Choice B, thirty-six, is what you'd get by skipping all eight of the four-digit cores.

Choice C, forty, is what you'd get if a pair took zero or nine, never both. Nine eight one zero and three more get lost.

Choice E, forty-eight, is too many. Both ways give forty-four, so four extras must break a rule.

## Your turn: a variant

Your turn! Now allow five digits. How many numbers under one hundred thousand work?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

Same zero and nine! The empty core still gives two numbers.

Pairs and triples now take four ways each. Sixteen, and twenty-four.

Four-digit cores take one extra or nothing: three ways each, so twenty-four.

New five-digit cores: one to eight add to thirty-six. Leave out three digits adding to nine or eighteen.

Those are the six triples, so six cores. Two, sixteen, twenty-four, twenty-four, six: seventy-two!

## Recap

Remember: falling digits leave no choice about order. Count digit sets, not numbers.

And digits that don't change the test can be added freely, as long as they fit.

Happy solving, and see you on the next staircase!
