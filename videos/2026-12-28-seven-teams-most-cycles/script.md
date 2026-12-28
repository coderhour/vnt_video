# Seven Teams, No Ties: The Most Cycles | AMC 10-Style Level 5

## The question

Rock beats scissors, scissors beat paper, paper beats rock. How many cycles can seven teams make?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: seven teams each play every other team once, with no ties.

A group of three teams is a cycle if each one beats exactly one of the other two.

What is the largest possible number of cycles?

Is it seven, twelve, fourteen, twenty-one, or thirty-five?

In a cycle, the three teams beat each other in a circle, just like rock, paper, scissors.

Nobody tells us who wins. We get to choose the results that make the most cycles.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the bosses

Welcome back! First, how many groups of three teams are there in all?

Pick them one at a time: seven times six times five, that's two hundred ten picks.

But each group shows up six times, once per order. Two hundred ten divided by six is thirty-five groups.

Inside any group, the three teams play three games. So there are three wins to share.

If each team gets one win, it's a cycle. If not, someone wins two.

Let's call that team the boss: it beat both others in the group.

Can a group have two bosses? No! Two bosses played each other, and one of them lost.

So every group that's not a cycle has exactly one boss. We want as FEW boss groups as possible.

A team is the boss once for every pair of teams it beat. So let's put a price on each win.

A team's first win makes no pair, so it costs zero boss groups.

Its second win makes one new pair. Its third win pairs up with both earlier wins, so it costs two.

A fourth win would cost three. Each extra win costs more than the last!

How many wins are there? Seven teams play six games each, and every game has two teams.

Seven times six, divided by two, is twenty-one games. So there are twenty-one wins.

Share them out as cheaply as we can: three wins for each team, and no costly fourth wins.

Each team costs zero plus one plus two. That's three boss groups.

Seven teams times three is twenty-one boss groups, and no league can have fewer.

So the most cycles we could get is thirty-five minus twenty-one, which is…

Fourteen!

## Solution 2: build a league

But can all seven teams really win three games each? Let's build that league.

Put the seven teams around a circle, numbered one to seven.

Each team beats the next three teams clockwise, and loses to the three before it.

Walk clockwise around a cycle. Each team beats the next, so each jump is at most three steps.

Three jumps of three or less make at most nine, so they go once around: seven.

With jumps of three or less, seven splits just two ways: one, three, three, or two, two, three.

Spin each shape around the circle: seven spots each. Seven plus seven is fourteen. Same answer!

One league shows that fourteen can happen. The boss count shows that nothing beats it.

## Common traps

Thirty-five counts every group of three. But some groups always have a boss.

Twenty-one is the flip side: what you'd get if you counted the groups with a boss.

Seven is what you'd get if you found only one cycle shape on the circle, like two, two, three.

And the shape one, three, three? That's seven more.

Twelve is what you'd get if two teams won four games, and two teams won only two.

Then the boss groups add up to twenty-three. Thirty-five minus twenty-three is twelve.

That league is possible, but it's not the best. Equal wins give more cycles.

## Your turn: six teams

Your turn! Six teams each play every other team once, with no ties.

What is the largest possible number of cycles now? Careful: the wins can't all be equal.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Six teams: the answer

Groups of three: six times five times four, divided by six. That's twenty groups.

Games: six times five, divided by two. That's fifteen wins to share.

Six first wins cost zero. Six second wins cost one each. That's six boss groups so far.

Three wins are left. They are third wins, so they cost two each. That's six more.

Three teams win three games, and three teams win two. That's twelve boss groups.

Twenty minus twelve is…

Eight cycles!

And the league on screen really has eight, so it can happen.

## Recap

The big idea: count all the groups first, then take away the ones that break the rule.

Each rule-breaker has exactly one boss. Share the wins evenly, and you get the fewest bosses.

You have got this!
