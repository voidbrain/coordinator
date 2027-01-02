# A robot that gets a stuck drone out of a tree

**Added:** 2027-01-02, owner in chat. **State:** evaluated the same day; the owner chooses what, if anything, is built.

The owner wants: a compact, light robot, for trees first and poles or other structures maybe later, that climbs a bare
trunk, gets past branches and frees an entangled drone. It may use hooks, ropes, arms, a small cutter, and a camera on
board or beside it. The owner can place it in the best starting spot. Asked: is it doable and useful; monkey, squirrel
or snake; alternatives; would twin robots help. The least it must do: bring a rope to the drone.

## The answer in short

- **Climb a rope, not the tree.** A line over a strong branch above the drone takes away the two hard parts, bark and
  branches. The robot is then a small winch with a camera, an arm and a cutter.
- **The rope comes first and is useful alone**: it is the least the owner asked for.
- **Two lines over two branches** do more than two robots: the robot then also moves sideways between them.
- A trunk climber that also gets past branches is a research project. Keep it for later, in simulation first.

## What others have shown

| Robot | Facts | What it means here |
|---|---|---|
| [AMBER](https://arxiv.org/html/2512.07680v3), branch crawler with spine tracks, 2025 | about 700 g, 3 motors, 3S 850 mAh; 8.3 cm/s on a level branch, 4.2 cm/s at 67.5°; carries up to 10 N | One of three climbs at 67.5° worked; side branches are not addressed; being set down by a drone is future work |
| [Treebot](https://cpr.cuhk.edu.hk/resources/press/pdf/4dedf3be088fb.pdf), inchworm with claws (from a summary of its slides) | 600 g, carries 1.75 kg, goes from trunk to branch | The best proof that a light climber can change to a branch; how well it holds depends on the bark |
| [Pruning robot of Marutomi Seiko and Gifu](https://spectrum.ieee.org/no-tree-is-safe-from-this-chainsaw-wielding-robot), 2014 | 13 kg, 0.25 m/s, trunks of 6 to 25 cm; its own weight holds it without power | Strong on straight trunks and poles; it cuts branches off and does not pass them |
| [Second drone with a line](https://hackaday.com/2022/12/24/drone-rescue-uses-vhs-tape-and-careful-planning) | a drone laid a tape over a beam, which then pulled up a hook | Bringing a light line by air works |
| [Second drone with a hook](https://dronedj.com/2020/03/30/drone-rescue-operation-two-dji-phantom-4s-stuck-oak-trees/) | the hook also caught branches | A hook that hangs from a drone needs a release |

## The shapes

| Shape | Bare trunk | Past branches | Frees the drone | Verdict |
|---|---|---|---|---|
| **Spider: climbs its own rope** | does not need it | does not need it | both hands free, hangs steady with two lines | **First choice** |
| Squirrel or inchworm with claws | good on rough bark, poor on smooth or wet | possible, slow, many motors | weak: it needs its grip | Later, in simulation |
| Ring with wheels round the trunk | very good, also on poles | no, unless it opens or cuts | reaches only what is near the trunk | Only for poles |
| Snake | works on pipes and poles | not shown with branches | no free hand | No |
| Monkey that swings | poor | good in theory | good in theory | No: grip, sight and balance at once |

## The plan, each step useful without the next

1. **Rope kit.** A throw weight, a thin slick line and a stronger one that the first pulls up, with a hook that lets go
   when pulled hard. Often the shake alone is enough.
2. **Line by air.** A release, printed in TPU and with one servo, on a drone the owner has: it drops a weight with the
   line behind the chosen branch. The line runs off a spool on the ground and is let go at once if it catches.
3. **Spider.** About 1 to 1.5 kg: a geared winch that holds without power, a camera with live video, a short arm with a
   hook and a soft gripper, a geared pruning cutter for twigs up to about 10 mm. A second line gives the way sideways.
4. **Maybe later: squirrel,** first in the simulation of J. F. Sebastian Army.

The energy is no problem: lifting 1.5 kg by 20 m takes about 300 J, under 0.1 Wh before losses. Grip and sight are.

**Cost, a rough estimate to be checked before buying:** kit 30 to 50 EUR, release 10 to 20 EUR, spider 120 to 220 EUR
with a receiver, batteries and video gear that exist; a squirrel 300 to 500 EUR or more.

## Cutter, twins, view

- **Cutter:** a pruning cutter, no chainsaw: on a hanging robot the saw kicks and swings it, beside propellers and a
  lithium battery.
- **Twins:** two climbers double the cost and can both get stuck. The useful pair is a drone that brings the line and
  looks from outside, and the spider that works.
- **View:** the camera on board for the work, a second one from the ground or the drone for the distance.

## How it comes back

Every line must come down again: the rope lies over the branch and is not tied, both ends on the ground; pulling one
end frees it. The robot hangs on a second thin line, so that it can be lowered when its motor or battery fails.

## Limits for safety

Never near power lines or on poles that carry them. Nobody under the tree; helmet and glasses. The stuck drone is
disarmed first, and its battery is treated as damaged. No wind, no dead branch as an anchor. In a public park the
owner of the tree is asked before anything is cut.

## Open for the owner

How high and in which trees do drones usually get stuck, and how heavy are they? Which drone may carry the line?
