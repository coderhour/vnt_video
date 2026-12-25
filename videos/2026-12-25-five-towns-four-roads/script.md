# 5 Towns, 4 Roads: How Many Road Maps? | AMC 10 Counting

## The question

The tempting answer is sixty-five. It's wrong.

One whole shape of road map is hiding. Let's find it!

Join five towns with exactly four two-way roads. Each road joins two of the towns.

You must be able to drive from any town to any other.

In how many ways can the four roads be chosen?

Hi, I'm Vantee.

The towns are all different, so it matters WHICH towns get joined.

Driving through other towns is fine. But where two roads cross on the map, you can't turn.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort by Shape

With no roads yet, we have five separate groups, one for each town.

One road can join two groups into one. So each road removes at most one group.

Going from five groups down to one takes four joins. We can't waste a single road!

A road that closes a loop is wasted. Its two towns were already connected. So, no loops.

Now let's sort the maps by their busiest town, the one with the most roads.

If the busiest town has four roads, it joins all the others. That's a star.

If it has three roads, one town is left over. It must hang off one of those three. That's a fork.

If it has just two roads, and there are no loops, the towns make one long chain.

And if every town had just one road, we'd only have separate pairs. So there are three shapes.

Count the stars first. Any of the five towns can be the middle, so there are five stars.

Next, the chains. Line up the five towns, picking one at a time.

Five times four times three times two times one is one hundred twenty orders.

But read a chain backwards. It has exactly the same roads!

So we counted every chain twice. Half of one hundred twenty is sixty chains.

Now the third shape. This is the hidden one! Let's give each town a job.

The busy town has three roads. We have five choices for it.

The far town is the one not joined to the busy town. That leaves four choices.

The link town sits between them, with three choices. The last two towns join the busy town.

Five times four times three is sixty forks.

Do we cut this in half too? Not at all. Once it's built, we can always tell the busy town from the far one.

Five stars, plus sixty chains, plus sixty forks, make one hundred twenty-five. That's choice E!

## Solution 2: Throw Out the Loops

Let's check it another way. Count ALL the choices, then throw out the bad ones.

Each of the five towns pairs with four others. That counts every pair twice, so ten possible roads.

Pick four roads in order: ten times nine times eight times seven.

But the order doesn't matter, and four roads have twenty-four orders. So divide by twenty-four.

That's two hundred ten choices. The bad ones waste a road, so they're the ones with a loop.

Start with loops of three towns. Choosing three means leaving two out, so there are ten triangles.

The fourth road can be any of the other seven roads. Ten times seven is seventy bad maps.

Could one map hold two triangles? No, that takes at least five roads. So nothing is counted twice.

Now loops of four towns. They use all four roads and leave one town out: five ways.

Say we keep A, B, C and D. Any of three can sit across from A: three loops. Five times three is fifteen.

Seventy plus fifteen is eighty-five bad maps.

Two hundred ten minus eighty-five is one hundred twenty-five. It matches!

Sort by shape when the shapes are few. Count the bad ones when they're easier to list.

## Common Traps

Choice A: sixty. That counts only the chains.

Choice B: sixty-five. That's the chains and the stars, with the forks forgotten.

Choice C: ninety-five. You'd get that if you cut the forks in half too.

Choice D: one hundred twenty. That's the chains and the forks, without the five stars.

## Your Turn: A Variant

Your turn! Now there are four towns and exactly three roads.

You can still drive from any town to any other. In how many ways can the roads be chosen?

Pause here, and draw the shapes first!

*(Pause and try it: 5 s countdown)*

The busiest town has three roads or two. So it's a star or a chain.

There are four stars, one for each middle town.

Four towns have twenty-four orders. Cut that in half, and we get twelve chains.

Four plus twelve is sixteen ways!

Here's a bonus. Sixteen is four times four, and one hundred twenty-five is five times five times five.

Six towns? That's six times six times six times six. It's a famous pattern called Cayley's formula.

## Recap

Find every shape first. Then count the ways to put the towns into each shape.

And always ask: did I count the same map twice?

Keep exploring, and I'll see you next time!
