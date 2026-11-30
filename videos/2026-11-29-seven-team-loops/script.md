# Seven Teams, Three Wins Each: How Many Loops? | AMC 8-Style Level 5

## The question

Rock beats scissors, scissors beat paper, paper beats rock. How many loops like that?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: seven teams each play every other team once, with no ties.

Every team wins exactly three games.

A group of three teams is a loop if each one beat exactly one of the other two.

How many loops are there? Seven, twelve, fourteen, twenty-one, or thirty-five?

Each team plays six games, so it wins three and loses three.

In a loop, the three teams beat each other in a circle, just like rock, paper, scissors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the bosses

Welcome back! First, how many groups of three teams are there in all?

Pick them one at a time: seven times six times five, that's two hundred ten picks.

But each group shows up six times, once per order. Two hundred ten divided by six is thirty-five groups.

Inside any group, the three teams play three games. So there are three wins to share.

If each team gets one win, it's a loop. If not, someone wins two.

Let's call that team the boss: it beat both others in the group.

Can a group have two bosses? No! Two bosses played each other, and one of them lost.

So every group that's not a loop has exactly one boss.

Now count the non-loops by their boss. Take one team. It beat exactly three teams.

To be the boss of a group, it picks two of those three. That's three ways.

Seven teams, three groups each: seven times three, twenty-one groups that are not loops.

So the loops are thirty-five minus twenty-one, which is…

Fourteen!

## Solution 2: build a league

Let's see those loops. Put the seven teams around a circle, numbered one to seven.

Each team beats the next three teams clockwise, and loses to the three before it.

Every team wins three, so it fits. Our first way shows any such league gives the same count.

Walk clockwise around a loop. Each team beats the next, so each jump is at most three steps.

Three jumps of three or less make at most nine, so they go once around: seven.

With jumps of three or less, seven splits just two ways: one, three, three, or two, two, three.

Spin each shape around the circle: seven spots each. Seven plus seven is fourteen. Same answer!

When would you pick this one? As a check: build one example league, and spot the pattern.

## Common traps

Thirty-five counts every group of three. It forgets to remove the groups that aren't loops.

Twenty-one is the flip side: what you'd get if you counted the groups with a boss, the non-loops.

Seven is what you'd get if you found only one loop shape on the circle, like two, two, three.

And the shape one, three, three? That's seven more.

Twelve is what you'd get if two teams won four games, and two teams won only two.

Then the boss groups add up to twenty-three. Thirty-five minus twenty-three is twelve.

But in this league, every team wins exactly three.

## Your turn: nine teams, four wins each

Your turn! Nine teams each play every other team once, with no ties.

Every team wins exactly four games. How many loops are there now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Nine teams: the answer

Groups of three: nine times eight times seven, divided by six. That's eighty-four groups.

Each team beat four teams. Picking two of those four gives six groups where it's the boss.

Nine teams times six is fifty-four non-loops. Eighty-four minus fifty-four is…

Thirty loops!

## Recap

The big idea: count all the groups first, then take away the ones that break the rule.

Count the rule-breakers by their boss. Each rule-breaker has exactly one boss.

Play a round of rock, paper, scissors with a friend, and spot the loop. Game on!
