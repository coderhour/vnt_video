# 20 or 21: Which Is Impossible? | AMC 10 Number Theory

## The question

Fifteen, plus its own digits, makes twenty-one.

Could any number make twenty? Yes or no? Guess now!

Here's the full question. S of n means the sum of the digits of n.

How many integers from one to one hundred cannot be written as n plus S of n, for any positive integer n?

Hi, I'm Vantee.

Let's call n the start, and n plus its digit sum the landing. Start at fifteen, land on twenty-one.

We want the numbers from one to one hundred that are never a landing. Let's call them skipped.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: rows of landings

Let's make a list, starting small. A one-digit number is its own digit sum, so it doubles.

One lands on two. Next, two lands on four. Keep going, and nine lands on eighteen.

Next, the starts from ten to nineteen. Ten lands on eleven, and eleven lands on thirteen.

Why a jump of two? The start grows by one, and its ones digit grows by one too.

So this row is eleven, thirteen, fifteen, all the way to twenty-nine. Every landing is odd.

What about the twenties? Twenty lands on twenty-two. That's eleven more than ten's landing.

The start grew by ten, and its tens digit grew by one. Ten plus one is eleven!

From here, each new row begins eleven higher. And adding eleven flips odd to even, or even to odd.

In letters, tens digit x and ones digit y land on eleven x plus two y.

Let's line up the even rows. Two to eighteen, twenty-two to forty, forty-four to sixty-two.

Then sixty-six to eighty-four, and eighty-eight on up. That last row does hit one hundred.

Now look at the gaps. Twenty, forty-two, sixty-four and eighty-six are skipped. That's four!

So the answer to our first guess is no. Nothing makes twenty!

Now the odd rows. Eleven to twenty-nine, thirty-three to fifty-one, fifty-five to seventy-three.

Then seventy-seven to ninety-five, and the last row begins at ninety-nine.

Starts of one hundred or more land past one hundred. So these are all the rows we need!

The gaps are thirty-one, fifty-three, seventy-five and ninety-seven. That's four more.

And don't forget the front! One, three, five, seven and nine come before the first odd row.

So we have four even gaps, four odd gaps, and five small odd numbers.

Four plus four plus five is thirteen. Choice D!

## Solution 2: count the hits

Here's another way. Count the numbers that DO get hit, then subtract from one hundred.

First, which starting numbers land on one hundred or less?

Every start from one to seventy-nine does. The highest landing there is ninety-five.

In the eighties, eighty lands on eighty-eight, and eighty-six lands on exactly one hundred. That's seven starts.

Ninety lands on ninety-nine, but ninety-one lands on one hundred one. That's too far.

The rest of that row lands past one hundred too, and so does every start from one hundred up.

Seventy-nine plus seven plus one makes eighty-seven starts.

But could two of them share a landing? Let's check!

Inside a row, landings climb by two, so none repeat. And an odd row never meets an even row.

Two rows apart, the next row begins at least twenty higher. But a row climbs eighteen at most. No overlap!

So eighty-seven starts hit eighty-seven different numbers.

One hundred minus eighty-seven is thirteen. It matches!

Pick this way when the hits are easier to count than the misses. Just check for repeats.

## Common traps

Choice A, nine, is what you'd get if you counted only the odd skipped numbers. The even rows have gaps too.

Choice B, eleven, is what you'd get if your list stopped at eighty. It misses eighty-six and ninety-seven.

Choice C, twelve, is what you'd get if you missed ninety-seven, the gap just before the last row.

Choice E, fourteen, is what you'd get if you also counted one hundred.

But eighty-six plus eight plus six is one hundred, so it does get hit.

## Your turn: a variant

Your turn! Let's go past one hundred.

What is the smallest number greater than one hundred that is never a landing?

Pause here, and build the rows you need!

*(Pause and try it: 5 s countdown)*

The nineties row is odd. It hits one hundred one, one hundred three, and every odd number up to one hundred seventeen.

The eighties row is even. Past one hundred, it hits one hundred two, one hundred four, one hundred six, and stops.

Could a number with three digits land on one hundred eight? One hundred to one hundred nine land only on odd numbers.

And starts from one hundred ten up are already past one hundred eight. Adding digits takes them even higher.

So one hundred eight is the smallest number that gets skipped!

## Recap

When a rule uses digits, group the starts by their tens digit.

Mark where each row begins and ends, then hunt for the gaps between rows.

You have got this!
