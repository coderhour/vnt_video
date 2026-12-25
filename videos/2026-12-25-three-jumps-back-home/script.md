# 3 Jumps Back to Start: How Many Functions? | AMC 10 Counting

## The question

Forty-six thousand functions, one rule.

Do over one hundred survive, or fewer?

Here's the AMC 10-style question. Take functions f from the set one to six, to itself.

How many of them satisfy f of f of f of x equals x, for every x?

Choice A: forty-one. Choice B: seventy-two. Choice C: eighty.

Choice D: eighty-one. Choice E: one hundred twenty-one.

Hi, I'm Vantee.

A function gives each number one output, and numbers may share. That's six choices, six times.

Our rule says: do f three times, and every number is back where it started.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count the loops

Welcome back! Let's draw f as arrows. Each number sends one arrow to its output.

Doing f three times means three jumps along the arrows. The third jump must land back home.

Let's start at number one. If it points to itself, every jump stays home. That works!

What if it leaves? Say one jumps to two. Where can two go next?

If number two goes back to one, the third jump lands on two. Not home!

If two points to itself, we're stuck on two. Not home!

So two must go to a NEW number, say three. And three must point back home, to one.

That's a loop of three! So every number stays put, or sits in a loop of three.

Can five jump into this loop from outside? No. It would keep circling, and never get back to five.

And each number has just one arrow out, so two different loops can't share a number.

Now let's count by loops. Six numbers have room for zero, one, or two loops.

No loops: everyone stays put. That's just one function.

One loop: we choose three numbers. Six choices, then five, then four. That's one hundred twenty.

But the same three numbers can be picked in six orders. So divide by six: twenty groups.

Each group can loop two ways: around, or backward. Twenty times two is forty.

Two loops: split the six numbers into two teams of three. Which two join number one?

Five choices, then four, makes twenty. But order doesn't matter, so that's ten splits.

Each team loops two ways. Ten times two times two is forty. That ties with one loop!

One plus forty plus forty is eighty-one. The answer is D!

So fewer than one hundred survive. Did you guess it?

## Solution 2: Follow number one

Here's a slicker way. Start with tiny sets, and only ask what number one does.

With one or two numbers, there's no room for a loop. Everyone stays put: one function.

With three numbers, all stay put, or they make one loop, two ways. Three functions.

With four numbers, say number one stays put. The other three have three ways.

Or it loops: three choices for its arrow, then two for the next. The last number stays put.

Three plus six is nine.

With five numbers, if number one stays, the other four have nine ways.

If it loops, there are four times three loops, and one way for the last two. Nine plus twelve is twenty-one.

With six numbers, if number one stays, the other five have twenty-one ways.

If it loops, there are five times four loops, times three ways for the last three. That's sixty.

Twenty-one plus sixty is eighty-one again!

When would you pick this one? When the set gets bigger, because old rows do the work.

## Common traps

Choice A is forty-one. It stops after one loop, but two loops can fit side by side.

Choice C, eighty, forgets the quiet function, where everyone stays put.

Choice E, one hundred twenty-one, counts twenty splits instead of ten.

But picking one, two, three leaves four, five, six. Picking four, five, six gives the same split!

Choice B, seventy-two, is what you'd get in our second way if you lost a case.

Number one loops: sixty. It stays, and number two loops: twelve. If both stay: nine more!

## Your turn: a variant

Your turn! Same rule, but now f goes from the set one to seven, to itself. How many functions?

Pause and work it out, then comment what you got!

*(Pause and try it: 5 s countdown)*

No loops: one way. One loop: seven times six times five, over six, is thirty-five groups.

Two ways around each makes seventy.

Two loops: pick who stays put, seven ways. The other six make forty, like before.

Seven times forty is two hundred eighty.

One plus seventy plus two hundred eighty is three hundred fifty-one!

## Recap

Remember: if three jumps bring everyone home, each number stays put or sits in a loop of three.

So count by the number of loops, and never count the same split twice.

You have got this!
