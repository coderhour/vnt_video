# 7 Train Cars, One Dead-End Track | AMC 10 Counting

## The question

Seven train cars, one dead-end track.

Do more arrival orders work, or jam? Guess first!

Hi, I'm Vantee.

Seven railway cars, numbered one to seven, arrive one at a time.

Each car goes straight out, or first onto a dead-end siding.

On the siding, the last car in is the first car out.

The cars must leave in order: one, two, three, up to seven.

For how many arrival orders is this possible?

The siding works like a stack of plates: you can only reach the top one.

There are five thousand forty arrival orders. How many let the cars leave in order?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split by the first car

Let's start small, with three cars and six orders.

Take the order two, three, one. Car two waits on the siding.

Car three can't leave yet, so it goes on top of car two.

Car one leaves. Now car two is next, but it's under car three. Stuck!

The other five orders all work. So three cars give five orders.

Now the big idea: look at the car that arrives first.

Say car four arrives first. It can't leave yet, so it waits on the siding.

Cars one, two and three must all come next, before five, six or seven.

Why? A bigger car would land on top of car four and block it.

So the three small cars come as a group, and they must work on their own.

Then car four leaves, and the three big cars work on their own.

Three small cars, five ways. Three big cars, five ways. Five times five is twenty-five.

Let's build a table of counts, one car at a time.

Zero cars: one way, do nothing. One car: one way. Two cars: two ways.

For four cars, try each first car: one, two, three, then four.

That gives five, two, two and five. Together, fourteen.

Five cars: fourteen, five, four, five, fourteen. That's forty-two.

Six cars: forty-two, fourteen, ten, ten, fourteen, forty-two. That's one hundred thirty-two.

Seven cars: one hundred thirty-two, forty-two, twenty-eight, and twenty-five in the middle.

Then back down: twenty-eight, forty-two, one hundred thirty-two.

Add them up: four hundred twenty-nine. The answer is B!

## Solution 2: IN and OUT moves

Here's a second way: write down the moves.

Going straight out is the same as going in, then out right away.

So every car makes one IN move and one OUT move: fourteen moves in all.

One rule: you can't take a car out of an empty siding.

So at every moment, the OUTs so far never pass the INs so far.

The OUT moves must release cars one, two, three, in order.

Each OUT takes the latest car still waiting, so every IN gets its number.

Example: in, in, out, in, out, out gives the order three, one, two.

So we just count move lists. Turn each one into a path on a grid.

IN is a step right, OUT is a step up. The path never goes above the diagonal.

Each corner gets the sum of the corner to its left and the corner below.

Fill the grid, and the top corner says four hundred twenty-nine again!

Look at the diagonal: one, one, two, five, fourteen. That's our table!

When would you pick this one? When a story has matching in and out steps, like brackets.

## Common traps

Choice A, one hundred thirty-two, is the count for six cars. One car short.

Choice D, one thousand four hundred thirty, is the count for eight cars.

Choice E, three thousand four hundred thirty-two, counts every grid path, even ones above the diagonal.

Choice C, five hundred seventy-two, is not in our table for any number of cars.

## Your turn: a variant

Your turn! Six cars, the same siding, and car three arrives first.

How many arrival orders work?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

Car three stays on the siding, so cars one and two come next. Two cars, two orders.

Then cars four, five and six work on their own. Three cars, five ways.

Two times five: ten orders. Did you get it?

## Recap

So, back to our guess: only four hundred twenty-nine of five thousand forty orders work. Most jam!

The big idea: the first car splits the rest into two smaller puzzles of the same kind.

Solve the small ones first, and build up.

Keep exploring, and I'll see you next time!
