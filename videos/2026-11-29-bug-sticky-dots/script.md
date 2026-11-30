# A Bug Dodges Two Sticky Dots | AMC 8-Style Level 5

## The question

How many ways can this bug crawl home without touching a sticky dot?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a bug walks from the point zero, zero to the point five, five.

Each step moves it one unit right or one unit up.

How many of its paths pass through neither the point two, two nor the point three, three?

Twelve, seventy-two, eighty-four, one hundred thirty-two, or one hundred sixty-eight?

Every path takes ten steps: five rights and five ups, in some order.

We want the paths that miss both red dots. Touching even one dot ruins a path.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: take away, add back

Welcome back! Let's count the bad paths and take them away. First, count every path.

A path is a row of ten moves. We just pick which five of the ten spots are ups.

That's ten choose five, which is two hundred fifty-two paths in all.

Now the paths through two, two. Getting there takes two rights and two ups: four choose two, six ways.

From there to five, five takes three rights and three ups: six choose three, twenty ways.

Any start can join any finish. Six times twenty is one hundred twenty paths.

Through three, three it flips: twenty ways to get there, six ways to finish. Also one hundred twenty.

Here's the catch. Some paths touch both dots, and those got taken away twice!

Through both: six ways to two, two. Two ways on to three, three. Then six ways to finish.

Six times two times six is seventy-two paths that touch both dots.

So the bad paths are one hundred twenty plus one hundred twenty, minus seventy-two. That's one hundred sixty-eight.

Take those from all two hundred fifty-two paths. How many safe paths are left?

Eighty-four!

## Solution 2: fill in the grid

Here's a second way, with no subtracting. On each dot, we write how many safe paths reach it.

Dots along the bottom edge and the left edge get a one: there's just one straight way there.

Every other dot adds the dot to its left and the dot below it. The bug came from one of those.

And each sticky dot gets a zero, because no safe path may use it.

Let's fill it, one slanted row at a time. Two. Then three, three. Then four, zero, four.

Next, five, four, four, five. Then six, nine, zero, nine, six.

Fifteen, nine, nine, fifteen. Then twenty-four, eighteen, twenty-four. Then forty-two, forty-two.

And the far corner: forty-two plus forty-two, eighty-four again!

When would you pick this one? When many dots are blocked. Filling the grid never counts twice.

## Common traps

Seventy-two is what you'd get if you counted only the paths through both dots: the add-back.

One hundred thirty-two is what you'd get if you took away the paths through two, two and stopped there.

Twelve is what you'd get if you took away both groups of one hundred twenty and never added anything back.

Two hundred fifty-two minus two hundred forty is twelve. But the seventy-two paths through both got taken away twice.

And one hundred sixty-eight is what you'd get if you stopped at the bad paths, the ones that DO touch a dot.

## Your turn: a smaller trip

Your turn! Same bug, smaller trip: from zero, zero to four, four.

This time it must dodge the points one, one and three, three. How many paths work?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A smaller trip: the answer

All paths: eight steps, four of them ups. Eight choose four is seventy.

Through one, one: two ways there, twenty ways on, so forty. Through three, three: twenty times two, forty again.

Through both: two, then six, then two. Two times six times two is twenty-four.

Seventy minus forty minus forty, plus twenty-four. The safe paths come to…

Fourteen!

## Recap

The big idea: take away the paths through each dot, then add back the paths through both.

A path through both dots gets taken away twice, so it has to come back once.

Draw your own grid, add two sticky dots, and count the safe routes. Have fun exploring!
