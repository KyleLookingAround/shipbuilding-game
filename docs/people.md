# What everyone does all day

Kyle asked for tests at several points in a game to see what all the people are doing, and for changes based on what they show. This is that, from 27 December 2026. Four separate games were each stopped at nine points, and every person was followed through one whole day. Then the same yards were run for three days with one thing changed at a time.

## Where the day goes

The share of people's time at work, over four games.

| | People | Using tools | Walking to a job | Fetching | Nothing to do | Watching a launch | Everything else |
|---|---|---|---|---|---|---|---|
| 20 minutes | 13 | 9% | 6% | 28% | 38% | 13% | 6% |
| 80 minutes | 71 | 7% | 9% | 34% | 36% | 5% | 9% |
| The container age | 100 | 3% | 10% | 34% | 32% | 14% | 7% |
| The big ships | 118 | 4% | 10% | 47% | 29% | 4% | 6% |
| The far shore | 118 | 4% | 9% | 41% | 36% | 5% | 5% |

![Where people walk and stand](footsteps.png)

Red is walking and blue is standing about, at 45 minutes, in 1968 and in 2090.

## What would make ships come faster

Ships launched in three days, the average of four games. A ship either way at 80 minutes means nothing, and nor does half a ship later on.

| What was changed | 80 minutes | The big ships | The far shore |
|---|---|---|---|
| Nothing | 6.2 | 19.2 | 20.8 |
| Everyone walks half as fast | **4.5** | **12.8** | **16.0** |
| Everyone walks twice as fast | **8.0** | 21.0 | 20.8 |
| Only the walk to a job is twice as fast | **7.5** | 20.3 | 20.5 |
| Only fetching is twice as fast | 6.8 | 19.8 | 20.5 |
| The stores stand beside the ship | 6.2 | 19.8 | 20.2 |
| Tools are twice as quick | **8.0** | 19.5 | 20.5 |
| Tools are three times as quick | **8.8** | 19.8 | 20.8 |
| Half the people | 5.2 | 19.5 | 20.5 |
| A third of the people | 4.8 | 19.8 | 20.8 |
| The crane lifts two and a half times as fast | not tried | **21.2** | **23.8** |

The first version of this table had walking mattering twice as much. The number the test changed also sped up people's tools, so it was measuring both. These are with only the walking changed.

## What that means

1. **Walking matters about as much as tools do, and you can't see why it gets better.** Twice as fast is worth about 30% more ships early on, and so are tools that are twice as quick. But a new road just makes everyone run faster. They average 5 metres a second at 20 minutes and 16 in 2090. That's 36 miles an hour, on foot. Nobody rides anything except the foreman's bicycle.
2. **Most of that is one walk:** the person with the tools, on the way to the job. Fetching takes three to twelve times as much of the day as working with tools, but it hardly holds a ship up, because spare hands do it.
3. **From 1995, more people don't help at all.** Send two thirds of them home and just as many ships are launched. One person does each job, so only two to four people out of 118 are using tools at any moment. Anyone looking at the ship sees a nearly empty one.
4. **From 1995 the crane is what's slow.** It holds the first slip for about 70% of the day, one lift at a time. Every crane lifts at the same speed, from the £380 derrick to the £60,000 Goliath.
5. **Everyone uses one street.** Nearly all the walking goes through the gap between the boatshed and the paint shop, and along the quay. The whole lower half of the yard is empty by day.
6. **Labourers stand still for four fifths of the day.** They only move when there's a mistake to fix.
7. **Seven steps in ten are taken empty-handed.** People carry something one way and nothing back.

## What the land looks like

From pictures of the same places at five points in a game.

- **The workshops never change.** The same single-storey brick and timber sheds stand there in 1888 and in 2090. Only the machines inside do.
- **The village never changes** either: the same cottages, gas lamps and pub.
- **The green hardly changes.** It's lawn, a few trees and whatever you've bought that stands on it.
- **The road is the only thing on the ground that gets better.**
- **What works:** the works outside the yard, which have grown extensions with their own shapes. The snow, blossom and autumn leaves. Lit windows at night.

## The tools

`node test/doing.mjs save.json` follows everyone for a day. `python3 test/doing.py` draws the map. `node test/whatif.mjs save.json now fast half` runs the experiments. Give any of them several saves, because one game can be out by a ship or two.
