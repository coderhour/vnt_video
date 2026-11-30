# Grandma's Round-Table Candy Rule | AMC 8-Style Level 5

## The question

Grandma's round-table rule: two neighbors can't both get zero candies. Count the ways before I do!

Hi, I'm Vantee.

Today's AMC 8-style puzzle: four kids sit around a round table and share eight identical candies.

A kid may get none, but no two kids sitting next to each other may both get none.

In how many ways can the candies be shared? One hundred nineteen, one hundred twenty-six, one hundred thirty-three, one hundred thirty-seven, or one hundred sixty-five?

Identical candies means only the amounts matter: how many each kid gets, not which candies.

Each kid has two neighbors, one on each side. The kid across the table is not a neighbor.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count by who gets zero

Welcome back! Let's sort the shares by which kids get zero.

Can two kids get zero? Only if they sit across the table. Side by side breaks the rule.

Three kids with zero? Then two of them are always neighbors. Not allowed.

Case one: nobody gets zero. Every kid gets at least one candy.

Line up the eight candies. There are seven gaps between them.

Pick three gaps to cut. The four pieces go to the kids, in order around the table.

Seven choices for a cut, then six, then five.

But the same three cuts can come in three times two times one, six orders. So divide by six.

Two hundred ten over six: thirty-five ways.

Case two: exactly one kid gets zero. Any of the four kids could be that one.

That kid's two neighbors both get candy, so the rule is safe. The other three share all eight.

Each of the three gets at least one. Seven gaps again, but now we pick two cuts. Two cuts come in two orders.

Seven times six over two is twenty-one. Four kids times twenty-one shares is eighty-four.

Case three: two kids across the table get zero. Top and bottom, or left and right: two pairs.

The other two kids share all eight: one and seven, two and six, all the way to seven and one.

That's seven ways for each pair, and two times seven is fourteen.

Add the three cases: thirty-five plus eighty-four plus fourteen makes…

One hundred thirty-three!

## Solution 2: count all, take away the bad

Here's another way: count every share, then take away the ones that break the rule.

With no rule, put the eight candies and three dividers in a row. That's eleven spots.

Choose which three spots hold dividers: eleven times ten times nine over six, one hundred sixty-five.

Bad shares with two zeros: those two kids sit side by side. Four neighbor pairs, seven ways each, twenty-eight.

Bad shares with three zeros: one kid takes all eight. That's four more.

One hundred sixty-five minus twenty-eight minus four is one hundred thirty-three. Same answer!

When would you pick this one? When the bad cases are few and easy to list.

## Common traps

One hundred sixty-five comes from ignoring the rule, so every share counts, even neighbors both with zero.

One hundred nineteen is what you'd get if you skipped two zeros across the table: thirty-five plus eighty-four.

One hundred twenty-six is what you'd get if you counted only one pair across: thirty-five plus eighty-four plus seven.

Remember, four kids at a round table make two pairs across: top and bottom, and left and right.

One hundred thirty-seven is what you'd get if you also let one kid take all eight: one hundred thirty-three plus four.

But then the other three kids all get zero, and two of them sit side by side.

## Your turn: six candies

Your turn! Same table, same four kids, same rule. But now there are just six identical candies.

In how many ways can they be shared?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Six candies: the answer

Nobody gets zero: five gaps, three cuts. Five times four times three over six is ten ways.

One kid gets zero: five gaps, two cuts, ten shares. Four kids times ten is forty.

Two kids across get zero: the other two share six, one and five up to five and one. Five ways, times two pairs, is ten.

Ten plus forty plus ten makes…

Sixty ways!

## Recap

The big idea: sort the shares by who gets zero. Everyone else gets at least one.

Count every allowed case with gaps and cuts, then add the cases up.

Try Grandma's rule at your next snack time: no two empty neighbors! Enjoy the candy!
