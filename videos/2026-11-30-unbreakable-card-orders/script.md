# Six Cards, No Clean Break: How Many? | AMC 10-Style Level 5

## The question

The tempting answer is three hundred forty-eight. It's wrong, and here's the trap.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: six cards, numbered one to six, are laid in a row.

How many orders have NO k, from one to five, with this property:

the first k cards are exactly the cards one through k, in some order?

Choice A, three hundred forty-eight. Choice B, four hundred fifty-five.

Choice C, four hundred sixty-one. Choice D, four hundred sixty-seven.

Or choice E, six hundred.

Look at three, one, two, five, six, four. The first three cards are one, two and three.

So we could cut the row right there. Let's call that a clean break.

A break needs cards on both sides, so k stops at five.

We want orders with no clean break at all. Let's call them unbreakable.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split at the first break

Welcome back! Let's count the opposite: orders WITH a break. Then take them from seven hundred twenty.

One order can have several breaks. So let's sort each order by its FIRST break.

Say the first break comes after three cards. Those three cards are one, two and three.

They can't have a break of their own, or that break would come first.

So the left part is an unbreakable row of three. The right part can be in any order.

So we need unbreakable counts for shorter rows. Let's make a table.

One card: there's nowhere to cut, so it counts. That's one.

Two cards: only two, one works. That's one.

Three cards: two, three, one, then three, one, two, and three, two, one. That's three.

For four cards, take all twenty-four orders, and remove each first-break group.

First break after one card: the other three go in any order. That's six.

After two cards: one way on the left, two on the right. That's two.

After three cards: three ways on the left, one on the right. That's three.

Twenty-four minus six, minus two, minus three, leaves thirteen.

Five cards, same rule: one hundred twenty, minus twenty-four, six, six and thirteen, gives seventy-one.

Now six cards. Each group is the left count times the orders on the right.

After one card: one times one hundred twenty. After two: one times twenty-four.

After three: three times six is eighteen. After four: thirteen times two is twenty-six.

The last group, after five cards: seventy-one times one. The five groups add up to two hundred fifty-nine.

Seven hundred twenty minus two hundred fifty-nine is four hundred sixty-one. That's choice C!

## Solution 2: inclusion-exclusion

Here's a second way, with no table. Pick some places and demand a break at each one.

Breaks after two and after four make three pairs. Each pair shuffles inside: two times two times two is eight.

One break, at each of the five places, gives these totals. They add to three hundred seventy-two.

Two breaks make three pieces: sizes one, one, four in three ways, and one, two, three in six ways.

Three times twenty-four, plus six times twelve, plus eight for two, two, two, is one hundred fifty-two.

Three breaks: one, one, one, three in four ways, and one, one, two, two in six ways. That's forty-eight.

Four breaks leave one pair, in five spots. That's ten. And five breaks leave just one order.

Signs flip: seven hundred twenty, minus three hundred seventy-two, plus one hundred fifty-two,

minus forty-eight, plus ten, minus one. That's four hundred sixty-one again!

When would you pick this one? As a check: no table, just careful lists.

## Common traps

Choice A, three hundred forty-eight, subtracts the one-break totals and stops.

But one, two, three, four, five, six has all five breaks. It got subtracted five times!

Choice E, six hundred, only removes the orders that start with card one.

It misses later breaks, like in two, one, three, four, five, six.

Choice B, four hundred fifty-five, is what you'd get by dropping one six in the five-card step.

Choice D, four hundred sixty-seven, is what you'd get by writing two times six, not three times six, for the after-three group.

Each slip moves the end by six: seventy-seven instead of seventy-one, or twelve instead of eighteen.

## Your turn: exactly one break

Your turn! Same six cards, same clean breaks.

How many orders have EXACTLY one clean break?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Exactly one break: the answer

Say the only break comes after k cards. The left part can't have a break of its own.

The right part can't either. A break inside it would be a second break of the whole row.

So both parts are unbreakable. Multiply the two counts from our table.

Seventy-one, plus thirteen, plus three times three, plus thirteen, plus seventy-one, is one hundred seventy-seven!

## Recap

When an order can break in several places, sort it by its FIRST break.

The part before that break is a smaller unbreakable row, so each count uses the smaller ones.

Build the table from small to big. Keep exploring, and I'll see you next time!
