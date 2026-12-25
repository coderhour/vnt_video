# 10 Kids, One Line: Can They All See? | AMC 10 Counting

## The question

Ten kids line up to watch a magic show.

Three taller kids in front, and you can't see! How many lineups work?

Ten kids of different heights stand in a line, one behind another.

For every kid, at most two of the kids in front of them are taller than them.

How many orders of the ten kids are possible?

Hi, I'm Vantee.

Let's number the kids by height. Kid one is the tallest, and kid ten is the shortest.

At most two means zero, one, or two taller kids in front. Three is too many.

Look at this short line. Kid four has kids one, two, and three in front. Blocked!

But let kid four trade places with kid three, and nobody is blocked.

We want to count every line of ten where nobody is blocked.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: tallest kid first

Welcome back! Let's build the line one kid at a time, starting with the tallest.

Why tallest first? Because then everyone already in line is taller than the new kid.

So a new kid must stand behind zero, one, or two of them. No more.

Kid one starts the line. That's one way.

Kid two can go in front of kid one, or behind. That's two ways, and both are fine.

Say kid two goes in front. Now kid three can go behind nobody, behind one kid, or behind two.

Say kid three goes to the back. Now there are four spots for kid four.

Behind zero, one, or two kids is fine. Behind all three is blocked. So that's three ways.

Say kid four squeezes in right behind kid two. Does that block anybody further back?

No! Kid four is shorter than all of them, and only taller kids count.

Kid five has five spots to look at, but again, only the first three work.

It's the same for kids six through ten. The line grows, but there are always three ways.

So that's one way, then two ways, then three ways for each of the other eight kids.

Is any line counted twice? No. Take kids out, shortest first, and you see the one way it was built.

So we can multiply. Three to the eighth power is eighty-one times eighty-one.

That's six thousand five hundred sixty-one.

Double it, and we get thirteen thousand one hundred twenty-two. Choice A!

## Solution 2: start at the back

Here's another way. Let's fill the spots one at a time, starting at the very back.

The kid at the back has all nine other kids in front.

So who can stand there? Only kid one, two, or three. Kid four would have three taller kids in front.

Say it's kid three. Kid three is in front of nobody, so the others can forget about that spot.

Now move up one spot. Nine kids are left, and it's the same puzzle again.

Only the three tallest kids left can stand there. Here, that's kids one, two, and four.

Keep moving toward the front. Each spot has three choices, while at least three kids are left.

That happens eight times: with ten kids left, nine kids left, all the way down to three.

With two kids left, either one fits, so that's two choices. The last kid takes the front.

Three to the eighth power, times two, times one. That's thirteen thousand one hundred twenty-two again!

When would you pick this one? When you can quickly say who fits in the last spot.

## Common traps

Now the traps. Choice D: fifty-nine thousand forty-nine gives all ten kids three ways.

But the tallest kid has only one way, and the second tallest has only two.

Choice C: thirty-nine thousand three hundred sixty-six is what you'd get if the tallest kid had two ways and the rest had three.

Choice B: nineteen thousand six hundred eighty-three gets the tallest kid right, then uses three ways for the rest.

But when kid two arrives, only kid one is in line. You can't stand behind two kids yet!

Choice E: three million six hundred twenty-eight thousand eight hundred counts every order, with no rule at all.

## Your turn: a variant

Your turn! Six kids of different heights stand in a line, one behind another.

This time, at most three of the kids in front of any kid are taller than that kid. How many orders?

Pause the video, and watch out for the first few kids!

*(Pause and try it: 5 s countdown)*

Add the tallest first. The first three kids have one way, two ways, and three ways.

Kid four can stand behind zero, one, two, or three kids. That's four ways.

Kids five and six get four ways each too, because standing behind four or more is not allowed.

One times two times three is six. Four times four times four is sixty-four.

Six times sixty-four is three hundred eighty-four orders!

## Recap

When a rule counts the taller kids in front, add the kids tallest first.

Then the rule tells you how many spots each new kid can take, and you multiply.

Check the first few kids with care, because they have fewer spots.

Keep that pencil moving!
