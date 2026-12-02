# Friends or Enemies: Can Both Link Everyone? | AMC 10-Style Level 5

## The question

Six people, friends or enemies by coin flips.

Surprise: they can't both split.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: six people are at a party.

Each of the fifteen pairs is friends with chance one over two, or else enemies, each pair on its own.

What is the probability that any two people are joined by a chain of friends,

and also any two people are joined by a chain of enemies?

Choice A: three hundred seventy-nine over two thousand forty-eight. Choice B: six hundred forty-five over two thousand forty-eight.

Choice C: twenty-seven over sixty-four. Choice D: six hundred forty-five over one thousand twenty-four. Choice E: one thousand six hundred sixty-nine over two thousand forty-eight.

Let's draw the people as dots: a green line for friends, a purple line for enemies.

We want BOTH: green paths reach from anyone to anyone, and purple paths do too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The big idea: one side always links

Welcome back! Let's check that surprise. Suppose the friends do NOT link everyone.

Then the friends split into groups. Inside each group, green paths connect everyone.

Take two people in different groups. Could they be friends? No! Then they'd be in the same group.

So every pair across two groups is enemies. Purple lines join every group to every other group.

Two people in one group? Both are enemies of anyone outside, so a two-step purple path joins them.

Swap the colors, and it works the same way: if the enemies split, the friends link everyone.

So the friends and the enemies can never BOTH be split. At least one side always links.

## Count the split patterns

Now we count. Fifteen pairs, two colors each: two to the fifteenth, or thirty-two thousand seven hundred sixty-eight patterns.

Each pattern is equally likely. Let's count the ones where the friends split.

Our strategy: look at Ava's group, everyone she can reach along green lines.

If the friends split, her group leaves someone out. Every line from it to the outside is purple.

So we choose her group, link it inside with green, and color the pairs outside any way.

That needs the linked counts for smaller groups. Let's build a table, starting small.

One person or two people: one linked pattern each, since two people must be friends.

Three people, eight patterns. Ava alone: the last pair is free, two ways. Ava plus one friend: two ways.

That's four split, so four are linked: all three green lines, or any two of them.

Four people, sixty-four patterns. The split ones: eight, six and twelve, so thirty-eight are linked.

Five people, one thousand twenty-four patterns. Same recipe: two hundred ninety-six split, seven hundred twenty-eight linked.

Now all six. Ava alone: the other five make ten free pairs. Two to the tenth: one thousand twenty-four.

Ava plus one: five choices, and six free pairs outside, sixty-four ways. Three hundred twenty.

Ava plus two more: ten choices, times four linked, times eight outside. Three hundred twenty again.

Ava plus three: ten choices, times thirty-eight linked, times two. Seven hundred sixty.

Ava plus four: five choices, times seven hundred twenty-eight linked. Three thousand six hundred forty.

Add them up: six thousand sixty-four patterns where the friends split.

## Solution 1: cross out the bad patterns

Friends and enemies are equally likely, so the enemies split in six thousand sixty-four patterns too.

No pattern has both splits, so we cross out twice six thousand sixty-four: twelve thousand one hundred twenty-eight.

That leaves twenty thousand six hundred forty good patterns. Divide by the total. The probability is

six hundred forty-five over one thousand twenty-four! Choice D.

## Solution 2: add the chances

Another way: let P be the chance the friends link everyone. The enemies link with chance P too.

At least one side always links. So P plus P equals one, plus the chance that both link.

The friends link in twenty-six thousand seven hundred four patterns. Two P minus one gives the same answer!

When would you pick this way? When two events can never both fail.

## Common traps

Now the traps. Choice E, one thousand six hundred sixty-nine over two thousand forty-eight, is the chance the friends link.

It forgets the enemies! We need both sides linked at the same time.

Choice A, three hundred seventy-nine over two thousand forty-eight, is the chance the friends split: six thousand sixty-four over the total.

Choice C, twenty-seven over sixty-four, is what you'd get if you stopped the table at five people.

Two times seven hundred twenty-eight, over one thousand twenty-four, minus one, is twenty-seven over sixty-four. Right method, wrong party!

Choice B, six hundred forty-five over two thousand forty-eight, is half the answer: what you'd get if you halved it at the end.

## Your turn: four people

Your turn! Four people, same coin flips. What's the chance both colors link everyone?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four people: the answer

Our table says thirty-eight of sixty-four patterns link the friends. Two P minus one: seventy-six over sixty-four, minus one.

That's twelve over sixty-four, which is three over sixteen!

Check: linking four people takes at least three lines. Six pairs, so each color gets exactly three. Three lines that link four people make a star or a chain, nothing else.

A star leaves its center with no purple line. But a chain's purple lines form a chain too!

Twenty-four orders, halved for reading backwards: twelve chains. Twelve over sixty-four again!

## Recap

The big idea: when two events can never both fail, both happen with chance: the sum minus one.

And to count linked patterns, split off one person's group, and build up from small parties.

See you at the next one!
