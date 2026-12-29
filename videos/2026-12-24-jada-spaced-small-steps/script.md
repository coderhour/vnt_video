# Two Small Steps in a Row? Not Allowed! | AMC 8 Counting

## The question

Eight stairs, and Jada can't take two small steps in a row.

Here's an AMC 8-style puzzle. Jada climbs eight steps. Each move, she goes up one step or two steps.

She never makes a one-step move right after another one-step move.

In how many ways can she reach the top? Here are the choices.

Hi, I'm Vantee.

Let's call a one-step move a single, and a two-step move a double.

Doubles in a row are fine. Singles in a row are not. And order matters.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by singles

Welcome back! Let's sort the climbs by how many singles they use.

Doubles cover an even number of steps, and eight is even. So the number of singles is even too.

No singles: four doubles in a row. That's one way.

Two singles cover two steps, so three doubles cover the other six.

Put the three doubles in a row. They make four gaps: two at the ends, and two in between.

Put at most one single in each gap. Then a double always keeps the singles apart.

Now pick two gaps. Four choices for the first, then three for the second. That's twelve.

But gap one then gap two is the same pair as gap two then gap one. So take half: six ways.

What about four singles? They leave room for just two doubles, and two doubles make only three gaps.

Four singles can't fit in three gaps. With more singles, there are even fewer gaps.

So add the groups: one plus six is...

Seven ways! Choice C.

## Solution 2: count step by step

Here's another way. On each step, write how many ways reach it.

If her last move is a double, she came from two steps below.

Past step one, a last single has a double just before it. So she came from three steps below.

That means: add the count two steps below and the count three steps below.

The ground gets a one. Step one has one way. Step two has just one way too: a double.

Step three: one plus one is two. Step four: one plus one is two again.

Step five: two plus one is three. Step six: two plus two is four.

Step seven: three plus two is five. Step eight: four plus three is seven. Same answer!

## Common traps

Choice E, thirty-four, forgets the rule. It counts every climb of eight steps.

Choice B, six, leaves out the climb with four doubles. It has no singles, so it follows the rule!

Choice D, thirteen, is what you'd get if you forgot to take half: one plus twelve.

That counts every climb with two singles twice.

Choice A, five, is what you'd get if you stopped one step too early. That's the count for step seven.

## Your turn: ten stairs

Your turn! Now Jada climbs ten steps, with the same moves and the same rule. How many ways?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Ten steps: the answer

Ten is even, so the number of singles is even again. No singles: one way.

Two singles and four doubles: pick two of five gaps. Five times four is twenty, and half of that is ten.

Four singles and three doubles: four gaps, and each gap gets a single. One way.

Six or more singles leave two doubles at most. Not enough gaps! One plus ten plus one is...

Twelve ways!

## Recap

The big idea: to keep things apart, line up the other things first.

Then drop the ones you're keeping apart into different gaps.

Take big steps today, and I'll see you next time!
