# Five People, Ten Coin Flips: Is the Party Connected? | AMC 10-Style Level 5

## The question

Six friendships, five people, and someone can still be left out!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: five people are at a party.

Each of the ten pairs is friends with chance one over two, each pair on its own.

The party is connected if any two people are joined by a chain of friends.

What is the probability that the party is connected?

Choice A: forty-five over sixty-four. Choice B: ninety-one over one hundred twenty-eight. Choice C: twenty-three over thirty-two.

Choice D: three over four. Choice E: fifty-five over sixty-four.

Let's draw the people as dots, with a green line for every pair of friends.

Connected, or linked, means green paths reach from anyone to anyone, even in several steps.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The big idea: one person's group

Welcome back! Ten pairs, each friends or not: two to the tenth, or one thousand twenty-four patterns.

Each pattern is equally likely. Let's count the ones where the friends split.

Split means not linked: someone can't be reached. So linked is the total minus split.

Our strategy: look at Ava's group, everyone she can reach along green lines.

If the friends split, her group leaves someone out. No green line goes from it to the outside.

So we choose her group, link it inside with green, and let the pairs outside be anything.

That needs the linked counts for smaller groups. Let's build a table, starting small.

## Build a table from small parties

One person or two people: one linked pattern each, since two people must be friends.

Three people, eight patterns. Ava alone: the last pair is free, two ways. Ava plus one friend: two ways.

That's four split, so four are linked: all three green lines, or any two of them.

Four people have six pairs, so sixty-four patterns. Ava alone: three free pairs outside, eight ways.

Ava plus one: three choices, and one free pair outside, two ways. Six patterns.

Ava plus two: three choices, times four linked. Twelve patterns.

Eight, six and twelve make twenty-six split, so thirty-eight are linked.

## Solution 1: all five people

Now all five. Ava alone: the other four make six free pairs. Two to the sixth: sixty-four.

Ava plus one: four choices, and three free pairs outside, eight ways. Thirty-two.

Ava plus two of the other four: six choices, times four linked, times two outside. Forty-eight.

Ava plus three: four choices for who is left out, times thirty-eight linked. One hundred fifty-two.

Add them up: two hundred ninety-six patterns where the friends split.

Take them from one thousand twenty-four: seven hundred twenty-eight are linked. The probability is

ninety-one over one hundred twenty-eight! Choice B.

## Solution 2: sort by group sizes

Another way: treat everyone the same, and sort the split patterns by their group sizes.

Groups of four and one: five choices for who is alone, times thirty-eight linked. One hundred ninety.

Groups of three and two: ten ways to pick the pair, times four linked. Forty.

Groups of three, one and one: ten ways to pick the three, times four linked. Forty again.

Groups of two, two and one: five choices for who is alone, then three ways to pair up the rest. Fifteen.

Just one pair of friends: ten ways. No friends at all: one way.

They add to two hundred ninety-six again! So the answer is the same.

When would you pick this way? For a small party, or to check the first way.

## Common traps

Now the traps. Choice E, fifty-five over sixty-four, is what you'd get if you forgot Ava plus three.

You'd count only one hundred forty-four split. But one left-out person still breaks the party!

Choice A, forty-five over sixty-four, is what you'd get with forty linked patterns for four people.

Choice C, twenty-three over thirty-two, is what you'd get with thirty-six. The right count is thirty-eight.

A slip there gets multiplied by four, so check the small rows of the table first.

Choice D, three over four, is a nice round guess. It needs seven hundred sixty-eight linked patterns, not seven hundred twenty-eight.

## Your turn: a variant

Your turn! Four people: Ava, Ben, Cal and Dot. Ava and Ben are definitely NOT friends.

The other five pairs are friends with chance one over two. What's the chance the party is connected?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The variant: worked answer

Five free pairs make thirty-two patterns. Ava alone: three free pairs outside, eight ways.

Ava plus one: Cal or Dot, two choices, and one free pair outside, two ways. Four patterns.

Ava, Ben and one more: only a chain through the third links them. Cal or Dot: two patterns.

Ava, Cal and Dot, with Ben left out: four linked patterns, straight from our table.

That's eighteen split, so fourteen are linked. Fourteen over thirty-two is

seven over sixteen!

## Recap

The big idea: to count linked patterns, take away the split ones, sorted by one person's group.

Each group is linked inside and cut off outside, so small parties build up to big ones.

See you at the next one!
