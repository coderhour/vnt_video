# Clock Digits in Increasing Order | AMC 8-Style Level 5

## The question

Six, seven, eight, nine goes up. But sixty-seven o'clock isn't a time!

A twenty-four hour clock shows every time from midnight to twenty-three fifty-nine.

How many times show four digits in strictly increasing order, like zero one twenty-three, or fourteen fifty-nine?

Is it fifty, seventy-eight, eighty-four, eighty-seven, or two hundred ten?

Hi, I'm Vantee.

Strictly increasing means each digit is bigger than the one before. No ties, so eleven twenty-three is out.

And it must be a real time: hours up to twenty-three, minutes up to fifty-nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: cases by first digit

Welcome back! Our strategy: split into cases by the first digit.

Hours stop at twenty-three, so the first digit is zero, one or two.

Case zero. The other three digits must climb, so they come from one to nine.

The third digit starts the minutes, so it's at most five.

Let's sort by that third digit. Say it's a four.

In front of it, the hour ends in one, two or three. Three choices.

After it, the last digit is five, six, seven, eight or nine. Three times five is fifteen.

Same way, a third digit of two, three or five gives one times seven, two times six, and four times four.

Seven, twelve, fifteen and sixteen. Together that's fifty!

Case one. The second digit must be bigger than one, so the hour is twelve or more.

But from hour fifteen on, the minutes would have to start above five. That leaves twelve, thirteen and fourteen.

Hour twelve: minutes start with three, four or five. That's six, five or four endings: fifteen.

Hour thirteen: minutes start with four or five. Five plus four endings, nine. Hour fourteen: fifty-six to fifty-nine, just four.

Fifteen plus nine plus four is twenty-eight.

Case two. The second digit must be bigger than two, but hours stop at twenty-three. Only hour twenty-three!

Its minutes start with four or five, giving five plus four endings: nine.

Fifty plus twenty-eight plus nine is eighty-seven! Choice D.

## Solution 2: focus on the third digit

Here's a second way. Focus on the third digit, the first digit of the minutes.

It needs two smaller digits in front, and it's at most five. So it's two, three, four or five.

For each one, count the real hours in front, times the endings after.

For a two, the only hour is zero one, times seven endings. Seven.

With a three: zero one, zero two and twelve. Three hours times six endings is eighteen.

With a four: pick two of zero, one, two, three. Six hours, times five endings, is thirty.

With a five: two of zero to four make ten pairs. But the hours twenty-four and thirty-four don't exist!

So eight hours, times four endings, is thirty-two. And seven, eighteen, thirty, thirty-two make eighty-seven again!

When would you pick this one? When one digit is squeezed from both sides.

## Common traps

Choice A, fifty, is just the zero case. It forgets the hours that start with one or two.

Choice B, seventy-eight, is fifty plus twenty-eight. That's what you'd get if you missed the hour twenty-three.

Choice C, eighty-four, counts only the zero case, and forgets that minutes start with five or less.

Those would add five times three, six times two, and seven times one: thirty-four more. Fifty plus thirty-four!

Choice E, two hundred ten, sorts any four different digits. But six, seven, eight, nine isn't a time!

Picking four digits one by one gives ten times nine times eight times seven ways.

Each set comes up four times three times two times one ways, so divide. That's two hundred ten.

## Your turn: a 12-hour clock

Your turn! A twelve-hour clock has no zero in front. It shows one twenty-three, not zero one twenty-three.

How many of its times, from one o'clock to twelve fifty-nine, have digits in strictly increasing order?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## 12-hour clock: the answer

Hours one to nine show three digits. That's our zero case, with the zero dropped. Fifty!

Hours ten and eleven fail, since their second digit isn't bigger than the first.

Hour twelve gives six plus five plus four, fifteen, like before. Fifty plus fifteen is sixty-five!

## Recap

The big idea: split into cases by the first digit. Each case limits the digits after it.

And check both limits: minutes start with five or less, and hours stop at twenty-three.

Now go spot a time with rising digits on a real clock. See you soon!
