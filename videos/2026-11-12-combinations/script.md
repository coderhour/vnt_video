# AMC 8 Core Formula: Combinations

## The formula

Seven friends each shake hands once with everyone else. Seven times six: forty-two handshakes? NO!

There are only twenty-one! My name is Vantee. Picking groups shows up again and again on the AMC 8.

## What it says

When order doesn't matter, a choice is a combination: a team, a group of books, a handshake.

Take four friends: A, B, C and D. How many pairs can we pick?

A with B, A with C, A with D. B with C, B with D. And C with D. Six pairs.

B with A is the same pair as A with B, so we don't count it again.

This count has a name: four choose two. It's written two ways, like this.

The formula: n choose k is k numbers counting down from n, over k numbers counting down to one.

Four choose two: four times three, over two times one. Twelve over two is six. It matches!

It works when you pick k different things from n, order doesn't matter, and nothing repeats.

A count down to one has a name, too. Five times four times three times two times one is five factorial.

So the formula can also be written n factorial, over k factorial times n minus k factorial.

## Why it's true

Why does it work? Let's pick a team of three from five kids: A, B, C, D and E.

First, pretend order matters. Pick a first kid, then a second, then a third.

Five options, then four, then three. Five times four times three: sixty lists.

But a team is just a group. The list A, B, C and the list B, A, C are the same team.

How many lists make one team? Three kids can line up in three times two times one ways: six.

Every team shows up exactly six times. So the sixty lists sort into rows of six.

Sixty over six: ten teams! Five choose three is ten.

In general, the countdown from n counts the lists. And each group shows up k factorial times.

So divide by k factorial. That's our formula!

In factorials, the lists are five factorial over two factorial. Two is five minus three.

The two times one cancels, leaving five times four times three. Divide by three factorial: ten again!

So the formula isn't magic. Count in order, then divide out the repeats.

Pairs come up the most. With k equal to two, the formula is n times n minus one, and then divide by two.

Each friend shakes six hands. Seven times six: forty-two.

But each handshake has two people, so we counted it twice. Forty-two over two: twenty-one handshakes!

## Example 1: the library books

Example one. Ava may take three of eight library books on a trip.

How many different groups of three books can she take?

Which formula? A group of books: order doesn't matter. So it's a choose!

There are eight books, so n is eight. She takes three, so k is three.

Count down three numbers from eight: eight times seven times six. That's three hundred thirty-six.

Divide by three times two times one, six. Three hundred thirty-six over six: fifty-six groups!

If you forget to divide, you'd get three hundred thirty-six. That counts every book in every order.

## Example 2: the committee

Example two is AMC 8-style. A committee of four is chosen from six boys and four girls.

It must have at least two girls. How many committees are possible?

Choices: ninety, one hundred fourteen, one hundred fifteen, one hundred thirty, or one hundred ninety-five.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

At least two girls means two, three or four girls. Separate cases, so we'll add them.

Two girls: four choose two is six. Two boys: six choose two is fifteen.

Girls, then boys: steps in a row, so multiply. Six times fifteen: ninety.

Three girls: four choose three is four. One boy: six options. Four times six: twenty-four.

Four girls: just one way. All four of them, and no boys.

Add the cases: ninety plus twenty-four plus one. One hundred fifteen!

Another way: count all the committees, then take away the bad ones.

All: ten choose four is two hundred ten. No girls: six choose four, fifteen.

One girl: four ways, times six choose three, twenty. That's eighty.

Two hundred ten minus fifteen minus eighty: one hundred fifteen again!

Stop at exactly two girls, and you'd get ninety. Forget the all-girl committee, and you'd get one hundred fourteen.

Take away only the one-girl committees, and you'd get one hundred thirty. Only the no-girl ones, one hundred ninety-five.

## Example 3: triangles from dots

Example three is a challenge. Here are twelve dots in three rows of four, one unit apart.

How many triangles have all three corners on these dots?

Choices: one hundred ninety-six, two hundred, two hundred four, two hundred eight, or two hundred twenty.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

A triangle is just three corners, and order doesn't matter. It's a choose!

Twelve times eleven times ten is one thousand three hundred twenty. Over three times two times one, six: two hundred twenty.

But wait! Three dots in a straight line make no triangle. We must take those away.

Rows first. Each row has four dots, and four choose three is four. Three rows: twelve.

Each column has exactly three dots: one set each. Four columns: four.

Now the slants. This line goes through three dots, up to the right.

There are two going up to the right, and two going down to the right. That's four more.

Any other slant would skip too far. It would need five columns or five rows to hit three dots.

So twelve plus four plus four: twenty sets of three in a line.

Two hundred twenty minus twenty: two hundred triangles!

If you forget the slants, you'd get two hundred four. Take away only the rows, and you'd get two hundred eight.

Take the slants away twice, and you'd get one hundred ninety-six. Two hundred twenty forgets the straight lines.

## Common traps

Pick a president and a vice president from five kids. Swap them, and the jobs change!

So there are five times four: twenty ways. Five choose two is only ten. That counts pairs, not jobs.

Trap two: dividing by k, not k factorial. Sixty lists over three gives twenty teams. Too many!

Three kids line up six ways, not three. Sixty over six: ten teams.

Trap three: picking the must-haves first. At least two girls? Pick two girls, then any two of the other eight.

Four choose two is six. Eight choose two is twenty-eight. Six times twenty-eight: one hundred sixty-eight. Too many!

A committee with three girls gets counted three times: once for each pair you could call the first two.

## Last video's challenge

Before we wrap up: last video's challenge!

At least one blue? Think one minus none. None blue means both are red.

Red first: three over five. Then two reds are left out of four: two over four. Multiply: three over ten.

One minus three over ten is seven over ten. Add two fifths plus two fifths, and you'd get four fifths, too many. The answer is D!

## Your challenge

Now here's your challenge!

A convex polygon has twelve sides. A diagonal joins two corners that are not next to each other. How many diagonals does it have? A, fifty-four. B, sixty. C, sixty-six. D, one hundred eight. Or E, one hundred thirty-two.

Comment your letter below. I'll reveal the answer in the next video!

First ask: does order matter? Then choose wisely. See you next time!
