# Design

## The idea

You run a shipyard on a tidal river. It starts out hopeless and gets better because you change how it works, and you can see the difference in how people and goods move.

It is an idle game with no end. The yard keeps going while you watch, while you do something else and while you are away.

## The rule everything follows

**If it's in the game, it's in the world.** Nothing is a number that ticks up. Timber is felled, stacked, loaded on a cart, driven down the hill and used. If the pile is empty, someone stands there and says so. You are paid when a ship is launched, a catch is landed, a ship comes home, a box is driven away, a ticket is bought or a rocket lifts off.

## What the player does

| Early | Later |
|---|---|
| Builds and paints everything alone | Hires people, then foremen |
| Taps red markers and runs over to settle problems | Foremen run to them, then written procedures stop them happening |
| Buys timber and plate from a merchant | Owns the forest, mine, steelworks, foundry and the carts between them |
| Picks one change after a launch | Picks the ship, what is finished ashore, and which ships to keep |
| Buys the next shed | Moves the whole yard into the next age |

## Five ideas that carry it

1. **Where work happens.** Shipbuilders' 1-3-8 rule: an hour in the workshop is three in the assembly area and eight in the hull. Here work on the ship takes 2.67 times as long, and only so many people fit aboard. Finishing everything ashore cuts a build by a quarter to a third.
2. **What comes back.** A mistake is made in one place and found later by someone it gets in the way of.
3. **What runs out.** Every section needs something: timber or plate, engine parts, chips. Whatever you don't make yourself comes on a merchant's wagon and costs money.
4. **The tide.** Ships launch only near high water, every 75 seconds.
5. **Waste.** After each launch the game shows where the time went, and one of the changes on offer is aimed at the biggest part.

## The supply chain

Forest to boatshed. Mine to steelworks and foundry. Steelworks to cutting shed. Foundry to engine shop. Ropeworks to slipway. The ships you keep go out and come home, some of them to your own container terminal. Ships you no longer have room for are cut up on the beach, and go back to the furnace.

One pool of carts serves all of it, always going where something is shortest. More carts is often the best thing to buy.

## The working day

One clock runs the light, the people and the yard. The day shift works seven to seven. The third, fifth and seventh person in each trade work nights, so hiring is what keeps the yard going in the dark. Until there's a night shift, the night goes by quickly. You never go home, so the yard never stops.

Nobody drops a job to go home or to eat: they finish what's in their hands first. That's why the yard empties over a few minutes and not all at once.

Anyone with nothing to build fetches for the next job. More people then means less waiting, not a bigger crowd at the bench.

## Two ships at once

`S.job` is the ship on the slip and `S.quay` is the one at the pier. With a fitting-out quay, the plan paints the hull first, and `wet` marks the first step that can be done afloat. Those steps wait for the water, which is what frees the slip early. If there's a ship at the pier already, or this one is nearly finished, they're done on the slip as before, so nothing can jam. `jobs()` lists the ships people can work on, nearly finished first.

## The ages

| Age | Ships | What changes |
|---|---|---|
| Steam | Rowing boat to ocean liner | Horse carts, cobbles, a merchant for most things |
| The container age | Container ship, lifting ship | Lorries, tarmac, the terminal, the ship-breaker, a skyline over the river |
| The big ships | Gas carrier, cruise ship | Robots weld whole panels in a covered hall, cruise passengers come ashore, a long bridge down the river |
| Clean and connected | Wind farm ship, hydrogen ferry | Turbines that depend on the wind, drones, a digital twin, chips, solar on the hill |
| The working ocean | Sea sweeper, floating farm | Tide turbines, parts made from litter, a reef, seaweed glue |
| The far shore | Crewless wing ship, floating town | Robots, fusion, rockets built from your own parts |

Old buildings stay, and most works can be extended once. The harbour is meant to show its age.

Each age brings problems the yard hasn't met. Its good habits don't help with those until people have sorted them out a few times, so the first ship of an age is always a struggle.

## The book

After a few ships someone leaves a copy of *Accelerate* in the yard. It adds changes based on its ideas: small batches, limiting work in progress, building quality in, fixing problems first, lighter approvals, no blame.

## The look

A scale model of a harbour, lit like an old railway poster. Real materials and proportions, painted textures, low warm sun, long shadows, hazy distance.

The interface comes from the yard: enamel signs on the map, drawing-office linen for panels, stencil lettering, a red-lead line under the header. The ship you're building is shown in profile at the top and fills in section by section.

## The place

The coast and the far town are traced from Birkenhead. The harbour in front is ours: a street winding round a green, a creek under a bridge to an old pool, a slanting dry dock, a village up the hill, an island with a lighthouse.
