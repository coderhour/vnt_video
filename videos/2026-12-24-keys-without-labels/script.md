# 5 Keys, 5 Locks: How Many Tries? | AMC 8-Style Level 4

## The question

Five keys, five locks, and no labels. How bad can it get?

Hi, I'm Vantee.

Here's an AMC 8-style puzzle. Each of five keys opens exactly one of five locks.

No two keys open the same lock. A try means putting one key in one lock.

What is the fewest tries that are sure to be enough to match every key to its lock?

Five, ten, fifteen, twenty, or twenty-five?

Each try tells us one thing: this key fits this lock, or it doesn't.

The goal is to know which lock each key opens.

Sure to be enough means our plan must work even with terrible luck.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one key at a time

Welcome back! Let's take one key at a time, and imagine the worst luck.

The first key could fail in one lock, then a second, a third and a fourth.

Do we need to test the fifth lock? No! It's the only one left, so it must be the match.

So the first key needs at most four tries. Now set that key and its lock aside.

The second key has four locks left. After three misses, the last lock is known.

The third key needs at most two tries, and the fourth key needs at most one.

The fifth key has just one lock left. That takes zero tries!

Now add them up: four plus three plus two plus one plus zero.

So the fewest tries that are sure to be enough is

Ten tries!

## Solution 2: count pairs of keys

Could a smarter plan promise fewer? Let's think about pairs of keys.

Say our luck is awful: a try works only when we already knew it would.

So only the misses teach us anything.

Pick any two keys. Suppose we never tested either one in the other's lock.

Then those two could trade locks, and every miss would still make sense. We can't be sure!

So every pair needs a miss. One miss covers just one pair: the key, and the key for that lock.

How many pairs? Each of five keys pairs with four others, and five times four is twenty.

That counts each pair twice, once from each key. Half of twenty is ten pairs.

So no plan can promise fewer than ten tries, and our plan never needs more.

When would you pick this one? When you want proof that no plan does better.

## Common traps

Five is what you'd get from one try per key. But one miss can still leave four locks to choose from.

Fifteen is five plus four plus three plus two plus one. That forgets the last lock is already known.

Each key gets one test it doesn't need. That's five extra tries.

Twenty is what you'd get if all five keys took four tries. But later keys have fewer locks left.

Twenty-five tests every key in every lock. That's sure to work, but it isn't the fewest.

## Your turn: seven keys

Your turn! Now there are seven keys and seven locks, one lock for each key.

What's the fewest tries that are sure to be enough to match them all?

Comment your answer, then pause and give it a try!

*(Pause and try it: 5 s countdown)*

## Seven keys: the answer

The first key needs at most six tries. After six misses, the seventh lock is known.

The next keys need at most five, four, three, two, one and zero.

Add them all up, and the fewest tries we can be sure of is

Twenty-one tries!

The pairs agree: seven times six is forty-two, and half of that is twenty-one.

## Recap

The big idea: plan for the worst luck, and never test what you already know.

Each key skips the locks already matched, and its last lock comes free.

Next time you find a jar of old keys, you'll have a plan. Happy unlocking!
