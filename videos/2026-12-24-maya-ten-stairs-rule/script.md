# 10 Stairs, No Back-to-Back Big Moves | AMC 8 Counting

## The question

Ten stairs, and Maya can't make two big moves back to back.

Here's an AMC 8-style puzzle. Maya climbs ten steps. Each move, she goes up one step or two steps.

But she never makes a two-step move right after another two-step move.

In how many different ways can she climb the stairs? Here are the choices.

Hi, I'm Vantee.

Let's call a one-step move a single, and a two-step move a double.

Singles in a row are fine. Doubles in a row are not. And order matters.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: look at the last move

Welcome back! On each step, let's write how many ways there are to reach it.

Look at the last move. If it's a single, Maya came from one step below.

If it's a double, look one move further back. That move can't be a double too.

So past step two, it was a single, then a double. She came from three steps below.

That's our rule: add the count one step below and the count three steps below.

The ground gets a one. Step one has one way. Step two has two ways: two singles, or one double.

Step three: two plus one is three. Step four: three plus one is four.

Step five: four plus two is six. Step six: six plus three is nine.

Step seven: nine plus four is thirteen. Step eight: thirteen plus six is nineteen.

Step nine: nineteen plus nine is twenty-eight.

One more! Step ten is twenty-eight plus thirteen. That makes...

Forty-one ways! Choice B.

## Solution 2: sort by doubles

Let's check it another way, by sorting the climbs by how many doubles they use.

No doubles: one way. One double and eight singles: nine spots for the double, so nine ways.

Two doubles leave six singles. Six singles in a row make seven gaps, counting both ends.

Each double needs its own gap. Seven choices, then six, is forty-two.

But the two doubles look the same, so each climb got counted twice. Half of forty-two is twenty-one.

Three doubles leave four singles, and those make five gaps. Fill three, and leave two empty.

Pick the two empty gaps: five times four is twenty, and half of that is ten.

Four doubles leave two singles. That's only three gaps, not enough. Five doubles leave no singles at all.

One plus nine plus twenty-one plus ten is forty-one. Same answer!

## Common traps

Choice E, eighty-nine, forgets the rule. It counts every climb of ten steps.

Without the rule, you add the two counts just below. Steps eight, nine and ten get thirty-four, fifty-five and eighty-nine.

So choice C, fifty-five, is what you'd get if you forgot the rule and stopped at step nine.

And choice A, thirty-four, is what you'd get if you stopped at step eight.

Choice D, sixty-four, is what you'd get if you forgot the rule and split at step five: eight times eight.

Without the rule, five steps can be climbed eight ways. But this also misses climbs that jump over step five.

## Your turn: eleven stairs

Your turn! Now Maya climbs eleven steps, with the same moves and the same rule. How many ways?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Eleven steps: the answer

No need to start over. Just add one more step to our counts.

One step below is step ten, with forty-one ways. Three steps below is step eight, with nineteen.

Forty-one plus nineteen is...

Sixty ways!

## Recap

The big idea: ask what the last move was, and where it came from.

If a move has a rule about the move before it, look back one move more.

You made it to the top! Keep climbing, and I'll see you next time!
